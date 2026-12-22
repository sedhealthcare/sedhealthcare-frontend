import { useState } from "react";
import pharmaApi, { errMsg } from "../../api/pharma";
import { useFetch, Loading, ErrorState, EmptyState, Card, Badge, Btn, Modal, Field, Input, Select, PageTitle, useToast } from "../../components/pharma/ui";

const ROLES = ["Analyst", "QA", "Production", "Regulatory", "Admin"];

export default function PharmaUsers() {
  const { data, loading, error, reload } = useFetch("/admin/users");
  const { show, node } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ role: "Analyst" });

  const create = async () => {
    try { await pharmaApi.post("/admin/users", { ...form, reason: form.reason || "User provisioning" }); show("User created"); setOpen(false); setForm({ role: "Analyst" }); reload(); }
    catch (e) { show(errMsg(e), "err"); }
  };
  const unlock = async (u) => {
    try { await pharmaApi.post(`/admin/users/${u.id}/unlock`, { reason: "Admin unlock after verification" }); show("Unlocked"); reload(); }
    catch (e) { show(errMsg(e), "err"); }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div>
      <PageTitle title="Users (Admin)" sub="Pharma users · 5 failed logins locks the account"
        actions={<Btn data-testid="new-user-btn" onClick={() => setOpen(true)}>+ New user</Btn>} />
      {data.length === 0 ? <EmptyState title="No users" /> : (
        <div className="space-y-2" data-testid="user-list">
          {data.map((u) => (
            <Card key={u.id} data-testid={`user-${u.username}`} className="flex items-center justify-between">
              <div>
                <p className="font-medium">{u.name} <span className="text-slate-400 font-normal">· @{u.username}</span></p>
                <p className="text-xs text-slate-500">{u.role} · {u.email}</p>
              </div>
              <div className="flex items-center gap-2">
                {u.locked ? <Badge value="Quarantine" testid={`locked-${u.username}`} /> : <Badge value="Pass" />}
                {u.locked && <Btn variant="ghost" data-testid={`unlock-${u.username}`} onClick={() => unlock(u)}>Unlock</Btn>}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New pharma user" testid="user-modal">
        <Field label="Username"><Input data-testid="u-username" value={form.username || ""} onChange={(e) => setForm({ ...form, username: e.target.value })} /></Field>
        <Field label="Name"><Input data-testid="u-name" value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Role"><Select data-testid="u-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>{ROLES.map((r) => <option key={r}>{r}</option>)}</Select></Field>
        <Field label="Password"><Input data-testid="u-password" type="password" value={form.password || ""} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
        <Field label="Reason (≥5 chars)"><Input data-testid="u-reason" value={form.reason || ""} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Field>
        <Btn data-testid="u-submit" onClick={create} className="w-full">Create</Btn>
      </Modal>
      {node}
    </div>
  );
}
