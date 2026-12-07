import React, { FormEvent, useEffect, useState } from "react";
import { BookOpen, Loader2, LogOut, LockKeyhole, UserRound } from "lucide-react";
type AuthUser = { id: string; full_name: string; username: string };
const API_BASE = (import.meta.env.VITE_API_BASE || "").replace(/\/$/, "");
async function apiRequest(path: string, body?: unknown) {
  const response = await fetch(`${API_BASE}${path}`, { method: body ? "POST" : "GET", credentials: "include", headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}
export function AuthGate({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { apiRequest("/api/auth/me").then((data) => setUser(data.user)).catch(() => setUser(null)).finally(() => setLoading(false)); }, []);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError("");
    try { const data = await apiRequest(`/api/auth/${mode}`, { name: name.trim(), password }); setUser(data.user); setPassword(""); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to continue."); }
    finally { setBusy(false); }
  };
  const signOut = async () => { await apiRequest("/api/auth/logout", {}).catch(() => undefined); setUser(null); setMode("login"); setPassword(""); };
  if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#080f1c] text-slate-200"><Loader2 className="animate-spin mr-3" /> Checking your session…</div>;
  if (user) return <>{children}<div className="fixed bottom-4 right-4 z-40 flex items-center gap-3 rounded-xl border border-slate-700 bg-[#111c2d]/95 px-4 py-3 shadow-xl backdrop-blur"><span className="hidden sm:block text-xs text-slate-300">{user.full_name}</span><button onClick={signOut} className="inline-flex items-center gap-2 rounded-lg bg-slate-700 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-600"><LogOut size={14} /> Sign out</button></div></>;
  return <main className="min-h-screen flex items-center justify-center bg-[#080f1c] px-4 py-10 text-[#edf3fb]"><section className="w-full max-w-md rounded-3xl border border-slate-700 bg-[#111c2d] p-6 sm:p-8 shadow-2xl">
    <div className="mb-7 flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-900/40 text-emerald-300"><BookOpen size={25}/></div><div><p className="text-lg font-bold">BharatGuide AI</p><p className="text-xs text-slate-400">Your learning workspace</p></div></div>
    <div className="mb-6 flex rounded-xl bg-[#0b1525] p-1"><button type="button" onClick={() => {setMode("signup");setError("");}} className={`flex-1 rounded-lg py-2.5 text-sm font-semibold ${mode==="signup"?"bg-emerald-800 text-white":"text-slate-400"}`}>Register</button><button type="button" onClick={() => {setMode("login");setError("");}} className={`flex-1 rounded-lg py-2.5 text-sm font-semibold ${mode==="login"?"bg-emerald-800 text-white":"text-slate-400"}`}>Login</button></div>
    <form onSubmit={submit} className="space-y-4"><label className="block text-sm text-slate-300">Name<span className="mt-1.5 flex items-center rounded-xl border border-slate-600 bg-[#0b1525] px-3 focus-within:border-emerald-400"><UserRound size={17} className="text-slate-500"/><input required minLength={3} maxLength={40} autoComplete="username" value={name} onChange={(e)=>setName(e.target.value)} placeholder="Enter your name" className="w-full bg-transparent px-3 py-3 text-white outline-none"/></span></label>
    <label className="block text-sm text-slate-300">Password<span className="mt-1.5 flex items-center rounded-xl border border-slate-600 bg-[#0b1525] px-3 focus-within:border-emerald-400"><LockKeyhole size={17} className="text-slate-500"/><input required minLength={8} maxLength={128} type="password" autoComplete={mode==="signup"?"new-password":"current-password"} value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="At least 8 characters" className="w-full bg-transparent px-3 py-3 text-white outline-none"/></span></label>
    <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white hover:bg-emerald-600 disabled:opacity-60">{busy?<Loader2 className="animate-spin" size={18}/>:<LockKeyhole size={18}/>} {mode==="signup"?"Create account":"Login"}</button></form>
    {error&&<p role="alert" className="mt-4 rounded-lg bg-red-950/50 p-3 text-sm text-red-200">{error}</p>}<p className="mt-6 text-center text-xs leading-5 text-slate-500">Use a unique name and a strong password. Passwords are securely hashed, never stored as plain text.</p>
  </section></main>;
}