import { useState } from "react";
import { pharmaUpload, errMsg } from "../../api/pharma";
import { useFetch, Loading, ErrorState, EmptyState, Card, Badge, Btn, Field, Input, PageTitle, useToast } from "../../components/pharma/ui";

export default function PharmaImport() {
  const { data, loading, error, reload } = useFetch("/imports");
  const { show, node } = useToast();
  const [file, setFile] = useState(null);
  const [instrument, setInstrument] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!file) return show("Choose a CSV/XML file", "err");
    setBusy(true);
    const fd = new FormData();
    fd.append("instrument", instrument || "instrument");
    fd.append("reason", "Instrument data import");
    fd.append("file", file);
    try {
      const r = await pharmaUpload("/imports", fd);
      show(r.data.accepted ? "Accepted" : "Quarantined — checksum mismatch", r.data.accepted ? "ok" : "err");
      reload();
    } catch (e) { show(errMsg(e), "err"); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageTitle title="Data Import" sub="Instrument CSV/XML with a valid checksum is accepted; tampered files are quarantined" />
      <Card className="mb-4" data-testid="import-upload">
        <Field label="Instrument"><Input data-testid="imp-instrument" value={instrument} onChange={(e) => setInstrument(e.target.value)} placeholder="HPLC-01" /></Field>
        <Field label="File (.csv / .xml with embedded #CHECKSUM)"><input data-testid="imp-file" type="file" accept=".csv,.xml,text/csv,application/xml" onChange={(e) => setFile(e.target.files[0])} className="text-sm text-slate-300" /></Field>
        <Btn data-testid="imp-submit" onClick={submit} disabled={busy}>{busy ? "Uploading…" : "Import"}</Btn>
      </Card>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && (data.length === 0 ? <EmptyState title="No imports yet" /> : (
        <div className="space-y-2" data-testid="import-list">
          {data.map((f) => (
            <Card key={f._id} data-testid={`import-${f._id}`} className="flex items-center justify-between">
              <div>
                <p className="font-medium">{f.fileName} <span className="text-slate-400 font-normal">· {f.kind.toUpperCase()}</span></p>
                <p className="text-xs text-slate-500">{f.instrument} · {f.rows} rows · {f.note}</p>
              </div>
              <Badge value={f.status} testid={`import-status-${f._id}`} />
            </Card>
          ))}
        </div>
      ))}
      {node}
    </div>
  );
}
