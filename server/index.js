import express from "express";
import nodemailer from "nodemailer";
import pg from "pg";
import crypto from "node:crypto";

const { Pool } = pg;
const app = express();
const PORT = Number(process.env.PORT || 10000);
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN;
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes("localhost")
        ? false
        : { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    })
  : null;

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

const sha256 = (value) =>
  crypto.createHash("sha256").update(value).digest("hex");
const otpHash = (email, code) =>
  crypto.createHmac("sha256", process.env.OTP_SECRET || process.env.SESSION_SECRET || "missing-config")
    .update(email.toLowerCase() + ":" + code)
    .digest("hex");
const normalizeEmail = (value) => String(value || "").trim().toLowerCase();
const emailOk = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const mobileOk = (value) => /^\+?[1-9]\d{7,14}$/.test(value);
const cookieName = "bg_session";

function requireConfig(res) {
  const missing = [];
  if (!pool) missing.push("DATABASE_URL");
  if (!process.env.SESSION_SECRET) missing.push("SESSION_SECRET");
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.SMTP_FROM) {
    missing.push("SMTP_HOST/SMTP_USER/SMTP_PASS/SMTP_FROM");
  }
  if (missing.length) {
    res.status(503).json({
      error: "Authentication is not configured yet.",
      missing,
    });
    return false;
  }
  return true;
}

function getMailer() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || "false") === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

async function createSchema() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS bg_users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      mobile TEXT NOT NULL,
      email_verified BOOLEAN NOT NULL DEFAULT FALSE,
      mobile_verified BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS bg_email_otps (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      otp_hash TEXT NOT NULL,
      purpose TEXT NOT NULL CHECK (purpose IN ('signup','login')),
      full_name TEXT,
      mobile TEXT,
      attempts INTEGER NOT NULL DEFAULT 0,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS bg_email_otps_email_created_idx
      ON bg_email_otps(email, created_at DESC);
    CREATE TABLE IF NOT EXISTS bg_sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES bg_users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS bg_sessions_expiry_idx ON bg_sessions(expires_at);
  `);
}

function setSessionCookie(res, token) {
  res.cookie(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

async function authenticatedUser(req) {
  const token = req.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(cookieName + "="))
    ?.slice(cookieName.length + 1);
  if (!token || !pool) return null;
  const tokenHash = sha256(decodeURIComponent(token));
  const result = await pool.query(
    `SELECT u.id, u.full_name, u.email, u.mobile, u.email_verified, u.mobile_verified
     FROM bg_sessions s JOIN bg_users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()`,
    [tokenHash]
  );
  return result.rows[0] || null;
}

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    service: "bharatguide-auth-api",
    databaseConfigured: Boolean(pool),
    emailConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.SMTP_FROM),
  });
});

app.post("/api/auth/request-otp", async (req, res) => {
  if (!requireConfig(res)) return;
  const email = normalizeEmail(req.body?.email);
  const purpose = req.body?.purpose === "signup" ? "signup" : "login";
  const fullName = String(req.body?.fullName || "").trim().slice(0, 100);
  const mobile = String(req.body?.mobile || "").trim();
  if (!emailOk(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (purpose === "signup" && (!fullName || !mobileOk(mobile))) {
    return res.status(400).json({ error: "Full name and a valid mobile number with country code are required." });
  }

  try {
    const recent = await pool.query(
      "SELECT COUNT(*)::int AS count FROM bg_email_otps WHERE email=$1 AND created_at > NOW() - INTERVAL '1 hour'",
      [email]
    );
    if (recent.rows[0].count >= 5) {
      return res.status(429).json({ error: "Too many OTP requests. Try again later." });
    }
    const last = await pool.query(
      "SELECT created_at FROM bg_email_otps WHERE email=$1 ORDER BY created_at DESC LIMIT 1",
      [email]
    );
    if (last.rows[0] && Date.now() - new Date(last.rows[0].created_at).getTime() < 60_000) {
      return res.status(429).json({ error: "Please wait one minute before requesting another OTP." });
    }

    if (purpose === "signup") {
      const existing = await pool.query("SELECT id FROM bg_users WHERE email=$1", [email]);
      if (existing.rowCount) return res.status(409).json({ error: "An account already exists. Please sign in." });
    } else {
      const existing = await pool.query("SELECT id FROM bg_users WHERE email=$1 AND email_verified=TRUE", [email]);
      if (!existing.rowCount) return res.status(404).json({ error: "No verified account found. Please create an account first." });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const otpId = crypto.randomUUID();
    await pool.query(
      `INSERT INTO bg_email_otps(id,email,otp_hash,purpose,full_name,mobile,expires_at)
       VALUES($1,$2,$3,$4,$5,$6,NOW() + INTERVAL '10 minutes')`,
      [otpId, email, otpHash(email, code), purpose, purpose === "signup" ? fullName : null, purpose === "signup" ? mobile : null]
    );

    try {
      await getMailer().sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: "Your BharatGuide AI verification code",
        text: `Your BharatGuide AI verification code is ${code}. It expires in 10 minutes. If you did not request this, you can ignore this email.`,
        html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#172033"><h2>BharatGuide AI</h2><p>Your email verification code is:</p><div style="font-size:32px;letter-spacing:8px;font-weight:bold;padding:16px;background:#f1f5f9;border-radius:10px;text-align:center">${code}</div><p>This code expires in 10 minutes. Never share it with anyone.</p></div>`,
      });
    } catch (mailError) {
      await pool.query("DELETE FROM bg_email_otps WHERE id=$1", [otpId]);
      console.error("Email delivery failed:", mailError?.message || mailError);
      return res.status(502).json({ error: "Could not send the email OTP. Check the SMTP settings." });
    }
    return res.json({ ok: true, message: "OTP sent to your email. It is valid for 10 minutes." });
  } catch (error) {
    console.error("OTP request failed:", error?.message || error);
    return res.status(500).json({ error: "Unable to request OTP right now." });
  }
});

