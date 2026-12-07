import express from "express";
import pg from "pg";
import crypto from "node:crypto";
import { promisify } from "node:util";

const { Pool } = pg;
const scrypt = promisify(crypto.scrypt);
const app = express();
const PORT = Number(process.env.PORT || 10000);
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN;
const pool = process.env.DATABASE_URL ? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes("localhost") ? false : { rejectUnauthorized: false },
  max: 5, idleTimeoutMillis: 30000, connectionTimeoutMillis: 10000,
}) : null;
const cookieName = "bg_session";
const attempts = new Map();

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "DENY");
  if (FRONTEND_ORIGIN && req.headers.origin === FRONTEND_ORIGIN) {
    res.setHeader("Access-Control-Allow-Origin", FRONTEND_ORIGIN);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: "20kb" }));

const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");
const normalizeName = (value) => String(value || "").trim().replace(/\s+/g, " ");
const nameKey = (value) => normalizeName(value).toLowerCase();
const validName = (value) => /^[\p{L}\p{N} _.-]{3,40}$/u.test(value);
const getToken = (req) => req.headers.cookie?.split(";").map(x => x.trim()).find(x => x.startsWith(cookieName + "="))?.slice(cookieName.length + 1);

function databaseRequired(res) {
  if (!pool) { res.status(503).json({ error: "Database is not configured yet." }); return false; }
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    res.status(503).json({ error: "SESSION_SECRET must be set to a random value of at least 32 characters." }); return false;
  }
  return true;
}
async function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const derived = await scrypt(password, salt, 64);
  return { salt, hash: Buffer.from(derived).toString("hex") };
}
async function verifyPassword(password, salt, expected) {
  const actual = Buffer.from(await scrypt(password, salt, 64));
  const wanted = Buffer.from(expected, "hex");
  return actual.length === wanted.length && crypto.timingSafeEqual(actual, wanted);
}
function setSessionCookie(res, token) {
  res.cookie(cookieName, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 30 * 24 * 60 * 60 * 1000 });
}
function rateLimited(req, res, next) {
  const key = req.ip + ":" + req.path;
  const now = Date.now();
  const entry = attempts.get(key) || { count: 0, start: now };
  if (now - entry.start > 15 * 60 * 1000) { entry.count = 0; entry.start = now; }
  entry.count++;
  attempts.set(key, entry);
  if (entry.count > 12) return res.status(429).json({ error: "Too many attempts. Please try again after 15 minutes." });
  next();
}
async function authenticatedUser(req) {
  const raw = getToken(req);
  if (!raw || !pool) return null;
  const token = decodeURIComponent(raw);
  const result = await pool.query(
    `SELECT u.id, u.full_name, u.username
     FROM bg_sessions s JOIN bg_users u ON u.id=s.user_id
     WHERE s.token_hash=$1 AND s.expires_at>NOW()`,
    [sha256(token)]
  );
  return result.rows[0] || null;
}
async function createSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS bg_users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE,
      mobile TEXT,
      email_verified BOOLEAN NOT NULL DEFAULT FALSE,
      mobile_verified BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      username TEXT,
      password_hash TEXT,
      password_salt TEXT
    );
    ALTER TABLE bg_users ADD COLUMN IF NOT EXISTS username TEXT;
    ALTER TABLE bg_users ADD COLUMN IF NOT EXISTS password_hash TEXT;
    ALTER TABLE bg_users ADD COLUMN IF NOT EXISTS password_salt TEXT;
    ALTER TABLE bg_users ADD COLUMN IF NOT EXISTS email TEXT;
    ALTER TABLE bg_users ADD COLUMN IF NOT EXISTS mobile TEXT;
    ALTER TABLE bg_users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE bg_users ADD COLUMN IF NOT EXISTS mobile_verified BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE bg_users ALTER COLUMN email DROP NOT NULL;
    ALTER TABLE bg_users ALTER COLUMN mobile DROP NOT NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS bg_users_username_lower_uidx ON bg_users (LOWER(username)) WHERE username IS NOT NULL;
    CREATE TABLE IF NOT EXISTS bg_sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES bg_users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS bg_sessions_expiry_idx ON bg_sessions(expires_at);
  `);
}

app.get("/api/health", async (req, res) => {
  let databaseConnected = false;
  if (pool) { try { await pool.query("SELECT 1"); databaseConnected = true; } catch {} }
  res.json({ ok: true, service: "bharatguide-auth-api", databaseConfigured: Boolean(pool), databaseConnected, authMode: "name-password" });
});

app.post("/api/auth/signup", rateLimited, async (req, res) => {
  if (!databaseRequired(res)) return;
  const fullName = normalizeName(req.body?.name);
  const username = nameKey(fullName);
  const password = String(req.body?.password || "");
  if (!validName(fullName)) return res.status(400).json({ error: "Name must be 3–40 characters and may contain letters, numbers, spaces, dot, underscore or hyphen." });
  if (password.length < 8 || password.length > 128) return res.status(400).json({ error: "Password must be 8–128 characters." });
  try {
    const existing = await pool.query("SELECT id FROM bg_users WHERE LOWER(username)=$1", [username]);
    if (existing.rowCount) return res.status(409).json({ error: "This name is already registered. Please login or choose another name." });
    const { salt, hash } = await hashPassword(password);
    const id = crypto.randomUUID();
    const inserted = await pool.query(
      `INSERT INTO bg_users(id,full_name,username,password_hash,password_salt,email,mobile,email_verified,mobile_verified)
       VALUES($1,$2,$3,$4,$5,NULL,NULL,FALSE,FALSE)
       RETURNING id,full_name,username`,
      [id, fullName, username, hash, salt]
    );
    const token = crypto.randomBytes(32).toString("base64url");
    await pool.query("INSERT INTO bg_sessions(token_hash,user_id,expires_at) VALUES($1,$2,NOW()+INTERVAL '30 days')", [sha256(token), id]);
    setSessionCookie(res, token);
    return res.status(201).json({ ok: true, user: inserted.rows[0] });
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ error: "This name is already registered. Choose another name." });
    console.error("Registration failed:", error.message);
    return res.status(500).json({ error: "Unable to create account right now." });
  }
});

app.post("/api/auth/login", rateLimited, async (req, res) => {
  if (!databaseRequired(res)) return;
  const username = nameKey(req.body?.name);
  const password = String(req.body?.password || "");
  if (!username || !password || password.length > 128) return res.status(400).json({ error: "Enter your name and password." });
  try {
    const found = await pool.query("SELECT id,full_name,username,password_hash,password_salt FROM bg_users WHERE LOWER(username)=$1", [username]);
    const user = found.rows[0];
    if (!user || !user.password_hash || !user.password_salt || !(await verifyPassword(password, user.password_salt, user.password_hash))) {
      return res.status(401).json({ error: "Incorrect name or password." });
    }
    const token = crypto.randomBytes(32).toString("base64url");
    await pool.query("INSERT INTO bg_sessions(token_hash,user_id,expires_at) VALUES($1,$2,NOW()+INTERVAL '30 days')", [sha256(token), user.id]);
    setSessionCookie(res, token);
    return res.json({ ok: true, user: { id: user.id, full_name: user.full_name, username: user.username } });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ error: "Unable to login right now." });
  }
});

app.get("/api/auth/me", async (req, res) => {
  if (!databaseRequired(res)) return;
  try {
    const user = await authenticatedUser(req);
    if (!user) return res.status(401).json({ error: "Not signed in." });
    return res.json({ user });
  } catch (error) { console.error("Session lookup failed:", error.message); return res.status(500).json({ error: "Unable to check session." }); }
});

app.post("/api/auth/logout", async (req, res) => {
  if (pool) {
    const raw = getToken(req);
    if (raw) await pool.query("DELETE FROM bg_sessions WHERE token_hash=$1", [sha256(decodeURIComponent(raw))]).catch(() => {});
  }
  res.clearCookie(cookieName, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
  res.json({ ok: true });
});

app.get("/", (req, res) => res.json({ service: "BharatGuide AI authentication API", health: "/api/health" }));
app.listen(PORT, async () => {
  console.log(`BharatGuide auth API listening on ${PORT}`);
  if (pool) { try { await createSchema(); console.log("Name/password authentication schema is ready."); } catch (error) { console.error("Database initialization failed:", error.message); } }
  else console.warn("DATABASE_URL is not set. Auth endpoints are unavailable.");
});
process.on("SIGTERM", async () => { if (pool) await pool.end(); process.exit(0); });
