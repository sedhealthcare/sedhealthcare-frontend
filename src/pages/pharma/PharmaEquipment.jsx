import pharmaApi, { errMsg } from "../../api/pharma";
import { usePharmaAuth } from "../../context/PharmaAuthContext";
import { useFetch, Loading, ErrorState, EmptyState, Card, Badge, Btn, PageTitle, useToast } from "../../components/pharma/ui";

export default function PharmaEquipment() {
  const { role } = usePharmaAuth();
  const { data, loading, error, reload } = useFetch("/equipment");
  const { show, node } = useToast();
  const isProd = role === "Production" || role === "Admin";

  const use = async (e) => {
    try { await pharmaApi.post(`/equipment/${e._id}/use`, { reason: "Weighing for batch" }); show(`${e.code} used OK`); }
    catch (err) { show(errMsg(err), "err"); }
  };
  const pressure = async (e) => {
    const v = prompt(`Record pressure (Pa) for ${e.code}:`, "12");
    if (v == null) return;
    try { const r = await pharmaApi.post(`/equipment/${e._id}/pressure`, { pressurePa: Number(v), reason: "Pressure reading" }); show(r.data.message, r.data.alert ? "err" : "ok"); reload(); }
    catch (err) { show(errMsg(err), "err"); }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div>
      <PageTitle title="Equipment" sub="Overdue balances are blocked · room pressure below 10 Pa alerts" />
      {data.length === 0 ? <EmptyState title="No equipment" /> : (
        <div className="space-y-2" data-testid="equipment-list">
          {data.map((e) => (
            <Card key={e._id} data-testid={`equip-${e.code}`} className={`flex items-center justify-between ${e.overdue || e.pressureAlert ? "border-amber-400/40" : ""}`}>
              <div>
                <p className="font-medium">{e.code} <span className="text-slate-400 font-normal">· {e.name}</span></p>
                <p className="text-xs text-slate-500">
                  {e.kind === "balance" && `Calibration due ${e.calibrationDueDate ? new Date(e.calibrationDueDate).toLocaleDateString() : "—"}`}
                  {e.kind === "room" && `Pressure ${e.pressurePa ?? "—"} Pa`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {e.overdue && <Badge value="Calibration overdue" testid={`overdue-${e.code}`} />}
                {e.pressureAlert && <Badge value="Low pressure" testid={`pressure-alert-${e.code}`} />}
                {e.status === "blocked" && <Badge value="Quarantine" />}
                {isProd && e.kind === "balance" && <Btn variant="ghost" data-testid={`use-${e.code}`} onClick={() => use(e)}>Use</Btn>}
                {isProd && e.kind === "room" && <Btn variant="ghost" data-testid={`pressure-${e.code}`} onClick={() => pressure(e)}>Record pressure</Btn>}
              </div>
            </Card>
          ))}
        </div>
      )}
      {node}
    </div>
  );
}
