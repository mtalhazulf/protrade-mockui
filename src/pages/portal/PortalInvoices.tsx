import { useState } from "react";
import { Icon } from "../../components/icons";
import { Card, Modal, SectionTitle, StatusPill } from "../../components/ui";
import { useAppState, useStore, uid } from "../../lib/store";
import { dateLong, money } from "../../lib/format";

export default function PortalInvoices() {
  const s = useAppState();
  const { setState } = useStore();
  const cid = s.currentClientId ?? s.clients[0]?.id;
  const myInv = s.invoices.filter((i) => i.clientId === cid).sort((a, b) => b.weekEnding.localeCompare(a.weekEnding));
  const [payingId, setPayingId] = useState<string | null>(null);
  const [method, setMethod] = useState<"ACH" | "Wire" | "Check" | "Card">("ACH");

  const total = myInv.reduce((s, i) => s + i.amount, 0);
  const outstanding = myInv.filter((i) => i.status !== "paid").reduce((s, i) => s + i.amount, 0);

  function pay() {
    if (!payingId) return;
    setState((st) => ({
      ...st,
      invoices: st.invoices.map((i) =>
        i.id === payingId ? { ...i, status: "paid", paidAt: new Date().toISOString() } : i
      ),
      notifications: [
        {
          id: uid("n"),
          forRole: "admin",
          title: "Invoice paid",
          body: `Client paid invoice via ${method}.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...st.notifications,
      ],
    }));
    setPayingId(null);
  }

  function dispute(id: string) {
    if (!confirm("Open a dispute on this invoice? An account manager will reach out.")) return;
    setState((st) => ({
      ...st,
      invoices: st.invoices.map((i) => (i.id === id ? { ...i, status: "disputed" } : i)),
      notifications: [
        {
          id: uid("n"),
          forRole: "admin",
          title: "Invoice disputed",
          body: `Client disputed invoice ${id}.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...st.notifications,
      ],
    }));
  }

  return (
    <div className="space-y-4">
      <SectionTitle title="Invoices" subtitle="Pay invoices by ACH, wire, check, or card." />

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <div className="text-xs uppercase text-ink-500">Outstanding</div>
          <div className="text-2xl font-semibold mt-1 text-amber-700">{money(outstanding)}</div>
        </Card>
        <Card>
          <div className="text-xs uppercase text-ink-500">YTD billed</div>
          <div className="text-2xl font-semibold mt-1">{money(total)}</div>
        </Card>
        <Card>
          <div className="text-xs uppercase text-ink-500">Saved payment</div>
          <div className="text-sm mt-1">No card on file</div>
          <button className="btn-secondary text-xs mt-2"><Icon.Plus width={14} height={14} /> Add card</button>
        </Card>
      </div>

      <Card padded={false}>
        <table className="w-full">
          <thead className="border-b border-ink-100">
            <tr>
              <th className="table-th">Number</th>
              <th className="table-th">Job</th>
              <th className="table-th">Week ending</th>
              <th className="table-th">Hours</th>
              <th className="table-th text-right">Amount</th>
              <th className="table-th">Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {myInv.map((inv) => {
              const job = s.jobs.find((j) => j.id === inv.jobId);
              return (
                <tr key={inv.id} className="border-b border-ink-50 last:border-0">
                  <td className="table-td font-medium">{inv.number}</td>
                  <td className="table-td">{job?.title}</td>
                  <td className="table-td text-ink-500">{dateLong(inv.weekEnding)}</td>
                  <td className="table-td">{inv.hours.toFixed(1)}</td>
                  <td className="table-td text-right font-medium">{money(inv.amount)}</td>
                  <td className="table-td"><StatusPill status={inv.status} /></td>
                  <td className="table-td text-right">
                    {inv.status !== "paid" && inv.status !== "disputed" && (
                      <div className="flex justify-end gap-2">
                        <button onClick={() => dispute(inv.id)} className="text-red-600 hover:underline text-xs">Dispute</button>
                        <button onClick={() => setPayingId(inv.id)} className="btn-primary text-xs py-1 px-2">Pay</button>
                      </div>
                    )}
                    {inv.status === "paid" && <span className="text-xs text-emerald-700">Paid</span>}
                  </td>
                </tr>
              );
            })}
            {myInv.length === 0 && (
              <tr><td colSpan={7} className="table-td text-center text-ink-500 py-6">No invoices yet.</td></tr>
            )}
          </tbody>
        </table>
      </Card>

      <Modal
        open={payingId != null}
        onClose={() => setPayingId(null)}
        title="Pay invoice"
        footer={
          <div className="flex justify-end gap-2">
            <button className="btn-ghost" onClick={() => setPayingId(null)}>Cancel</button>
            <button className="btn-primary" onClick={pay}>Confirm payment</button>
          </div>
        }
      >
        <div className="space-y-3">
          <div className="text-sm">Choose a payment method.</div>
          <div className="grid grid-cols-2 gap-2">
            {(["ACH", "Wire", "Check", "Card"] as const).map((m) => (
              <button key={m} onClick={() => setMethod(m)} className={`border rounded-lg px-3 py-2.5 text-sm ${method === m ? "border-brand-500 bg-brand-50" : "border-ink-200"}`}>
                {m === "Card" ? "Credit/Debit (new)" : m}
              </button>
            ))}
          </div>
          {method === "Card" && (
            <div className="text-xs text-amber-700">Card payments coming soon. We'll save it on file for one-tap pay.</div>
          )}
        </div>
      </Modal>
    </div>
  );
}
