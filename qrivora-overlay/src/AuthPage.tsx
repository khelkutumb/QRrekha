import { useEffect, useState } from "react";
import { qrivoraSupabase } from "./qrivoraAuth";

type Mode = "login" | "signup" | "forgot" | "reset";

function safeNextPath() {
  const candidate = new URLSearchParams(window.location.search).get("next") || "";
  if (!candidate.startsWith("/") || candidate.startsWith("//")) return "/account";
  try {
    const target = new URL(candidate, window.location.origin);
    if (target.origin !== window.location.origin) return "/account";
    return target.pathname + target.search + target.hash;
  } catch {
    return "/account";
  }
}

export default function AuthPage() {
  const path = window.location.pathname;
  const [mode, setMode] = useState<Mode>(window.location.hash.includes("type=recovery") || path === "/reset-password" ? "reset" : path === "/signup" ? "signup" : path === "/forgot-password" ? "forgot" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    qrivoraSupabase.auth.getSession().then(({ data }) => {
      if (active && data.session && (mode === "login" || mode === "signup")) {
        window.location.replace(safeNextPath());
      }
    });
    return () => { active = false; };
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      if (mode === "signup") {
        if (password.length < 8) throw new Error("Use a password with at least 8 characters.");
        if (password !== confirmPassword) throw new Error("Your passwords do not match.");
        const { data, error } = await qrivoraSupabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (data.session) {
          window.location.replace("/account");
          return;
        }
        setMessage("Check your email for the confirmation link. Once confirmed, log in to create your Social QR.");
      } else if (mode === "login") {
        const { error } = await qrivoraSupabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        window.location.replace(safeNextPath());
      } else if (mode === "forgot") {
        const { error } = await qrivoraSupabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        setMessage("If an account exists for that email, a password reset link is on its way.");
      } else {
        if (password.length < 8) throw new Error("Use a password with at least 8 characters.");
        if (password !== confirmPassword) throw new Error("Your passwords do not match.");
        const { error } = await qrivoraSupabase.auth.updateUser({ password });
        if (error) throw error;
        setMessage("Password updated. You can now continue to your account.");
        setTimeout(() => window.location.replace("/account"), 900);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  }

  const title = mode === "signup" ? "Create your account" : mode === "forgot" ? "Reset your password" : mode === "reset" ? "Choose a new password" : "Welcome back";
  const subtitle = mode === "signup" ? "Create an account to manage Social QR profiles from a dashboard. You can also create a guest profile without signing in." : mode === "forgot" ? "Enter your email and we’ll send you a reset link." : mode === "reset" ? "Set a new password for your Qrrekha account." : "Log in to manage your account-owned Social QR profiles from your dashboard.";
  return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:py-14">
    <div className="mx-auto max-w-md">
      <a href="/" className="text-sm font-semibold text-slate-500 transition hover:text-slate-900">← Back to Qrrekha</a>
      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-slate-500">QRREKHA ACCOUNT</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{subtitle}</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          {mode !== "reset" && <label className="block text-sm font-semibold">Email address
            <input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-base font-normal outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10" placeholder="you@example.com"/>
          </label>}
          {(mode === "login" || mode === "signup" || mode === "reset") && <label className="block text-sm font-semibold">Password
            <input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-base font-normal outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10" placeholder="At least 8 characters"/>
          </label>}
          {(mode === "signup" || mode === "reset") && <label className="block text-sm font-semibold">Confirm password
            <input type="password" autoComplete="new-password" required minLength={8} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-base font-normal outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10" placeholder="Enter your password again"/>
          </label>}
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {message && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-800">{message}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50">{busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : mode === "reset" ? "Update password" : "Log in"}</button>
        </form>
        <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm font-medium text-slate-600">
          {mode === "login" && <><button onClick={()=>{setMode("signup");setError("");setMessage("");}} className="underline underline-offset-4">Create account</button><button onClick={()=>{setMode("forgot");setError("");setMessage("");}} className="underline underline-offset-4">Forgot password?</button></>}
          {mode === "signup" && <button onClick={()=>{setMode("login");setError("");setMessage("");}} className="underline underline-offset-4">Already have an account? Log in</button>}
          {mode === "forgot" && <button onClick={()=>{setMode("login");setError("");setMessage("");}} className="underline underline-offset-4">Back to log in</button>}
          {mode === "reset" && <button onClick={()=>{setMode("login");setError("");setMessage("");}} className="underline underline-offset-4">Back to log in</button>}
        </div>
      </div>
      <p className="mt-5 text-center text-xs text-slate-500">Your account is used to manage your Social QR profiles.</p>
    </div>
  </main>;
}
