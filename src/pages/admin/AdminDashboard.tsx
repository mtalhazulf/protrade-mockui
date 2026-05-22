import { Link } from "react-router-dom";
import { Icon } from "../../components/icons";
import { Card, SectionTitle, Stat, StatusPill } from "../../components/ui";
import { useAppState } from "../../lib/store";
import { money, relTime } from "../../lib/format";

export default function AdminDashboard() {
  const s = useAppState();
  const activePool = s.workers.filter((w) => w.status !== "removed" && w.status !== "inactive").length;
  const onSite = s.workers.filter((w) => w.status === "assigned").length;
  const i9Pending = s.workers.filter((w) => w.i9Status === "pending");
  const openJobs = s.jobs.filter((j) => j.status === "open" || j.status === "dispatching");
  const inProgress = s.jobs.filter((j) => j.status === "in-progress" || j.status === "filled");
  const arOutstanding = s.invoices.filter((i) => i.status !== "paid").reduce((s, i) => s + i.amount, 0);
  const weeklyBilled = s.payrollRuns[0]?.totalBilled ?? 0;
  const marginPct = (s.payrollRuns[0]?.margin ?? 0) / Math.max(1, s.payrollRuns[0]?.totalBilled ?? 1) * 100;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Operations</h1>
          <p className="text-sm text-ink-500 mt-0.5">Active pool, dispatch, payroll, and AR at a glance.</p>
        </div>
        <Link to="/admin/payroll" className="btn-primary text-sm">
          <Icon.Dollar width={14} height={14} /> Review payroll
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Active pool" value={activePool} hint={`${onSite} on site now`} />
        <Stat label="Open jobs" value={openJobs.length} hint={`${inProgress.length} in progress`} tone={openJobs.length ? "warn" : "good"} />
        <Stat label="This week" value={money(weeklyBilled)} hint={`${marginPct.toFixed(1)}% margin`} tone="good" />
        <Stat label="AR outstanding" value={money(arOutstanding)} hint={`${s.invoices.filter((i) => i.status !== "paid").length} invoices`} tone="warn" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <SectionTitle title="Jobs needing dispatch" right={<Link to="/admin/jobs" className="text-xs text-brand-600 hover:underline">All jobs →</Link>} />
          {openJobs.length === 0 ? (
            <div className="text-sm text-ink-500 py-4">All open jobs have invites out. ✓</div>
          ) : (
            <div className="divide-y divide-ink-100">
              {openJobs.map((j) => {
                const client = s.clients.find((c) => c.id === j.clientId);
                const eligible = s.workers.filter(
                  (w) => w.trade === j.trade && (w.status === "ready" || w.status === "assigned")
                ).length;
                return (
                  <Link to={`/admin/jobs/${j.id}`} key={j.id} className="flex items-center justify-between py-3 -mx-2 px-2 rounded hover:bg-ink-50">
                    <div className="flex-1">
                      <div className="font-medium">{j.title}</div>
                      <div className="text-xs text-ink-500 mt-0.5">{client?.companyName} · {j.city}, {j.state} · {j.experienceLevel} {j.trade}</div>
                    </div>
                    <div className="text-sm text-ink-500 mr-3">
                      {eligible} eligible · need {j.headcount}
                    </div>
                    <StatusPill status={j.status} />
                    <Icon.ChevronRight className="text-ink-300 ml-2" />
                  </Link>
                );
              })}
            </div>
          )}
        </Card>

        <Card>
          <SectionTitle title="Pending I-9 review" right={<Link to="/admin/i9" className="text-xs text-brand-600 hover:underline">Review →</Link>} />
          {i9Pending.length === 0 ? (
            <div className="text-sm text-ink-500">All clear.</div>
          ) : (
            <div className="space-y-2">
              {i9Pending.slice(0, 4).map((w) => (
                <Link to={`/admin/i9?w=${w.id}`} key={w.id} className="flex items-center gap-2 text-sm hover:bg-ink-50 -mx-2 px-2 py-1.5 rounded">
                  <Icon.Shield className="text-amber-500" width={14} height={14} />
                  <span className="flex-1">{w.firstName} {w.lastName}</span>
                  <span className="chip-amber">{w.i9Confidence}%</span>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <SectionTitle title="Recent activity" />
          <div className="space-y-2">
            {s.notifications.slice(0, 8).map((n) => (
              <div key={n.id} className="flex items-center gap-2 text-sm py-1.5 border-b border-ink-50 last:border-0">
                <span className={`h-2 w-2 rounded-full ${n.read ? "bg-ink-200" : "bg-brand-500"}`} />
                <span className="font-medium">{n.title}</span>
                <span className="text-ink-500 truncate flex-1">— {n.body}</span>
                <span className="text-xs text-ink-400">{relTime(n.createdAt)}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle title="Margin this week" />
          <div className="text-3xl font-semibold">{money(s.payrollRuns[0]?.margin ?? 0)}</div>
          <div className="text-xs text-ink-500">on {money(weeklyBilled)} billed · {marginPct.toFixed(1)}%</div>
          <div className="h-1.5 bg-ink-100 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: `${marginPct}%` }} />
          </div>
          <div className="mt-4 text-xs text-ink-500">
            Target margin: 41%. Workers comp + EOR pushed automatically on job creation.
          </div>
        </Card>
      </div>
    </div>
  );
}
