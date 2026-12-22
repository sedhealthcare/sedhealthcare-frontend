import { Link } from "react-router-dom";
import { useFetch, Loading, ErrorState, Card, Badge, PageTitle } from "../../components/pharma/ui";
import { usePharmaAuth } from "../../context/PharmaAuthContext";

const Stat = ({ label, value, to, testid, tone = "" }) => (
  <Link to={to} data-testid={testid} className="block">
    <Card className={`hover:border-emerald-400/40 transition ${tone}`}>
      <p className="text-3xl font-bold" data-testid={`${testid}-value`}>{value}</p>
      <p className="text-sm text-slate-400 mt-1">{label}</p>
    </Card>
  </Link>
);

export default function PharmaDashboard() {
  const { user } = usePharmaAuth();
  const batches = useFetch("/batches");
  const devs = useFetch("/deviations");
  const capa = useFetch("/capa");
  const equip = useFetch("/equipment");

  if (batches.loading || devs.loading || capa.loading || equip.loading) return <Loading />;
  const err = batches.error || devs.error || capa.error || equip.error;
  if (err) return <ErrorState message={err} onRetry={() => { batches.reload(); devs.reload(); capa.reload(); equip.reload(); }} />;

  const openDevs = devs.data.filter((d) => d.status === "Open");
  const openCapa = capa.data.filter((c) => c.status === "Open");
  const released = batches.data.filter((b) => b.released);
  const alerts = equip.data.filter((e) => e.overdue || e.pressureAlert);

  return (
    <div>
      <PageTitle title={`Welcome, ${user?.name?.split(" ")[0] || "User"}`} sub={`Signed in as ${user?.role}`} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <Stat label="Batches" value={batches.data.length} to="/pharma/batches" testid="stat-batches" />
        <Stat label="Released" value={released.length} to="/pharma/batches" testid="stat-released" />
        <Stat label="Open deviations" value={openDevs.length} to="/pharma/deviations" testid="stat-deviations" tone={openDevs.length ? "border-amber-400/40" : ""} />
        <Stat label="Open CAPA" value={openCapa.length} to="/pharma/deviations" testid="stat-capa" tone={openCapa.length ? "border-amber-400/40" : ""} />
      </div>

      <h2 className="text-sm font-semibold text-slate-300 mb-2">Equipment alerts</h2>
      {alerts.length === 0 ? (
        <Card data-testid="no-alerts" className="text-slate-400 text-sm">No active equipment alerts.</Card>
      ) : (
        <div className="space-y-2" data-testid="alerts">
          {alerts.map((e) => (
            <Card key={e._id} className="flex items-center justify-between border-amber-400/30">
              <span>{e.code} — {e.name}</span>
              <Badge value={e.overdue ? "Calibration overdue" : `Pressure ${e.pressurePa} Pa`} />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
