import { useFetch, Loading, ErrorState, EmptyState, Card, PageTitle } from "../../components/pharma/ui";

export default function PharmaAudit() {
  const { data, loading, error, reload } = useFetch("/audit");
  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div>
      <PageTitle title="Audit Trail" sub="Append-only · server timestamps · immutable (no edit/delete, even for Admin)" />
      {data.length === 0 ? <EmptyState title="No audit entries" /> : (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="audit-table">
            <thead><tr className="text-left text-slate-400"><th className="py-1 pr-3">Time (server)</th><th className="pr-3">User</th><th className="pr-3">Entity</th><th className="pr-3">Action</th><th className="pr-3">Old → New</th><th>Reason</th></tr></thead>
            <tbody>
              {data.map((a) => (
                <tr key={a._id} data-testid={`audit-${a._id}`} className="border-t border-white/5 align-top">
                  <td className="py-1.5 pr-3 text-slate-500 whitespace-nowrap">{new Date(a.serverTime).toLocaleString()}</td>
                  <td className="pr-3">{a.userName} <span className="text-slate-500">({a.role})</span></td>
                  <td className="pr-3">{a.entity} <span className="text-slate-500">{a.entityId}</span>{a.field && <span className="text-slate-500">.{a.field}</span>}</td>
                  <td className="pr-3">{a.action}</td>
                  <td className="pr-3 text-slate-400 max-w-[220px] truncate">{fmt(a.oldValue)} → {fmt(a.newValue)}</td>
                  <td className="text-slate-300">{a.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

const fmt = (v) => v == null ? "—" : (typeof v === "object" ? JSON.stringify(v) : String(v));
