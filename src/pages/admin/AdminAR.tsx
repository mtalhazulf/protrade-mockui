import { useState } from "react";
import { Card, SectionTitle, StatusPill } from "../../components/ui";
import { Icon } from "../../components/icons";
import { useAppState, useStore, uid } from "../../lib/store";
import { dateLong, money } from "../../lib/format";

export default function AdminAR() {
  const s = useAppState();
  const { setState } = useStore();
  const [filter, setFilter] = useState<string>("");

  let list = [...s.invoices].sort((a, b) => b.weekEnding.localeCompare(a.weekEnding));
  if (filter === "open") list = list.filter((i) => i.status !== "paid");
  if (filter === "paid") list = list.filter((i) => i.status === "paid");
  if (filter === "disputed") list = list.filter((i) => i.status === "disputed");

  const outstanding = s.invoices.filter((i) => i.status !== "paid").reduce((s, i) => s + i.amount, 0);
  const paidYtd = s.invoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.amount, 0);

  function send(id: string) {
    setState((st) => ({
      ...st,
      invoices: st.invoices.map((i) =>
        i.id === id ? { ...i, status: "factored", sentAt: new Date().toISOString() } : i
      ),
      notifications: [
        {
          id: uid("n"),
          forRole: "admin",
          title: "Invoice sent to factoring",
          body: `${id} sent to Culain Capital.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...st.notifications,
      ],
    }));
  }

  return (
    <div className="space-y-4">
      <SectionTitle title="AR & invoicing" subtitle="Track outstanding invoices, send to factoring, export if needed." />

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <div className="text-xs uppercase text-ink-500">Outstanding</div>
          <div className="text-2xl font-semibold mt-1 text-amber-700">{money(outstanding)}</div>
        </Card>
        <Card>
          <div className="text-xs uppercase text-ink-500">Paid YTD</div>
          <div className="text-2xl font-semibold mt-1 text-emerald-700">{money(paidYtd)}</div>
        </Card>
        <Card>
          <div className="text-xs uppercase text-ink-500">Factoring</div>
          <div className="text-sm mt-1">Culain Capital — net-zero day funding</div>
          <button className="btn-secondary text-xs mt-2" onClick={() => alert("(demo) Export CSV — name, amount, dates")}>
            <Icon.Doc width={14} height={14} /> Export fallback CSV
          </button>
        </Card>
      </div>

      <div className="flex items-center gap-2">
        {(["", "open", "paid", "disputed"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${filter === f ? "bg-brand-600 text-white" : "bg-white border border-ink-200"}`}>
            {f === "" ? "All" : f}
          </button>
        ))}
      </div>

      <Card padded={false}>
        <table className="w-full">
          <thead className="border-b border-ink-100">
            <tr>
              <th className="table-th">Number</th>
              <th className="table-th">Client</th>
              <th className="table-th">Job</th>
              <th className="table-th">Week ending</th>
              <th className="table-th text-right">Amount</th>
              <th className="table-th">Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((inv) => {
              const c = s.clients.find((c) => c.id === inv.clientId);
              const j = s.jobs.find((j) => j.id === inv.jobId);
              return (
                <tr key={inv.id} className="border-b border-ink-50 last:border-0">
                  <td className="table-td font-medium">{inv.number}</td>
                  <td className="table-td">{c?.companyName}</td>
                  <td className="table-td">{j?.title}</td>
                  <td className="table-td">{dateLong(inv.weekEnding)}</td>
                  <td className="table-td text-right">{money(inv.amount)}</td>
                  <td className="table-td"><StatusPill status={inv.status} /></td>
                  <td className="table-td text-right">
                    {inv.status === "draft" || inv.status === "sent" ? (
                      <button onClick={() => send(inv.id)} className="text-xs text-brand-600 hover:underline">Send to factoring</button>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
