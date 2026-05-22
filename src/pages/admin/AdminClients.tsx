import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Avatar, Card, Modal, SectionTitle, StatusPill } from "../../components/ui";
import { Icon } from "../../components/icons";
import { useAppState, useStore, uid } from "../../lib/store";
import type { State } from "../../lib/types";
import { dateLong, money } from "../../lib/format";

const STATES: State[] = ["MA", "NH", "ME", "CT", "RI", "VT"];

export function AdminClientsList() {
  const s = useAppState();
  const [adding, setAdding] = useState(false);
  return (
    <div className="space-y-4">
      <SectionTitle title="Clients" subtitle={`${s.clients.length} clients`} right={
        <button className="btn-primary text-sm" onClick={() => setAdding(true)}>
          <Icon.Plus width={14} height={14} /> Onboard client
        </button>
      } />
      <Card padded={false}>
        <table className="w-full">
          <thead className="border-b border-ink-100">
            <tr>
              <th className="table-th">Company</th>
              <th className="table-th">Contact</th>
              <th className="table-th">State</th>
              <th className="table-th">Type</th>
              <th className="table-th">Active jobs</th>
              <th className="table-th">Open AR</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {s.clients.map((c) => {
              const myJobs = s.jobs.filter((j) => j.clientId === c.id);
              const active = myJobs.filter((j) => ["in-progress", "filled", "open", "dispatching"].includes(j.status)).length;
              const ar = s.invoices.filter((i) => i.clientId === c.id && i.status !== "paid").reduce((s, i) => s + i.amount, 0);
              return (
                <tr key={c.id} className="border-b border-ink-50 hover:bg-ink-50">
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <Avatar name={c.companyName} size={28} />
                      <span className="font-medium">{c.companyName}</span>
                    </div>
                  </td>
                  <td className="table-td text-sm">{c.contactName}<div className="text-xs text-ink-500">{c.email}</div></td>
                  <td className="table-td">{c.state}</td>
                  <td className="table-td"><span className="chip-gray">{c.type}</span></td>
                  <td className="table-td">{active}</td>
                  <td className="table-td">{money(ar)}</td>
                  <td className="table-td text-right">
                    <Link to={`/admin/clients/${c.id}`} className="text-brand-600 hover:underline text-xs">Open →</Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      <AddClientModal open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}

function AddClientModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { setState } = useStore();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [state, setStateField] = useState<State>("MA");

  function add() {
    setState((st) => ({
      ...st,
      clients: [
        {
          id: uid("c"),
          companyName: name || "New Client",
          contactName: contact,
          email, phone,
          city: "",
          state,
          type: "Subcontractor",
          paymentMethods: ["ACH", "Wire"],
          onboardedAt: new Date().toISOString(),
          documentsSigned: false,
          insuranceOnFile: false,
        },
        ...st.clients,
      ],
      notifications: [
        {
          id: uid("n"),
          forRole: "admin",
          title: "Sales onboarded a client",
          body: `${name} added to portal — welcome email sent.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...st.notifications,
      ],
    }));
    onClose();
    setName(""); setContact(""); setEmail(""); setPhone("");
  }
  return (
    <Modal open={open} onClose={onClose} title="Onboard new client" footer={
      <div className="flex justify-end gap-2">
        <button className="btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn-primary" onClick={add}>Onboard & send link</button>
      </div>
    }>
      <div className="space-y-3">
        <div><div className="label">Company name</div><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><div className="label">Contact name</div><input className="input" value={contact} onChange={(e) => setContact(e.target.value)} /></div>
          <div><div className="label">State</div>
            <select className="input" value={state} onChange={(e) => setStateField(e.target.value as State)}>
              {STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div><div className="label">Email</div><input className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><div className="label">Phone</div><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        </div>
        <Card className="bg-amber-50 border-amber-200">
          <div className="text-xs text-amber-800">After saving, a sales link is generated taking the client straight to onboarding (company info + sign docs).</div>
        </Card>
      </div>
    </Modal>
  );
}

export function AdminClientDetail() {
  const { id } = useParams();
  const s = useAppState();
  const c = s.clients.find((c) => c.id === id);
  if (!c) return <div>Not found</div>;
  const myJobs = s.jobs.filter((j) => j.clientId === c.id);
  const myInv = s.invoices.filter((i) => i.clientId === c.id);

  return (
    <div className="space-y-4">
      <Link to="/admin/clients" className="text-sm text-ink-500 hover:text-ink-800 inline-flex items-center gap-1">
        <Icon.ChevronLeft width={14} height={14} /> Clients
      </Link>
      <Card>
        <div className="flex items-start gap-4">
          <Avatar name={c.companyName} size={56} />
          <div className="flex-1">
            <h2 className="text-xl font-semibold">{c.companyName}</h2>
            <div className="text-sm text-ink-500">{c.contactName} · {c.email} · {c.phone}</div>
            <div className="text-xs text-ink-500 mt-1">Onboarded {dateLong(c.onboardedAt)} · {c.state}</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-ink-400">Type</div>
            <div className="font-medium">{c.type}</div>
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle title="Jobs" />
        <table className="w-full">
          <thead>
            <tr className="border-b border-ink-100">
              <th className="table-th">Title</th>
              <th className="table-th">Trade</th>
              <th className="table-th">Headcount</th>
              <th className="table-th">Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {myJobs.map((j) => (
              <tr key={j.id} className="border-b border-ink-50 last:border-0">
                <td className="table-td font-medium">{j.title}</td>
                <td className="table-td">{j.trade}</td>
                <td className="table-td">{j.headcount}</td>
                <td className="table-td"><StatusPill status={j.status} /></td>
                <td className="table-td text-right">
                  <Link to={`/admin/jobs/${j.id}`} className="text-xs text-brand-600 hover:underline">Open →</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card>
        <SectionTitle title="Invoices" />
        <table className="w-full">
          <thead>
            <tr className="border-b border-ink-100">
              <th className="table-th">Number</th>
              <th className="table-th">Week ending</th>
              <th className="table-th text-right">Amount</th>
              <th className="table-th">Status</th>
            </tr>
          </thead>
          <tbody>
            {myInv.map((inv) => (
              <tr key={inv.id} className="border-b border-ink-50 last:border-0">
                <td className="table-td font-medium">{inv.number}</td>
                <td className="table-td">{inv.weekEnding}</td>
                <td className="table-td text-right">{money(inv.amount)}</td>
                <td className="table-td"><StatusPill status={inv.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
