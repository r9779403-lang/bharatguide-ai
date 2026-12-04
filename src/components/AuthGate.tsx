import React, { FormEvent, useEffect, useState } from "react";
import { BookOpen, Loader2, LogOut, Mail, ShieldCheck } from "lucide-react";

type AuthUser = {
  id: string;
  full_name: string;
  email: string;
  mobile: string;
  email_verified: boolean;
  mobile_verified: boolean;
};

const API_BASE = (import.meta.env.VITE_API_BASE || "").replace(/\/$/, "");

async function apiRequest(path: string, body?: unknown) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: body ? "POST" : "GET",
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}

export function AuthGate({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [stage, setStage] = useState<"details" | "otp">("details");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/api/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const requestOtp = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      const data = await apiRequest("/api/auth/request-otp", {
        purpose: mode,
        email,
        ...(mode === "signup" ? { fullName, mobile } : {}),
      });
      setStage("otp");
      setNotice(data.message || "OTP sent. Check your email.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send OTP.");
    } finally { setBusy(false); }
  };

  const verifyOtp = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      const data = await apiRequest("/api/auth/verify-otp", { email, code: otp });
      setUser(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP verification failed.");
    } finally { setBusy(false); }
  };

  const signOut = async () => {
    await apiRequest("/api/auth/logout", {}).catch(() => undefined);
    setUser(null); setMode("login"); setStage("details"); setOtp("");
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#080f1c] text-slate-200"><Loader2 className="animate-spin mr-3" /> Checking your secure session…</div>;
  }

  if (user) {
    return <>{children}<div className="fixed bottom-4 right-4 z-40 flex items-center gap-3 rounded-xl border border-slate-700 bg-[#111c2d]/95 px-4 py-3 shadow-xl backdrop-blur"><span className="hidden sm:block text-xs text-slate-300">{user.full_name} · {user.email}</span><button onClick={signOut} className="inline-flex items-center gap-2 rounded-lg bg-slate-700 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-600"><LogOut size={14} /> Sign out</button></div></>;
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#080f1c] px-4 py-10 text-[#edf3fb]">
      <section className="w-full max-w-md rounded-3xl border border-slate-700 bg-[#111c2d] p-6 sm:p-8 shadow-2xl">
        <div className="mb-7 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-900/40 text-emerald-300"><BookOpen size={25} /></div>
          <div><p className="text-lg font-bold">BharatGuide AI</p><p className="text-xs text-slate-400">Secure access to your learning workspace</p></div>
        </div>
        <div className="mb-6 flex rounded-xl bg-[#0b1525] p-1">
          <button onClick={() => { setMode("signup"); setStage("details"); setError(""); setNotice(""); }} className={`flex-1 rounded-lg py-2.5 text-sm font-semibold ${mode === "signup" ? "bg-emerald-800 text-white" : "text-slate-400"}`}>Create account</button>
          <button onClick={() => { setMode("login"); setStage("details"); setError(""); setNotice(""); }} className={`flex-1 rounded-lg py-2.5 text-sm font-semibold ${mode === "login" ? "bg-emerald-800 text-white" : "text-slate-400"}`}>Sign in</button>
        </div>
        {stage === "details" ? (
          <form onSubmit={requestOtp} className="space-y-4">
            {mode === "signup" && <label className="block text-sm text-slate-300">Full name<input required maxLength={100} value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Enter your full name" className="mt-1.5 w-full rounded-xl border border-slate-600 bg-[#0b1525] px-4 py-3 text-white outline-none focus:border-emerald-400" /></label>}
            <label className="block text-sm text-slate-300">Email address<input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1.5 w-full rounded-xl border border-slate-600 bg-[#0b1525] px-4 py-3 text-white outline-none focus:border-emerald-400" /></label>
            {mode === "signup" && <label className="block text-sm text-slate-300">Mobile number<input required type="tel" autoComplete="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="+91 9876543210" className="mt-1.5 w-full rounded-xl border border-slate-600 bg-[#0b1525] px-4 py-3 text-white outline-none focus:border-emerald-400" /><span className="mt-1 block text-xs text-slate-500">Add country code. Mobile OTP verification will be added in a later update.</span></label>}
            <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white hover:bg-emerald-600 disabled:opacity-60">{busy ? <Loader2 className="animate-spin" size={18} /> : <Mail size={18} />} Send email OTP</button>
          </form>
        ) : (
          <form onSubmit={verifyOtp} className="space-y-4">
            <div className="rounded-xl bg-[#0b1525] p-4 text-sm text-slate-300"><ShieldCheck className="mb-2 text-emerald-300" />A 6-digit code was sent to <strong className="text-white">{email}</strong>. It expires in 10 minutes.</div>
            <label className="block text-sm text-slate-300">Email OTP<input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" className="mt-1.5 w-full rounded-xl border border-slate-600 bg-[#0b1525] px-4 py-3 text-center text-2xl tracking-[0.5em] text-white outline-none focus:border-emerald-400" /></label>
            <button disabled={busy || otp.length !== 6} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white hover:bg-emerald-600 disabled:opacity-60">{busy ? <Loader2 className="animate-spin" size={18} /> : <ShieldCheck size={18} />} Verify and continue</button>
            <button type="button" onClick={() => { setStage("details"); setOtp(""); }} className="w-full py-2 text-sm text-slate-400 hover:text-white">Change details</button>
          </form>
        )}
        {notice && <p role="status" className="mt-4 rounded-lg bg-emerald-950/60 p-3 text-sm text-emerald-200">{notice}</p>}
        {error && <p role="alert" className="mt-4 rounded-lg bg-red-950/50 p-3 text-sm text-red-200">{error}</p>}
        <p className="mt-6 text-center text-xs leading-5 text-slate-500">By continuing, you agree to use BharatGuide AI responsibly. Your email is verified by OTP; your mobile number is stored until mobile verification is enabled.</p>
      </section>
    </main>
  );
}
