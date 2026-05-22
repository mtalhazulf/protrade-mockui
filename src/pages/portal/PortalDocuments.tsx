import { Card, SectionTitle } from "../../components/ui";
import { Icon } from "../../components/icons";
import { dateLong } from "../../lib/format";

const STATIC_DOCS = [
  { name: "Master Services Agreement.pdf", kind: "Agreement", date: new Date(Date.now() - 60 * 86400000).toISOString() },
  { name: "Certificate of Insurance — 2025.pdf", kind: "Insurance", date: new Date(Date.now() - 14 * 86400000).toISOString() },
  { name: "Indemnity Addendum.pdf", kind: "Agreement", date: new Date(Date.now() - 58 * 86400000).toISOString() },
  { name: "Site safety acknowledgement.pdf", kind: "Other", date: new Date(Date.now() - 30 * 86400000).toISOString() },
];

export default function PortalDocuments() {
  return (
    <div className="space-y-4">
      <SectionTitle title="Documents" subtitle="Agreements, insurance, incident logs — always one click away." />
      <Card padded={false}>
        <table className="w-full">
          <thead className="border-b border-ink-100">
            <tr>
              <th className="table-th">Name</th>
              <th className="table-th">Type</th>
              <th className="table-th">Uploaded</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {STATIC_DOCS.map((d) => (
              <tr key={d.name} className="border-b border-ink-50 last:border-0">
                <td className="table-td">
                  <div className="flex items-center gap-2">
                    <Icon.Doc className="text-ink-400" width={16} height={16} />
                    <span className="font-medium">{d.name}</span>
                  </div>
                </td>
                <td className="table-td"><span className="chip-gray">{d.kind}</span></td>
                <td className="table-td text-ink-500">{dateLong(d.date)}</td>
                <td className="table-td text-right">
                  <button className="text-brand-600 hover:underline text-xs" onClick={() => alert("(demo) download")}>Download</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card>
        <div className="font-semibold">Incident & injury logs</div>
        <div className="text-sm text-ink-500 mt-1">
          No incidents reported on your current jobs.
        </div>
      </Card>
    </div>
  );
}
