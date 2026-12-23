import { useState } from "react";
import { Link } from "react-router-dom";
import pharmaApi, { errMsg } from "../../api/pharma";
import { usePharmaAuth } from "../../context/PharmaAuthContext";
import { useFetch, Loading, ErrorState, EmptyState, Card, Badge, Btn, Modal, Field, Input, Select, PageTitle, useToast } from "../../components/pharma/ui";

export default function PharmaBatches() {
  const { role } = usePharmaAuth();
  const { data, loading, error, reload } = useFetch("/batches");
  const { show, node } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ product: "", market: "India", type: "oral", reason: "" });
  const [busy, setBusy] = useState(false);

  const create = async () => {
    setBusy(true);
    try { await pharmaApi.post("/batches", form); setOpen(false); setForm({ product: "", market: "India", type: "oral", reason: "" }); show("Batch created"); reload(); }
    catch (e) { show(errMsg(e), "err"); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageTitle title="Batches / eBMR" sub="Electronic batch manufacturing records"
        actions={(role === "Production" || role === "Admin") && <Btn data-testid="new-batch-btn" onClick={() => setOpen(true)}>+ New batch</Btn>} />

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && (data.length === 0 ? <EmptyState title="No batches yet" hint="Create a batch to begin." /> : (
        <div className="space-y-2" data-testid="batch-list">
          {data.map((b) => (
            <Link key={b._id} to={`/pharma/batches/${b._id}`} data-testid={`batch-row-${b.batchNo}`}>
              <Card className="flex items-center justify-between hover:border-emerald-400/40 transition">
                <div>
                  <p className="font-semibold">{b.batchNo} <span className="text-slate-400 font-normal">· {b.product}</span></p>
                  <p className="text-xs text-slate-500 mt-0.5">{b.type} · {b.market} {b.yieldPercent != null && `· yield ${b.yieldPercent}%`}</p>
                </div>
                <Badge value={b.status} testid={`batch-status-${b.batchNo}`} />
              </Card>
            </Link>
          ))}
        </div>
      ))}

      <Modal open={open} onClose={() => setOpen(false)} title="New batch" testid="new-batch-modal">
        <Field label="Product"><Input data-testid="nb-product" value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} placeholder="Paracetamol Tablets IP 500mg" /></Field>
        <Field label="Market"><Select data-testid="nb-market" value={form.market} onChange={(e) => setForm({ ...form, market: e.target.value })}><option>India</option><option>US</option></Select></Field>
        <Field label="Type"><Select data-testid="nb-type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="oral">oral</option><option value="sterile">sterile</option></Select></Field>
        <Field label="Reason (≥5 chars)"><Input data-testid="nb-reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Batch record created" /></Field>
        <Btn data-testid="nb-submit" onClick={create} disabled={busy} className="w-full">{busy ? "Creating…" : "Create batch"}</Btn>
      </Modal>
      {node}
    </div>
  );
}
