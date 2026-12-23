import { useState } from "react";
import pharmaApi, { errMsg } from "../../api/pharma";
import { useFetch, Loading, ErrorState, EmptyState, Card, Badge, Btn, Modal, Field, Input, PageTitle, useToast } from "../../components/pharma/ui";

const iso = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");

export default function PharmaMasterData() {
  const refs = useFetch("/lab/reference-standards");
  const fills = useFetch("/media-fills");
  const { show, node } = useToast();
  const [modal, setModal] = useState(null); // {kind:'ref'|'fill', mode:'new'|'edit', item}
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);

  const openNew = (kind) => { setModal({ kind, mode: "new" }); setForm({ reason: "" }); };
  const openEdit = (kind, item) => {
    setModal({ kind, mode: "edit", item });
    setForm(kind === "ref" ? { name: item.name, expiryDate: iso(item.expiryDate), reason: "" }
      : { validUntil: iso(item.validUntil), lastRunDate: iso(item.lastRunDate), reason: "" });
  };

  const save = async () => {
    setBusy(true);
    try {
      const { kind, mode, item } = modal;
      const base = kind === "ref" ? "/lab/reference-standards" : "/media-fills";
      if (mode === "new") await pharmaApi.post(base, form);
      else await pharmaApi.put(`${base}/${item._id}`, form);
      show(mode === "new" ? "Created" : "Updated");
      setModal(null); setForm({});
      kind === "ref" ? refs.reload() : fills.reload();
    } catch (e) { show(errMsg(e), "err"); }
    finally { setBusy(false); }
  };

  if (refs.loading || fills.loading) return <Loading />;
  if (refs.error) return <ErrorState message={refs.error} onRetry={refs.reload} />;
  if (fills.error) return <ErrorState message={fills.error} onRetry={fills.reload} />;

  return (
    <div>
      <PageTitle title="Master Data (Admin)" sub="Reference standards & aseptic media-fill validity used by Lab and Sterile checks" />

      <div className="grid md:grid-cols-2 gap-4">
        {/* Reference standards */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Reference standards</h3>
            <Btn variant="ghost" data-testid="new-ref" onClick={() => openNew("ref")}>+ New</Btn>
          </div>
          {refs.data.length === 0 ? <EmptyState title="No reference standards" /> : (
            <div className="space-y-2" data-testid="ref-list">
              {refs.data.map((r) => (
                <div key={r._id} data-testid={`ref-${r.code}`} className={`flex items-center justify-between p-2 rounded-lg bg-white/5 ${r.expired ? "border border-rose-400/40" : ""}`}>
                  <div>
                    <p className="text-sm font-medium">{r.code} <span className="text-slate-400 font-normal">· {r.name}</span></p>
                    <p className="text-xs text-slate-500">expires {iso(r.expiryDate)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge value={r.expired ? "OOS" : "Pass"} testid={`ref-exp-${r.code}`} />
                    <Btn variant="ghost" data-testid={`edit-ref-${r.code}`} onClick={() => openEdit("ref", r)}>Edit</Btn>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Media fills */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Media fills (lines)</h3>
            <Btn variant="ghost" data-testid="new-fill" onClick={() => openNew("fill")}>+ New</Btn>
          </div>
          {fills.data.length === 0 ? <EmptyState title="No media fills" /> : (
            <div className="space-y-2" data-testid="fill-list">
              {fills.data.map((m) => (
                <div key={m._id} data-testid={`fill-${m.line}`} className={`flex items-center justify-between p-2 rounded-lg bg-white/5 ${m.expired ? "border border-rose-400/40" : ""}`}>
                  <div>
                    <p className="text-sm font-medium">{m.line}</p>
                    <p className="text-xs text-slate-500">valid until {iso(m.validUntil)}{m.lastRunDate && ` · last run ${iso(m.lastRunDate)}`}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge value={m.expired ? "OOS" : "Pass"} testid={`fill-exp-${m.line}`} />
                    <Btn variant="ghost" data-testid={`edit-fill-${m.line}`} onClick={() => openEdit("fill", m)}>Edit</Btn>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={`${modal?.mode === "new" ? "New" : "Edit"} ${modal?.kind === "ref" ? "reference standard" : "media fill"}`} testid="master-modal">
        {modal?.kind === "ref" ? <>
          {modal?.mode === "new" && <Field label="Code"><Input data-testid="m-code" value={form.code || ""} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="RS-PARA-OK" /></Field>}
          <Field label="Name"><Input data-testid="m-name" value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Expiry date"><Input data-testid="m-expiry" type="date" value={form.expiryDate || ""} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} /></Field>
        </> : <>
          {modal?.mode === "new" && <Field label="Line"><Input data-testid="m-line" value={form.line || ""} onChange={(e) => setForm({ ...form, line: e.target.value })} placeholder="LINE-A" /></Field>}
          <Field label="Valid until"><Input data-testid="m-validuntil" type="date" value={form.validUntil || ""} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} /></Field>
          <Field label="Last run date (optional)"><Input data-testid="m-lastrun" type="date" value={form.lastRunDate || ""} onChange={(e) => setForm({ ...form, lastRunDate: e.target.value })} /></Field>
        </>}
        <Field label="Reason (≥5 chars)"><Input data-testid="m-reason" value={form.reason || ""} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Field>
        <Btn data-testid="m-submit" onClick={save} disabled={busy} className="w-full">{busy ? "Saving…" : "Save"}</Btn>
      </Modal>
      {node}
    </div>
  );
}