app.post("/api/auth/verify-otp", async (req, res) => {
  if (!requireConfig(res)) return;
  const email = normalizeEmail(req.body?.email);
  const code = String(req.body?.code || "").trim();
  if (!emailOk(email) || !/^\d{6}$/.test(code)) {
    return res.status(400).json({ error: "Enter your email and the 6-digit OTP." });
  }
  try {
    const otpResult = await pool.query(
      `SELECT * FROM bg_email_otps WHERE email=$1 AND expires_at > NOW()
       ORDER BY created_at DESC LIMIT 1`,
      [email]
    );
    const otp = otpResult.rows[0];
    if (!otp || otp.attempts >= 5) return res.status(400).json({ error: "OTP expired or unavailable. Request a new code." });
    if (otpHash(email, code) !== otp.otp_hash) {
      await pool.query("UPDATE bg_email_otps SET attempts=attempts+1 WHERE id=$1", [otp.id]);
      return res.status(400).json({ error: "Incorrect OTP. Please try again." });
    }

    let user;
    if (otp.purpose === "signup") {
      const userId = crypto.randomUUID();
      const inserted = await pool.query(
        `INSERT INTO bg_users(id,full_name,email,mobile,email_verified,mobile_verified)
         VALUES($1,$2,$3,$4,TRUE,FALSE)
         ON CONFLICT(email) DO NOTHING
         RETURNING id,full_name,email,mobile,email_verified,mobile_verified`,
        [userId, otp.full_name, email, otp.mobile]
      );
      user = inserted.rows[0];
      if (!user) return res.status(409).json({ error: "Account already exists. Please sign in." });
    } else {
      const found = await pool.query(
        "SELECT id,full_name,email,mobile,email_verified,mobile_verified FROM bg_users WHERE email=$1 AND email_verified=TRUE",
        [email]
      );
      user = found.rows[0];
      if (!user) return res.status(404).json({ error: "Account not found. Please sign up." });
    }

    await pool.query("DELETE FROM bg_email_otps WHERE email=$1", [email]);
    const token = crypto.randomBytes(32).toString("base64url");
    await pool.query(
      "INSERT INTO bg_sessions(token_hash,user_id,expires_at) VALUES($1,$2,NOW() + INTERVAL '30 days')",
      [sha256(token), user.id]
    );
    setSessionCookie(res, token);
    return res.json({ ok: true, user });
  } catch (error) {
    console.error("OTP verification failed:", error?.message || error);
    return res.status(500).json({ error: "Unable to verify OTP right now." });
  }
});

app.get("/api/auth/me", async (req, res) => {
  if (!pool) return res.status(503).json({ error: "Database is not configured." });
  try {
    const user = await authenticatedUser(req);
    if (!user) return res.status(401).json({ error: "Not signed in." });
    return res.json({ user });
  } catch (error) {
    console.error("Session lookup failed:", error?.message || error);
    return res.status(500).json({ error: "Unable to check session." });
  }
});

app.post("/api/auth/logout", async (req, res) => {
  if (pool) {
    const token = req.headers.cookie
      ?.split(";").map((part) => part.trim())
      .find((part) => part.startsWith(cookieName + "="))
      ?.slice(cookieName.length + 1);
    if (token) await pool.query("DELETE FROM bg_sessions WHERE token_hash=$1", [sha256(decodeURIComponent(token))]).catch(() => {});
  }
  res.clearCookie(cookieName, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
  res.json({ ok: true });
});

app.get("/", (req, res) => res.json({ service: "BharatGuide AI authentication API", health: "/api/health" }));

app.listen(PORT, async () => {
  console.log(`BharatGuide auth API listening on ${PORT}`);
  if (pool) {
    try {
      await createSchema();
      console.log("Authentication database schema is ready.");
    } catch (error) {
      console.error("Database initialization failed:", error?.message || error);
    }
  } else {
    console.warn("DATABASE_URL is not set. Auth endpoints will remain unavailable.");
  }
});

process.on("SIGTERM", async () => {
  if (pool) await pool.end();
  process.exit(0);
});
