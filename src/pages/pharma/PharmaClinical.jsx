import { useState } from "react";
import pharmaApi, { errMsg } from "../../api/pharma";
import { useFetch, Loading, ErrorState, EmptyState, Card, Badge, Btn, Modal, Field, Input, Select, PageTitle, useToast } from "../../components/pharma/ui";

export default function PharmaClinical() {
  const sites = useFetch("/clinical/sites");
  const events = useFetch("/clinical/events");
  const { show, node } = useToast();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});

  const createSite = async () => {
    try { await pharmaApi.post("/clinical/sites", form); show("Site created"); setModal(null); setForm({}); sites.reload(); }
    catch (e) { show(errMsg(e), "err"); }
  };
  const activate = async (s) => {
    try { await pharmaApi.post(`/clinical/sites/${s._id}/activate`, { reason: "Activation after approvals" }); show("Activated"); sites.reload(); }
    catch (e) { show(errMsg(e), "err"); }
  };
  const updateApprovals = async (s) => {
    try { await pharmaApi.put(`/clinical/sites/${s._id}`, { ec: true, regulatory: true, registryId: s.registryId || "CTRI/2026/01/000001", reason: "Approvals and registry recorded" }); show("Updated"); sites.reload(); }
    catch (e) { show(errMsg(e), "err"); }
  };
  const createEvent = async () => {
    try { const r = await pharmaApi.post("/clinical/events", form); show(`Deadline ${new Date(r.data.deadlineAt).toLocaleDateString()}`); setModal(null); setForm({}); events.reload(); }
    catch (e) { show(errMsg(e), "err"); }
  };

  if (sites.loading || events.loading) return <Loading />;
  if (sites.error) return <ErrorState message={sites.error} onRetry={sites.reload} />;

  return (
    <div>
      <PageTitle title="Clinical" sub="Site activation needs EC + regulatory approval + registry ID · safety event deadlines & XML" />
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <div className="flex items-center justify-between mb-3"><h3 className="font-semibold">Sites</h3><Btn variant="ghost" data-testid="new-site" onClick={() => { setModal("site"); setForm({ ec: false, regulatory: false }); }}>+ Site</Btn></div>
          {sites.data.length === 0 ? <EmptyState title="No sites" /> : sites.data.map((s) => (
            <div key={s._id} data-testid={`site-${s._id}`} className="p-2 rounded-lg bg-white/5 mb-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{s.name}</span>
                <Badge value={s.activated ? "Released" : "Open"} testid={`site-status-${s._id}`} />
              </div>
              <p className="text-xs text-slate-500 mt-1">EC {s.approvals.ec ? "✓" : "✗"} · Reg {s.approvals.regulatory ? "✓" : "✗"} · Registry {s.registryId || "—"}</p>
              <div className="flex gap-2 mt-2">
                {!s.activated && <Btn variant="ghost" data-testid={`approve-site-${s._id}`} onClick={() => updateApprovals(s)}>Grant approvals</Btn>}
                {!s.activated && <Btn variant="ghost" data-testid={`activate-site-${s._id}`} onClick={() => activate(s)}>Activate</Btn>}
              </div>
            </div>
          ))}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-3"><h3 className="font-semibold">Safety events</h3><Btn variant="ghost" data-testid="new-event" onClick={() => { setModal("event"); setForm({ type: "SAE", onsetAt: "" }); }}>+ Event</Btn></div>
          {events.data.length === 0 ? <EmptyState title="No events" /> : events.data.map((ev) => (
            <div key={ev._id} data-testid={`event-${ev._id}`} className="p-2 rounded-lg bg-white/5 mb-2 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{ev.type}{ev.fatal ? " (fatal)" : ""}</p>
                <p className="text-xs text-slate-500">onset {new Date(ev.onsetAt).toLocaleDateString()} · due {new Date(ev.deadlineAt).toLocaleDateString()}</p>
              </div>
              <a data-testid={`event-xml-${ev._id}`} href={`/api/pharma/clinical/events/${ev._id}/xml`} target="_blank" rel="noreferrer" className="text-xs text-emerald-400 underline">XML</a>
            </div>
          ))}
        </Card>
      </div>

      <Modal open={modal === "site"} onClose={() => setModal(null)} title="New clinical site" testid="site-modal">
        <Field label="Name"><Input data-testid="cs-name" value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Reason (≥5 chars)"><Input data-testid="cs-reason" value={form.reason || ""} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Field>
        <Btn data-testid="cs-submit" onClick={createSite} className="w-full">Create</Btn>
      </Modal>
      <Modal open={modal === "event"} onClose={() => setModal(null)} title="New safety event" testid="event-modal">
        <Field label="Type"><Select data-testid="ev-type" value={form.type || "SAE"} onChange={(e) => setForm({ ...form, type: e.target.value })}><option>SAE</option><option>SUSAR</option></Select></Field>
        <label className="flex items-center gap-2 mb-3 text-sm"><input data-testid="ev-fatal" type="checkbox" checked={!!form.fatal} onChange={(e) => setForm({ ...form, fatal: e.target.checked })} /> Fatal / life-threatening</label>
        <Field label="Onset date"><Input data-testid="ev-onset" type="date" value={form.onsetAt || ""} onChange={(e) => setForm({ ...form, onsetAt: e.target.value })} /></Field>
        <Field label="Reason (≥5 chars)"><Input data-testid="ev-reason" value={form.reason || ""} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Field>
        <Btn data-testid="ev-submit" onClick={createEvent} className="w-full">Log event</Btn>
      </Modal>
      {node}
    </div>
  );
}
