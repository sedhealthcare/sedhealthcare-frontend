/* eslint-disable react-refresh/only-export-components */
// Shared Pharma UI kit: components + a data hook + a toast hook. Fast-refresh's
// "only export components" rule is intentionally disabled for this shared module.
import { useEffect, useState, useCallback } from "react";
import pharmaApi, { errMsg } from "../../api/pharma";

// ---- Data fetching hook with loading / error / empty states ----
export const useFetch = (path, deps = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const reload = useCallback(async () => {
    setLoading(true); setError("");
    try { const res = await pharmaApi.get(path); setData(res.data); }
    catch (e) { setError(errMsg(e)); }
    finally { setLoading(false); }
  }, [path]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return { data, loading, error, reload, setData };
};

export const Loading = ({ label = "Loading…" }) => (
  <div data-testid="loading" className="flex items-center justify-center py-16 text-slate-400 gap-3">
    <span className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
    {label}
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div data-testid="error-state" className="m-4 p-4 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-300">
    <p className="font-semibold">Something went wrong</p>
    <p data-testid="error-message" className="text-sm opacity-90 mt-1">{message}</p>
    {onRetry && <button data-testid="retry-btn" onClick={onRetry} className="mt-3 px-3 py-1.5 text-sm rounded-lg bg-rose-500/20 hover:bg-rose-500/30">Retry</button>}
  </div>
);

export const EmptyState = ({ title = "Nothing here yet", hint }) => (
  <div data-testid="empty-state" className="text-center py-16 text-slate-400">
    <p className="font-medium">{title}</p>
    {hint && <p className="text-sm opacity-80 mt-1">{hint}</p>}
  </div>
);

export const Card = ({ children, className = "", ...rest }) => (
  <div className={`rounded-2xl border border-white/10 bg-white/5 backdrop-blur p-4 ${className}`} {...rest}>{children}</div>
);

const BADGE = {
  Released: "bg-emerald-500/20 text-emerald-300", Pass: "bg-emerald-500/20 text-emerald-300",
  Open: "bg-amber-500/20 text-amber-300", Pending: "bg-slate-500/20 text-slate-300",
  OOS: "bg-rose-500/20 text-rose-300", Quarantine: "bg-rose-500/20 text-rose-300",
  UnderInvestigation: "bg-amber-500/20 text-amber-300", OOT: "bg-amber-500/20 text-amber-300",
  Closed: "bg-emerald-500/20 text-emerald-300", Accepted: "bg-emerald-500/20 text-emerald-300",
  Quarantined: "bg-rose-500/20 text-rose-300", Critical: "bg-rose-500/20 text-rose-300",
  Major: "bg-amber-500/20 text-amber-300", Minor: "bg-slate-500/20 text-slate-300",
  Active: "bg-emerald-500/20 text-emerald-300", Inactive: "bg-rose-500/20 text-rose-300",
  Locked: "bg-rose-500/20 text-rose-300",
};
export const Badge = ({ value, testid }) => (
  <span data-testid={testid} className={`px-2 py-0.5 rounded-full text-xs font-semibold ${BADGE[value] || "bg-slate-500/20 text-slate-300"}`}>{String(value)}</span>
);

export const Btn = ({ children, variant = "primary", className = "", ...rest }) => {
  const styles = {
    primary: "bg-emerald-600 hover:bg-emerald-500 text-white",
    ghost: "bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10",
    danger: "bg-rose-600 hover:bg-rose-500 text-white",
  };
  return <button className={`px-3 py-2 rounded-lg text-sm font-medium transition disabled:opacity-40 ${styles[variant]} ${className}`} {...rest}>{children}</button>;
};

export const Field = ({ label, children }) => (
  <label className="block mb-3">
    <span className="block text-xs font-medium text-slate-400 mb-1">{label}</span>
    {children}
  </label>
);

export const Input = (props) => (
  <input {...props} className={`w-full px-3 py-2 rounded-lg bg-slate-900/60 border border-white/10 text-slate-100 text-sm focus:border-emerald-400 outline-none ${props.className || ""}`} />
);

export const Select = ({ children, ...props }) => (
  <select {...props} className={`w-full px-3 py-2 rounded-lg bg-slate-900/60 border border-white/10 text-slate-100 text-sm ${props.className || ""}`}>{children}</select>
);

// ---- Modal ----
export const Modal = ({ open, onClose, title, children, testid = "modal" }) => {
  if (!open) return null;
  return (
    <div data-testid={`${testid}-overlay`} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div data-testid={testid} className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-5" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-semibold text-white mb-4">{title}</h3>
        {children}
      </div>
    </div>
  );
};

// ---- Toast ----
export const useToast = () => {
  const [toast, setToast] = useState(null);
  const show = (message, kind = "ok") => { setToast({ message, kind }); setTimeout(() => setToast(null), 4000); };
  const node = toast ? (
    <div data-testid="toast" className={`fixed bottom-5 right-5 z-[60] px-4 py-3 rounded-xl text-sm shadow-lg ${toast.kind === "err" ? "bg-rose-600 text-white" : "bg-emerald-600 text-white"}`}>
      <span data-testid="toast-message">{toast.message}</span>
    </div>
  ) : null;
  return { show, node };
};

export const PageTitle = ({ title, sub, actions }) => (
  <div className="flex items-start justify-between mb-5 gap-3 flex-wrap">
    <div>
      <h1 data-testid="page-title" className="text-xl font-bold text-white">{title}</h1>
      {sub && <p className="text-sm text-slate-400 mt-0.5">{sub}</p>}
    </div>
    {actions}
  </div>
);
