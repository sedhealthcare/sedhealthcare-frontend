import { useState } from "react";
import pharmaApi, { errMsg } from "../../api/pharma";
import { usePharmaAuth } from "../../context/PharmaAuthContext";
import { useFetch, Loading, ErrorState, EmptyState, Card, Badge, Btn, Modal, Field, Input, Select, PageTitle, useToast } from "../../components/pharma/ui";

export default function PharmaDeviations() {
  const { role } = usePharmaAuth();
  const devs = useFetch("/deviations");
  const capa = useFetch("/capa");
  const { show, node } = useToast();
  const [modal, setModal] = useState(null); // {kind:'dev'|'capa'}
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const isQA = role === "QA" || role === "Admin";

  const create = async () => {
    setBusy(true);
    try {
      await pharmaApi.post(modal.kind === "dev" ? "/deviations" : "/capa", form);
      show("Created"); setModal(null); setForm({});
      modal.kind === "dev" ? devs.reload() : capa.reload();
    } catch (e) { show(errMsg(e), "err"); } finally { setBusy(false); }
  };
  const close = async (kind, item) => {
    const reason = prompt("Closure reason (≥5 chars):", "Root cause addressed and verified");
    if (reason == null) return;
    try { await pharmaApi.post(`/${kind === "dev" ? "deviations" : "capa"}/${item._id}/close`, { reason }); show("Closed"); kind === "dev" ? devs.reload() : capa.reload(); }
    catch (e) { show(errMsg(e), "err"); }
  };

  if (devs.loading || capa.loading) return <Loading />;
  if (devs.error) return <ErrorState message={devs.error} onRetry={devs.reload} />;
  if (capa.error) return <ErrorState message={capa.error} onRetry={capa.reload} />;

  const openNew = (kind) => { setModal({ kind }); setForm({ severity: "Major", reason: "" }); };

  return (
    <div>
      <PageTitle title="Deviations & CAPA" sub="Open Critical/Major deviations or any open CAPA block batch release" />
      <div className="grid md:grid-cols-2 gap-4">
        <DCList kind="dev" items={devs.data} isQA={isQA} onNew={() => openNew("dev")} onClose={close} />
        <DCList kind="capa" items={capa.data} isQA={isQA} onNew={() => openNew("capa")} onClose={close} />
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={`New ${modal?.kind === "dev" ? "deviation" : "CAPA"}`} testid="dc-modal">
        <Field label="Batch no (optional)"><Input data-testid="dc-batch" value={form.batchNo || ""} onChange={(e) => setForm({ ...form, batchNo: e.target.value })} /></Field>
        <Field label="Title"><Input data-testid="dc-title" value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
        <Field label="Severity"><Select data-testid="dc-severity" value={form.severity || "Major"} onChange={(e) => setForm({ ...form, severity: e.target.value })}><option>Critical</option><option>Major</option><option>Minor</option></Select></Field>
        <Field label="Reason (≥5 chars)"><Input data-testid="dc-reason" value={form.reason || ""} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Field>
        <Btn data-testid="dc-submit" onClick={create} disabled={busy} className="w-full">{busy ? "Saving…" : "Create"}</Btn>
      </Modal>
      {node}
    </div>
  );
}

function DCList({ kind, items, isQA, onNew, onClose }) {
  return (
    <Card>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">{kind === "dev" ? "Deviations" : "CAPA"}</h3>
        <Btn variant="ghost" data-testid={`new-${kind}`} onClick={onNew}>+ New</Btn>
      </div>
      {items.length === 0 ? <EmptyState title={`No ${kind === "dev" ? "deviations" : "CAPA"}`} /> : (
        <div className="space-y-2" data-testid={`${kind}-list`}>
          {items.map((it) => (
            <div key={it._id} data-testid={`${kind}-${it.number}`} className="flex items-center justify-between p-2 rounded-lg bg-white/5">
              <div>
                <p className="text-sm font-medium">{it.number} <Badge value={it.severity} /></p>
                <p className="text-xs text-slate-500">{it.batchNo || "—"} · {it.title}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge value={it.status} testid={`${kind}-status-${it.number}`} />
                {isQA && it.status === "Open" && <Btn variant="ghost" data-testid={`close-${kind}-${it.number}`} onClick={() => onClose(kind, it)}>Close</Btn>}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
