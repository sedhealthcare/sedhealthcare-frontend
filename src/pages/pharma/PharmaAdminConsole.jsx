import { Link } from "react-router-dom";
import { Users, Database, FlaskConical, Wrench, TestTubes, ClipboardList, ArrowRight, AlertTriangle } from "lucide-react";
import { useFetch, Card, PageTitle } from "../../components/pharma/ui";

// A single admin domain tile. `flags` is an array of {label, tone} shown as small
// chips (tone "warn" = amber, "err" = rose, anything else = muted).
function AdminCard({ icon: Icon, title, desc, to, loading, error, count, unit, flags = [], testid }) {
  return (
    <Link to={to} data-testid={testid} className="block group">
      <Card className="h-full hover:border-emerald-400/40 transition">
        <div className="flex items-start justify-between">
          <div className="p-2 rounded-xl bg-emerald-900/50 border border-emerald-400/20"><Icon size={18} className="text-emerald-300" /></div>
          <ArrowRight size={16} className="text-slate-500 group-hover:text-emerald-300 transition" />
        </div>
        <p className="mt-3 font-semibold text-white">{title}</p>
        <p className="text-xs text-slate-400">{desc}</p>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-white" data-testid={`${testid}-count`}>
            {loading ? "…" : error ? "—" : count}
          </span>
          <span className="text-xs text-slate-500">{unit}</span>
        </div>
        {!loading && !error && flags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {flags.map((f) => (
              <span key={f.label}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                  f.tone === "err" ? "bg-rose-500/15 text-rose-300"
                  : f.tone === "warn" ? "bg-amber-500/15 text-amber-300"
                  : "bg-slate-500/15 text-slate-300"}`}>
                {(f.tone === "err" || f.tone === "warn") && <AlertTriangle size={11} />}{f.label}
              </span>
            ))}
          </div>
        )}
      </Card>
    </Link>
  );
}

export default function PharmaAdminConsole() {
  const users = useFetch("/admin/users");
  const refs = useFetch("/lab/reference-standards");
  const media = useFetch("/media-fills");
  const equip = useFetch("/equipment");
  const products = useFetch("/products");
  const specs = useFetch("/lab/specs");

  const arr = (s) => (Array.isArray(s.data) ? s.data : []);
  const n = (p) => arr(users).filter(p).length;

  return (
    <div>
      <PageTitle title="Admin Console" sub="Single pane for pharma users and master data · Admin only" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="admin-console-grid">
        <AdminCard
          icon={Users} title="Users" desc="Provision, lock, deactivate, reset passwords"
          to="/pharma/users" testid="admin-card-users"
          loading={users.loading} error={users.error} count={arr(users).length} unit="accounts"
          flags={[
            { label: `${n((u) => u.active !== false)} active`, tone: "ok" },
            ...(n((u) => u.active === false) ? [{ label: `${n((u) => u.active === false)} inactive`, tone: "err" }] : []),
            ...(n((u) => u.locked) ? [{ label: `${n((u) => u.locked)} locked`, tone: "err" }] : []),
          ]}
        />
        <AdminCard
          icon={Database} title="Reference Standards" desc="Expiry-controlled QC standards"
          to="/pharma/master-data" testid="admin-card-refs"
          loading={refs.loading} error={refs.error} count={arr(refs).length} unit="standards"
          flags={arr(refs).filter((r) => r.expired).length
            ? [{ label: `${arr(refs).filter((r) => r.expired).length} expired`, tone: "err" }]
            : [{ label: "all in date", tone: "ok" }]}
        />
        <AdminCard
          icon={ClipboardList} title="Media Fills" desc="Aseptic line validity for filling"
          to="/pharma/master-data" testid="admin-card-media"
          loading={media.loading} error={media.error} count={arr(media).length} unit="lines"
          flags={arr(media).filter((m) => m.expired).length
            ? [{ label: `${arr(media).filter((m) => m.expired).length} expired`, tone: "err" }]
            : [{ label: "all valid", tone: "ok" }]}
        />
        <AdminCard
          icon={Wrench} title="Equipment" desc="Calibration & room pressure"
          to="/pharma/equipment" testid="admin-card-equip"
          loading={equip.loading} error={equip.error} count={arr(equip).length} unit="assets"
          flags={[
            ...(arr(equip).filter((e) => e.overdue).length ? [{ label: `${arr(equip).filter((e) => e.overdue).length} overdue cal`, tone: "err" }] : []),
            ...(arr(equip).filter((e) => e.pressureAlert).length ? [{ label: `${arr(equip).filter((e) => e.pressureAlert).length} pressure alert`, tone: "warn" }] : []),
            ...(!arr(equip).some((e) => e.overdue || e.pressureAlert) ? [{ label: "all compliant", tone: "ok" }] : []),
          ]}
        />
        <AdminCard
          icon={TestTubes} title="Products" desc="Impurity, solvent & CoA rules"
          to="/pharma/products" testid="admin-card-products"
          loading={products.loading} error={products.error} count={arr(products).length} unit="products"
          flags={arr(products).filter((p) => p.blocked).length
            ? [{ label: `${arr(products).filter((p) => p.blocked).length} on hold`, tone: "err" }]
            : [{ label: "none on hold", tone: "ok" }]}
        />
        <AdminCard
          icon={FlaskConical} title="Lab Specs" desc="IP / USP specifications by market"
          to="/pharma/lab" testid="admin-card-specs"
          loading={specs.loading} error={specs.error} count={arr(specs).length} unit="specs"
          flags={[{ label: "by market", tone: "ok" }]}
        />
      </div>
    </div>
  );
}
