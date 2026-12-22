import { useState } from "react";
import pharmaApi, { errMsg } from "../../api/pharma";
import { useFetch, Loading, ErrorState, EmptyState, Card, Badge, Btn, Modal, Field, Input, Select, PageTitle, useToast } from "../../components/pharma/ui";

export default function PharmaStability() {
  const { data, loading, error, reload } = useFetch("/stability");
  const { show, node } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ market: "India", reason: "" });

  const create = async () => {
    try { await pharmaApi.post("/stability", form); show("Study created"); setOpen(false); setForm({ market: "India", reason: "" }); reload(); }
    catch (e) { show(errMsg(e), "err"); }
  };
  const toggleTest = async (study, month, t) => {
    try { await pharmaApi.post(`/stability/${study._id}/test`, { month, testName: t.name, done: !t.done, reason: "Stability test recorded" }); reload(); }
    catch (e) { show(errMsg(e), "err"); }
  };
  const closeTp = async (study, month) => {
    try { await pharmaApi.post(`/stability/${study._id}/close`, { month, reason: "Timepoint closed after review" }); show(`M${month} closed`); reload(); }
    catch (e) { show(errMsg(e), "err"); }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div>
      <PageTitle title="Stability" sub="India 30°C/75% RH · US 25°C/60% RH · can't close a timepoint with missing tests"
        actions={<Btn data-testid="new-study-btn" onClick={() => setOpen(true)}>+ New study</Btn>} />
      {data.length === 0 ? <EmptyState title="No stability studies" /> : (
        <div className="space-y-3" data-testid="study-list">
          {data.map((s) => (
            <Card key={s._id} data-testid={`study-${s._id}`}>
              <p className="font-medium">{s.product} <span className="text-slate-400 font-normal">· {s.market} · {s.condition}</span></p>
              <div className="mt-3 grid sm:grid-cols-2 gap-2">
                {s.timepoints.filter((tp) => tp.month <= 12).map((tp) => (
                  <div key={tp.month} className="p-2 rounded-lg bg-white/5" data-testid={`tp-${s._id}-${tp.month}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">Month {tp.month}</span>
                      {tp.closed ? <Badge value="Closed" /> : <Btn variant="ghost" data-testid={`close-tp-${s._id}-${tp.month}`} onClick={() => closeTp(s, tp.month)}>Close</Btn>}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {tp.tests.map((t) => (
                        <button key={t.name} disabled={tp.closed} data-testid={`test-${s._id}-${tp.month}-${t.name}`} onClick={() => toggleTest(s, tp.month, t)}
                          className={`text-xs px-2 py-0.5 rounded-full ${t.done ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-500/20 text-slate-400"}`}>
                          {t.done ? "✓" : "○"} {t.name}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New stability study" testid="study-modal">
        <Field label="Product"><Input data-testid="st-product" value={form.product || ""} onChange={(e) => setForm({ ...form, product: e.target.value })} /></Field>
        <Field label="Market"><Select data-testid="st-market" value={form.market} onChange={(e) => setForm({ ...form, market: e.target.value })}><option>India</option><option>US</option></Select></Field>
        <Field label="Reason (≥5 chars)"><Input data-testid="st-reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Field>
        <Btn data-testid="st-submit" onClick={create} className="w-full">Create</Btn>
      </Modal>
      {node}
    </div>
  );
}
