import { Link } from "react-router-dom";
import { Icon } from "../../components/icons";
import { Card, SectionTitle, Stat, StatusPill } from "../../components/ui";
import { useAppState, useStore } from "../../lib/store";
import { dateShort, money } from "../../lib/format";

export default function PortalDashboard() {
  const s = useAppState();
  const { setState } = useStore();
  const cid = s.currentClientId ?? s.clients[0]?.id;
  const client = s.clients.find((c) => c.id === cid)!;
  const myJobs = s.jobs.filter((j) => j.clientId === cid);
  const activeJobs = myJobs.filter((j) => ["in-progress", "filled", "dispatching", "open"].includes(j.status));
  const workers = myJobs.flatMap((j) => s.assignments.filter((a) => a.jobId === j.id && a.state === "accepted"));
  const openInv = s.invoices.filter((i) => i.clientId === cid && i.status !== "paid");
  const totalOutstanding = openInv.reduce((sum, i) => sum + i.amount, 0);

  function switchClient(id: string) {
    setState((st) => ({ ...st, currentClientId: id }));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-sm text-ink-500">Logged in as</div>
          <h1 className="text-2xl font-semibold">{client.companyName}</h1>
          <div className="text-sm text-ink-500 mt-1">
            {client.contactName} · {client.email}
          </div>
        </div>
        <select
          className="input w-auto text-sm"
          value={cid}
          onChange={(e) => switchClient(e.target.value)}
          title="Switch demo client"
        >
          {s.clients.map((c) => (
            <option key={c.id} value={c.id}>{c.companyName}</option>
          ))}
        </select>
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        <Stat label="Active jobs" value={activeJobs.length} hint={`${myJobs.length} total`} />
        <Stat label="On site" value={workers.length} hint="Across your jobs" />
        <Stat label="Outstanding" value={money(totalOutstanding)} tone={openInv.length ? "warn" : "good"} hint={`${openInv.length} invoice${openInv.length === 1 ? "" : "s"}`} />
        <Stat label="Avg quote" value={money(myJobs.reduce((s, j) => s + j.billRate, 0) / Math.max(1, myJobs.length))} hint="Bill rate average" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <SectionTitle title="Your active jobs" right={<Link to="/portal/jobs/new" className="btn-primary text-xs"><Icon.Plus width={14} height={14} /> Submit a job</Link>} />
          <div className="divide-y divide-ink-100">
            {activeJobs.length === 0 && <div className="text-sm text-ink-500 py-4">No active jobs yet.</div>}
            {activeJobs.map((j) => {
              const onsite = s.assignments.filter((a) => a.jobId === j.id && a.state === "accepted").length;
              return (
                <Link to={`/portal/jobs/${j.id}`} key={j.id} className="flex items-center justify-between py-3 hover:bg-ink-50 -mx-2 px-2 rounded">
                  <div className="flex-1">
                    <div className="font-medium">{j.title}</div>
                    <div className="text-xs text-ink-500 mt-0.5">
                      {j.city}, {j.state} · {j.experienceLevel} {j.trade} · starts {dateShort(j.startDate)}
                    </div>
                  </div>
                  <div className="text-right mr-3">
                    <div className="text-sm font-medium">{onsite}/{j.headcount} on site</div>
                    <div className="text-xs text-ink-500">{money(j.billRate)} bill</div>
                  </div>
                  <StatusPill status={j.status} />
                  <Icon.ChevronRight className="text-ink-300 ml-2" />
                </Link>
              );
            })}
          </div>
        </Card>

        <Card>
          <SectionTitle title="Need someone fast?" />
          <p className="text-sm text-ink-500">
            Get an instant bill rate quote based on trade, state, and experience — submit and we'll dispatch within the hour.
          </p>
          <Link to="/portal/jobs/new" className="btn-primary mt-4 w-full">
            <Icon.Bolt width={16} height={16} /> Submit a job
          </Link>
          <div className="mt-4 border-t border-ink-100 pt-4">
            <div className="text-sm font-medium">Your account manager</div>
            <div className="text-sm text-ink-500 mt-1">Matthew — ops@protrade.io</div>
            <Link to="/portal/messages" className="btn-secondary mt-3 w-full text-xs">
              <Icon.Chat width={14} height={14} /> Message
            </Link>
          </div>
        </Card>
      </div>

      <Card>
        <SectionTitle title="Recent invoices" right={<Link to="/portal/invoices" className="text-xs text-brand-600 hover:underline">View all →</Link>} />
        <table className="w-full">
          <thead>
            <tr className="border-b border-ink-100">
              <th className="table-th">Invoice</th>
              <th className="table-th">Job</th>
              <th className="table-th">Week ending</th>
              <th className="table-th">Hours</th>
              <th className="table-th text-right">Amount</th>
              <th className="table-th">Status</th>
            </tr>
          </thead>
          <tbody>
            {s.invoices.filter((i) => i.clientId === cid).slice(0, 5).map((inv) => {
              const job = s.jobs.find((j) => j.id === inv.jobId)!;
              return (
                <tr key={inv.id} className="border-b border-ink-50 last:border-0">
                  <td className="table-td font-medium">{inv.number}</td>
                  <td className="table-td">{job?.title}</td>
                  <td className="table-td text-ink-500">{inv.weekEnding}</td>
                  <td className="table-td">{inv.hours.toFixed(1)}</td>
                  <td className="table-td text-right font-medium">{money(inv.amount)}</td>
                  <td className="table-td"><StatusPill status={inv.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
