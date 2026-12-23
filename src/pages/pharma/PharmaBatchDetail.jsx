import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import pharmaApi, { errMsg } from "../../api/pharma";
import { usePharmaAuth } from "../../context/PharmaAuthContext";
import { useFetch, Loading, ErrorState, Card, Badge, Btn, Modal, Field, Input, Select, PageTitle, useToast } from "../../components/pharma/ui";

export default function PharmaBatchDetail() {
  const { id } = useParams();
  const { role } = usePharmaAuth();
  const { data: b, loading, error, reload } = useFetch(`/batches/${id}`);
  const { show, node } = useToast();
  const [action, setAction] = useState(null); // {key,title,fields,path}
  const [vals, setVals] = useState({});
  const [busy, setBusy] = useState(false);

  const openAction = (a) => { setAction(a); setVals({ reason: "" }); };
  const run = async () => {
    setBusy(true);
    try {
      const res = await pharmaApi.post(action.path, { ...vals, expectedRev: b.rev });
      show(action.success || "Done");
      setAction(null);
      reload();
      if (res.data?.investigation) show(`Investigation ${res.data.investigation.number} opened`, "err");
    } catch (e) { show(errMsg(e), "err"); }
    finally { setBusy(false); }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const isProd = role === "Production" || role === "Admin";
  const isQA = role === "QA" || role === "Admin";

  return (
    <div>
      <PageTitle title={b.batchNo} sub={`${b.product} · ${b.type} · ${b.market}`}
        actions={<Link to="/pharma/batches"><Btn variant="ghost">← Back</Btn></Link>} />

      <div className="grid md:grid-cols-2 gap-4">
        <Card data-testid="batch-summary">
          <h3 className="font-semibold mb-3">Status</h3>
          <dl className="text-sm space-y-2">
            <Row k="Status"><Badge value={b.status} testid="detail-status" /></Row>
            <Row k="Line clearance"><Badge value={b.lineClearanceDone ? "Pass" : "Pending"} testid="detail-lineclearance" /></Row>
            <Row k="Granulation">{b.granulationStarted ? "Started" : "Not started"}</Row>
            <Row k="Yield">{b.yieldPercent != null ? `${b.yieldPercent}%` : "—"}</Row>
            {b.type === "sterile" && <>
              <Row k="Sterility"><Badge value={b.sterilityResult} /></Row>
              <Row k="LAL"><Badge value={b.lalResult} /></Row>
              <Row k="CCIT"><Badge value={b.ccitResult} /></Row>
              <Row k="Lot cert">{b.lotReleaseCert || "—"}</Row>
            </>}
            <Row k="Released">{b.released ? "Yes" : "No"}</Row>
          </dl>
        </Card>

        <Card data-testid="release-panel">
          <h3 className="font-semibold mb-3">Release gating</h3>
          {b.releasable
            ? <p data-testid="releasable" className="text-emerald-300 text-sm">✓ All checks clear — ready for QA release.</p>
            : <ul data-testid="release-blockers" className="text-sm text-amber-300 space-y-1 list-disc pl-5">
                {b.releaseBlockers.map((x, i) => <li key={i} data-testid={`blocker-${i}`}>{x}</li>)}
              </ul>}
          <div className="mt-4 flex flex-wrap gap-2">
            {isProd && !b.lineClearanceDone && <Btn data-testid="act-line-clearance" variant="ghost" onClick={() => openAction({ key: "lc", title: "Sign line clearance", path: `/batches/${id}/line-clearance`, pwd: true, success: "Line clearance signed" })}>Sign line clearance</Btn>}
            {isProd && !b.granulationStarted && <Btn data-testid="act-granulation" variant="ghost" onClick={() => openAction({ key: "gr", title: "Start granulation", path: `/batches/${id}/granulation`, success: "Granulation started" })}>Start granulation</Btn>}
            {isProd && <Btn data-testid="act-yield" variant="ghost" onClick={() => openAction({ key: "yd", title: "Record yield", path: `/batches/${id}/yield`, num: "yieldPercent", success: "Yield recorded" })}>Record yield</Btn>}
            {isProd && b.type === "sterile" && <Btn data-testid="act-filling" variant="ghost" onClick={() => openAction({ key: "fl", title: "Start filling", path: `/batches/${id}/filling`, text: "line", success: "Filling started" })}>Start filling</Btn>}
            {isQA && b.type === "sterile" && <Btn data-testid="act-sterile" variant="ghost" onClick={() => openAction({ key: "st", title: "Update sterile tests", path: `/batches/${id}/sterile`, sterile: true, success: "Sterile tests updated" })}>Update sterile tests</Btn>}
            {isQA && !b.released && <Btn data-testid="act-release" onClick={() => openAction({ key: "rel", title: "QA batch release", path: `/batches/${id}/release`, pwd: true, success: "Batch released" })}>Release batch</Btn>}
          </div>
        </Card>
      </div>

      <Card className="mt-4" data-testid="signatures-panel">
        <h3 className="font-semibold mb-3">E-signatures</h3>
        {(b.signatures || []).length === 0 ? <p className="text-sm text-slate-400" data-testid="no-signatures">No signatures yet.</p> : (
          <table className="w-full text-sm" data-testid="signatures-table">
            <thead><tr className="text-slate-400 text-left"><th className="py-1">Signer</th><th>Meaning</th><th>Time</th><th>Valid</th></tr></thead>
            <tbody>
              {b.signatures.map((s) => (
                <tr key={s._id} className="border-t border-white/5">
                  <td className="py-1.5">{s.signerName} <span className="text-slate-500">({s.role})</span></td>
                  <td>{s.meaning}</td>
                  <td className="text-slate-500">{new Date(s.serverTime).toLocaleString()}</td>
                  <td><Badge value={s.valid ? "Pass" : "OOS"} testid={`sig-valid-${s._id}`} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Modal open={!!action} onClose={() => setAction(null)} title={action?.title} testid="action-modal">
        {action?.num && <Field label="Yield %"><Input data-testid="act-num" type="number" step="0.1" value={vals[action.num] ?? ""} onChange={(e) => setVals({ ...vals, [action.num]: e.target.value })} /></Field>}
        {action?.text && <Field label="Line"><Input data-testid="act-text" value={vals[action.text] ?? ""} onChange={(e) => setVals({ ...vals, [action.text]: e.target.value })} placeholder="LINE-A" /></Field>}
        {action?.sterile && <>
          {["sterilityResult", "lalResult", "ccitResult"].map((f) => (
            <Field key={f} label={f}><Select data-testid={`act-${f}`} value={vals[f] ?? ""} onChange={(e) => setVals({ ...vals, [f]: e.target.value })}><option value="">(unchanged)</option><option>Pass</option><option>Fail</option><option>Pending</option></Select></Field>
          ))}
          <Field label="Lot release certificate"><Input data-testid="act-lotcert" value={vals.lotReleaseCert ?? ""} onChange={(e) => setVals({ ...vals, lotReleaseCert: e.target.value })} placeholder="LRC-003" /></Field>
        </>}
        {action?.pwd && <Field label="Re-enter your password"><Input data-testid="act-password" type="password" value={vals.password ?? ""} onChange={(e) => setVals({ ...vals, password: e.target.value })} /></Field>}
        <Field label="Reason (≥5 chars)"><Input data-testid="act-reason" value={vals.reason ?? ""} onChange={(e) => setVals({ ...vals, reason: e.target.value })} /></Field>
        <Btn data-testid="act-submit" onClick={run} disabled={busy} className="w-full">{busy ? "Working…" : "Confirm"}</Btn>
      </Modal>
      {node}
    </div>
  );
}

const Row = ({ k, children }) => (
  <div className="flex items-center justify-between"><dt className="text-slate-400">{k}</dt><dd>{children}</dd></div>
);
