import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useState } from "react";
import { usePharmaAuth } from "../../context/PharmaAuthContext";
import {
  LayoutDashboard, FlaskConical, Boxes, AlertTriangle, ClipboardCheck, Wrench,
  Package, TestTubes, Stethoscope, FileCheck2, Upload, History, Users, Database, LogOut, Menu, X, ShieldCheck, Settings,
} from "lucide-react";

const LINKS = [
  { to: "/pharma", label: "Dashboard", icon: LayoutDashboard, end: true, testid: "nav-dashboard" },
  { to: "/pharma/batches", label: "Batches / eBMR", icon: Boxes, testid: "nav-batches" },
  { to: "/pharma/deviations", label: "Deviations & CAPA", icon: AlertTriangle, testid: "nav-deviations" },
  { to: "/pharma/lab", label: "Lab / QC", icon: FlaskConical, testid: "nav-lab" },
  { to: "/pharma/equipment", label: "Equipment", icon: Wrench, testid: "nav-equipment" },
  { to: "/pharma/products", label: "Products", icon: TestTubes, testid: "nav-products" },
  { to: "/pharma/stability", label: "Stability", icon: ClipboardCheck, testid: "nav-stability" },
  { to: "/pharma/packaging", label: "Packaging", icon: Package, testid: "nav-packaging" },
  { to: "/pharma/clinical", label: "Clinical", icon: Stethoscope, testid: "nav-clinical" },
  { to: "/pharma/regulatory", label: "Regulatory", icon: FileCheck2, testid: "nav-regulatory" },
  { to: "/pharma/import", label: "Data Import", icon: Upload, testid: "nav-import" },
  { to: "/pharma/audit", label: "Audit Trail", icon: History, testid: "nav-audit" },
  { to: "/pharma/master-data", label: "Master Data", icon: Database, testid: "nav-master", roles: ["Admin", "QA"] },
  { to: "/pharma/admin", label: "Admin Console", icon: Settings, testid: "nav-admin", adminOnly: true },
  { to: "/pharma/users", label: "Users (Admin)", icon: Users, testid: "nav-users", adminOnly: true },
];

const canSee = (l, role) => {
  if (l.adminOnly) return role === "Admin";
  if (l.roles) return l.roles.includes(role);
  return true;
};

function Sidebar({ user, onClose, onLogout }) {
  return (
    <div className="w-64 p-4 flex flex-col h-full bg-slate-950/95">
      <div className="flex items-center justify-between mb-6 px-2 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-900/60 border border-emerald-400/30"><ShieldCheck size={18} className="text-emerald-300" /></div>
          <div>
            <p className="font-bold text-white text-sm">Pharma Quality</p>
            <p className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold">SedHealthcare</p>
          </div>
        </div>
        {onClose && <button onClick={onClose} className="lg:hidden p-1.5 text-slate-400"><X size={18} /></button>}
      </div>
      <nav className="space-y-1 flex-1 overflow-y-auto" data-testid="pharma-nav">
        {LINKS.filter((l) => canSee(l, user?.role)).map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} data-testid={l.testid} onClick={onClose}
            className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${isActive ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white hover:bg-white/5"}`}>
            <l.icon size={17} /> {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-3 pt-3 border-t border-white/10">
        <div className="px-3 py-2 text-xs text-slate-400">
          <p className="text-slate-200 font-medium" data-testid="current-user">{user?.name}</p>
          <p data-testid="current-role" className="text-emerald-400">{user?.role}</p>
        </div>
        <button data-testid="logout-btn" onClick={onLogout} className="w-full flex items-center gap-2 px-3 py-2.5 text-rose-400 hover:bg-rose-500/10 rounded-xl text-sm font-medium">
          <LogOut size={16} /> Logout
        </button>
      </div>
    </div>
  );
}

export default function PharmaLayout() {
  const { user, logout } = usePharmaAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);

  const doLogout = async () => { await logout(); nav("/pharma/login"); };

  return (
    <div className="min-h-screen flex text-slate-100" style={{ background: "linear-gradient(135deg,#020617,#0c1e3e 40%,#0f172a)" }}>
      <div className="hidden lg:block border-r border-white/10"><Sidebar user={user} onLogout={doLogout} /></div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0"><Sidebar user={user} onClose={() => setOpen(false)} onLogout={doLogout} /></div>
        </div>
      )}
      <main className="flex-1 min-w-0 overflow-auto">
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-white/10 sticky top-0 bg-slate-950/90 z-30">
          <button onClick={() => setOpen(true)} data-testid="mobile-menu-btn"><Menu size={22} /></button>
          <span className="font-bold text-sm">Pharma Quality</span>
          <button onClick={doLogout}><LogOut size={18} className="text-rose-400" /></button>
        </header>
        <div className="p-4 sm:p-6 max-w-6xl mx-auto"><Outlet /></div>
      </main>
    </div>
  );
}
