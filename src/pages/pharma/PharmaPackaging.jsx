import { useState } from "react";
import pharmaApi, { errMsg } from "../../api/pharma";
import { usePharmaAuth } from "../../context/PharmaAuthContext";
import { useFetch, Loading, ErrorState, EmptyState, Card, Badge, Btn, Modal, Field, Input, Select, PageTitle, useToast } from "../../components/pharma/ui";

export default function PharmaPackaging() {
  const { role } = usePharmaAuth();
  const { data, loading, error, reload } = useFetch("/packaging");
  const { show, node } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ market: "India", scheduleH1Warning: false, reason: "" });
  const isProd = role === "Production" || role === "Admin";
  const isQA = role === "QA" || role === "Admin";

  const create = async () => {
    try { await pharmaApi.post("/packaging", form); show("Run created"); setOpen(false); setForm({ market: "India", scheduleH1Warning: false, reason: "" }); reload(); }
    catch (e) { show(errMsg(e), "err"); }
  };
  const release = async (r) => {
    try { await pharmaApi.post(`/packaging/${r._id}/release`, { reason: "Packaging release approved" }); show("Released"); reload(); }
    catch (e) { show(errMsg(e), "err"); }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div>
      <PageTitle title="Packaging" sub="India: QR + Schedule H1 · US: serial export · variance >0.5% locks release"
        actions={isProd && <Btn data-testid="new-pack-btn" onClick={() => setOpen(true)}>+ New run</Btn>} />
      {data.length === 0 ? <EmptyState title="No packaging runs" /> : (
        <div className="space-y-2" data-testid="pack-list">
          {data.map((r) => (
            <Card key={r._id} data-testid={`pack-${r._id}`} className="flex items-center justify-between">
              <div>
                <p className="font-medium">{r.batchNo} <span className="text-slate-400 font-normal">· {r.market}</span></p>
                <p className="text-xs text-slate-500">
                  {r.market === "India" ? `QR ${r.qrCode || "—"} · H1 ${r.scheduleH1Warning ? "yes" : "no"}` : `serials ${r.serialData ? "captured" : "—"}`} · variance {r.variancePercent}%
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge value={r.released ? "Released" : "Open"} testid={`pack-status-${r._id}`} />
                {isQA && !r.released && <Btn variant="ghost" data-testid={`release-pack-${r._id}`} onClick={() => release(r)}>Release</Btn>}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New packaging run" testid="pack-modal">
        <Field label="Batch no"><Input data-testid="pk-batch" value={form.batchNo || ""} onChange={(e) => setForm({ ...form, batchNo: e.target.value })} /></Field>
        <Field label="Market"><Select data-testid="pk-market" value={form.market} onChange={(e) => setForm({ ...form, market: e.target.value })}><option>India</option><option>US</option></Select></Field>
        {form.market === "India" ? <>
          <Field label="QR code"><Input data-testid="pk-qr" value={form.qrCode || ""} onChange={(e) => setForm({ ...form, qrCode: e.target.value })} /></Field>
          <label className="flex items-center gap-2 mb-3 text-sm"><input data-testid="pk-h1" type="checkbox" checked={form.scheduleH1Warning} onChange={(e) => setForm({ ...form, scheduleH1Warning: e.target.checked })} /> Schedule H1 warning present</label>
        </> : (
          <Field label="Serial data (comma separated)"><Input data-testid="pk-serial" value={form.serialData || ""} onChange={(e) => setForm({ ...form, serialData: e.target.value })} /></Field>
        )}
        <Field label="Variance %"><Input data-testid="pk-variance" type="number" step="0.1" value={form.variancePercent ?? ""} onChange={(e) => setForm({ ...form, variancePercent: e.target.value })} /></Field>
        <Field label="Reason (≥5 chars)"><Input data-testid="pk-reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Field>
        <Btn data-testid="pk-submit" onClick={create} className="w-full">Create</Btn>
      </Modal>
      {node}
    </div>
  );
}
