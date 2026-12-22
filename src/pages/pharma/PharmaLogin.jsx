import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePharmaAuth } from "../../context/PharmaAuthContext";
import { errMsg } from "../../api/pharma";
import { ShieldCheck } from "lucide-react";

export default function PharmaLogin() {
  const { login } = usePharmaAuth();
  const nav = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await login(username.trim(), password); nav("/pharma"); }
    catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 text-slate-100" style={{ background: "linear-gradient(135deg,#020617,#0c1e3e 40%,#1e1b4b)" }}>
      <form onSubmit={submit} data-testid="pharma-login-form" className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/5 backdrop-blur p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-emerald-900/60 border border-emerald-400/30"><ShieldCheck className="text-emerald-300" size={22} /></div>
          <div>
            <h1 className="font-bold text-lg">Pharma Quality</h1>
            <p className="text-xs text-emerald-400 uppercase tracking-wide">SedHealthcare GxP</p>
          </div>
        </div>

        {error && <div data-testid="login-error" className="mb-4 p-3 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-300 text-sm">{error}</div>}

        <label className="block mb-3">
          <span className="block text-xs text-slate-400 mb-1">Username</span>
          <input data-testid="login-username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username"
            className="w-full px-3 py-2 rounded-lg bg-slate-900/60 border border-white/10 text-sm outline-none focus:border-emerald-400" placeholder="e.g. qa1" />
        </label>
        <label className="block mb-5">
          <span className="block text-xs text-slate-400 mb-1">Password</span>
          <input data-testid="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password"
            className="w-full px-3 py-2 rounded-lg bg-slate-900/60 border border-white/10 text-sm outline-none focus:border-emerald-400" placeholder="••••••••" />
        </label>

        <button data-testid="login-submit" disabled={busy} className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-medium disabled:opacity-50">
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-[11px] text-slate-500 mt-4 leading-relaxed">
          Accounts lock after 5 failed attempts and sessions time out after 15 minutes idle. Pharma users only.
        </p>
      </form>
    </div>
  );
}
