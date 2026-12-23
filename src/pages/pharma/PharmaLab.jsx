import { useState } from "react";
import pharmaApi, { errMsg } from "../../api/pharma";
import { usePharmaAuth } from "../../context/PharmaAuthContext";
import { useFetch, Loading, ErrorState, EmptyState, Card, Badge, Btn, Modal, Field, Input, Select, PageTitle, useToast } from "../../components/pharma/ui";

export default function PharmaLab() {
  const { role } = usePharmaAuth();
  const specs = useFetch("/lab/specs");
  const results = useFetch("/lab/results");
  const { show, node } = useToast();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const isAnalyst = role === "Analyst" || role === "Admin";
  const isQA = role === "QA" || role === "Admin";

  const enter = async () => {
    setBusy(true);
    try { const r = await pharmaApi.post("/lab/results", form); show(r.data.message || "Saved"); setModal(null); setForm({}); results.reload(); }
    catch (e) { show(errMsg(e), "err"); } finally { setBusy(false); }
  };
  const phase1 = async (res) => {
    const password = prompt("Re-enter your password to sign off Phase I:");
    if (!password) return;
    try { await pharmaApi.post(`/lab/results/${res._id}/phase1`, { password, reason: "Phase I investigation complete", expectedRev: res.rev }); show("OOS released"); results.reload(); }
    catch (e) { show(errMsg(e), "err"); }
  };

  if (specs.loading || results.loading) return <Loading />;
  if (specs.error) return <ErrorState message={specs.error} onRetry={specs.reload} />;
  if (results.error) return <ErrorState message={results.error} onRetry={results.reload} />;

  return (
    <div>
      <PageTitle title="Lab / QC" sub="IP specs for India, USP for US · 1-decimal rounding · OOS lock · OOT alert"
        actions={isAnalyst && <Btn data-testid="enter-result-btn" onClick={() => { setModal(true); setForm({ market: "India", reason: "" }); }}>+ Enter result</Btn>} />

      <Card className="mb-4">
        <h3 className="font-semibold mb-3">Specifications</h3>
        {specs.data.length === 0 ? <EmptyState title="No specs" /> : (
          <table className="w-full text-sm" data-testid="spec-table">
            <thead><tr className="text-left text-slate-400"><th className="py-1">Product</th><th>Market</th><th>Method</th><th>Analyte</th><th>Range</th></tr></thead>
            <tbody>{specs.data.map((s) => (
              <tr key={s._id} className="border-t border-white/5"><td className="py-1.5">{s.product}</td><td>{s.market}</td><td><Badge value={s.method === "IP" ? "Pass" : "Accepted"} testid={`spec-method-${s._id}`} /><span className="ml-1">{s.method}</span></td><td>{s.analyte}</td><td>{s.lower}–{s.upper} {s.unit}</td></tr>
            ))}</tbody>
          </table>
        )}
      </Card>

      <Card>
        <h3 className="font-semibold mb-3">Results</h3>
        {results.data.length === 0 ? <EmptyState title="No results yet" /> : (
          <table className="w-full text-sm" data-testid="result-table">
            <thead><tr className="text-left text-slate-400"><th className="py-1">Batch</th><th>Analyte</th><th>Value</th><th>Result</th><th>Flags</th><th></th></tr></thead>
            <tbody>{results.data.map((r) => (
              <tr key={r._id} data-testid={`result-${r._id}`} className="border-t border-white/5">
                <td className="py-1.5">{r.batchNo}</td><td>{r.analyte}</td><td data-testid={`result-value-${r._id}`}>{r.value}</td>
                <td><Badge value={r.result} testid={`result-status-${r._id}`} /></td>
                <td className="text-xs text-amber-300">{r.locked && "🔒 locked "}{r.unregisteredInjection && "⚠ unregistered injection"}</td>
                <td>{isQA && r.locked && <Btn variant="ghost" data-testid={`phase1-${r._id}`} onClick={() => phase1(r)}>Phase I sign-off</Btn>}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </Card>

      <Modal open={!!modal} onClose={() => setModal(null)} title="Enter assay result" testid="result-modal">
        <Field label="Batch no"><Input data-testid="r-batch" value={form.batchNo || ""} onChange={(e) => setForm({ ...form, batchNo: e.target.value })} /></Field>
        <Field label="Product"><Input data-testid="r-product" value={form.product || ""} onChange={(e) => setForm({ ...form, product: e.target.value })} /></Field>
        <Field label="Market"><Select data-testid="r-market" value={form.market || "India"} onChange={(e) => setForm({ ...form, market: e.target.value })}><option>India</option><option>US</option></Select></Field>
        <Field label="Analyte"><Input data-testid="r-analyte" value={form.analyte || ""} onChange={(e) => setForm({ ...form, analyte: e.target.value })} placeholder="Assay" /></Field>
        <Field label="Value"><Input data-testid="r-value" type="number" step="0.01" value={form.value ?? ""} onChange={(e) => setForm({ ...form, value: e.target.value })} /></Field>
        <Field label="Reference standard code (optional)"><Input data-testid="r-refstd" value={form.refStandardCode || ""} onChange={(e) => setForm({ ...form, refStandardCode: e.target.value })} placeholder="RS-PARA-OK" /></Field>
        <Field label="Reason (≥5 chars)"><Input data-testid="r-reason" value={form.reason || ""} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Field>
        <Btn data-testid="r-submit" onClick={enter} disabled={busy} className="w-full">{busy ? "Saving…" : "Submit result"}</Btn>
      </Modal>
      {node}
    </div>
  );
}
