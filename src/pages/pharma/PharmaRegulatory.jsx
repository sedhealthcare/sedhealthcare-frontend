import { useState } from "react";
import { pharmaUpload, errMsg } from "../../api/pharma";
import { useFetch, Loading, ErrorState, EmptyState, Card, Badge, Btn, Field, Input, Select, PageTitle, useToast } from "../../components/pharma/ui";

export default function PharmaRegulatory() {
  const { data, loading, error, reload } = useFetch("/regulatory/docs");
  const { show, node } = useToast();
  const [form, setForm] = useState({ docType: "CoPP", riskLevel: "low" });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!file) return show("Choose a PDF file", "err");
    setBusy(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
    fd.append("reason", form.reason || "Regulatory document submitted");
    fd.append("file", file);
    try { const r = await pharmaUpload("/regulatory/docs", fd); show(`Accepted${r.data.route ? " → " + r.data.route : ""}`); reload(); }
    catch (e) { show(errMsg(e), "err"); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageTitle title="Regulatory" sub="Rejects expired / name-mismatch / bad-MD5 / locked / non-searchable / >100MB PDFs" />
      <Card className="mb-4" data-testid="reg-upload">
        <h3 className="font-semibold mb-3">Submit document</h3>
        <div className="grid sm:grid-cols-2 gap-x-4">
          <Field label="Document type"><Select data-testid="reg-doctype" value={form.docType} onChange={(e) => setForm({ ...form, docType: e.target.value })}><option>CoPP</option><option>TestLicence</option><option>Other</option></Select></Field>
          {form.docType === "TestLicence" && <Field label="Risk level"><Select data-testid="reg-risk" value={form.riskLevel} onChange={(e) => setForm({ ...form, riskLevel: e.target.value })}><option value="low">low</option><option value="high">high</option></Select></Field>}
          <Field label="Expiry date (optional)"><Input data-testid="reg-expiry" type="date" value={form.expiryDate || ""} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} /></Field>
          <Field label="Declared MD5 (optional)"><Input data-testid="reg-md5" value={form.md5 || ""} onChange={(e) => setForm({ ...form, md5: e.target.value })} /></Field>
          <Field label="Name on document (optional)"><Input data-testid="reg-nameondoc" value={form.nameOnDoc || ""} onChange={(e) => setForm({ ...form, nameOnDoc: e.target.value })} /></Field>
          <Field label="Expected name (optional)"><Input data-testid="reg-expectedname" value={form.expectedName || ""} onChange={(e) => setForm({ ...form, expectedName: e.target.value })} /></Field>
        </div>
        <Field label="PDF file"><input data-testid="reg-file" type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files[0])} className="text-sm text-slate-300" /></Field>
        <Btn data-testid="reg-submit" onClick={submit} disabled={busy}>{busy ? "Uploading…" : "Submit"}</Btn>
      </Card>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && (data.length === 0 ? <EmptyState title="No documents submitted" /> : (
        <div className="space-y-2" data-testid="reg-list">
          {data.map((d) => (
            <Card key={d._id} data-testid={`reg-${d._id}`} className="flex items-center justify-between">
              <div>
                <p className="font-medium">{d.docType} <span className="text-slate-400 font-normal">· {d.fileName}</span></p>
                <p className="text-xs text-slate-500">{d.pageCount} pages · {(d.sizeBytes / 1024).toFixed(1)} KB {d.route && `· ${d.route}`}</p>
              </div>
              <Badge value={d.status} testid={`reg-status-${d._id}`} />
            </Card>
          ))}
        </div>
      ))}
      {node}
    </div>
  );
}
