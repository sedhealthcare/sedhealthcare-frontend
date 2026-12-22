import { useState } from "react";
import pharmaApi, { errMsg } from "../../api/pharma";
import { useFetch, Loading, ErrorState, EmptyState, Card, Badge, Btn, Field, Input, PageTitle, useToast } from "../../components/pharma/ui";

export default function PharmaProducts() {
  const { data, loading, error, reload } = useFetch("/products");
  const { show, node } = useToast();
  const [f2, setF2] = useState("");
  const [f2res, setF2res] = useState(null);

  const checkF2 = async () => {
    try { const r = await pharmaApi.post("/products/f2", { f2: Number(f2) }); setF2res(r.data); }
    catch (e) { show(errMsg(e), "err"); }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div>
      <PageTitle title="Products" sub="NDMA >0.03 ppm = hold · unapproved solvent blocked · f2 ≥ 50.0 passes" />

      <Card className="mb-4" data-testid="f2-tool">
        <h3 className="font-semibold mb-2">f2 similarity check</h3>
        <div className="flex items-end gap-2">
          <div className="flex-1"><Field label="f2 value"><Input data-testid="f2-input" type="number" step="0.1" value={f2} onChange={(e) => setF2(e.target.value)} /></Field></div>
          <Btn data-testid="f2-check" onClick={checkF2} className="mb-3">Check</Btn>
        </div>
        {f2res && <p data-testid="f2-result" className={f2res.pass ? "text-emerald-300 text-sm" : "text-rose-300 text-sm"}>{f2res.message}</p>}
      </Card>

      {data.length === 0 ? <EmptyState title="No products" /> : (
        <div className="space-y-2" data-testid="product-list">
          {data.map((p) => (
            <Card key={p._id} data-testid={`product-${p.name}`} className={p.hold || p.blocked ? "border-rose-400/40" : ""}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{p.name} <span className="text-slate-400 font-normal">· {p.market}</span></p>
                  <p className="text-xs text-slate-500">
                    NDMA {p.ndmaPpm} ppm {p.solvent && `· solvent ${p.solvent}`} {p.isInjection && `· injection${p.registered ? "" : " (unregistered)"}`}
                    {p.apiCoA?.retestDate && ` · retest ${new Date(p.apiCoA.retestDate).toLocaleDateString()}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  {p.hold && <Badge value="OOS" testid={`hold-${p.name}`} />}
                  {p.hold && <span className="text-xs text-rose-300 self-center">HOLD</span>}
                  {p.blocked && <Badge value="Quarantine" testid={`blocked-${p.name}`} />}
                  {!p.hold && !p.blocked && <Badge value="Pass" />}
                </div>
              </div>
              {(p.holdReason || p.blockedReason) && <p className="text-xs text-rose-300 mt-2">{p.holdReason} {p.blockedReason}</p>}
            </Card>
          ))}
        </div>
      )}
      {node}
    </div>
  );
}
