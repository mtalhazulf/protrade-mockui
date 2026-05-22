import { Link, useNavigate } from "react-router-dom";
import { Icon } from "../../components/icons";
import { useAppState, useStore } from "../../lib/store";
import { Card, ProgressBar, ScoreDot } from "../../components/ui";
import { money } from "../../lib/format";

export default function WorkerHome() {
  const s = useAppState();
  const { setState } = useStore();
  const nav = useNavigate();
  const me = s.workers.find((w) => w.id === s.currentWorkerId) ?? s.workers[10];

  const invites = s.assignments.filter((a) => a.workerId === me.id && a.state === "invited");
  const myAssignments = s.assignments.filter((a) => a.workerId === me.id && a.state === "accepted");
  const myActiveJob = myAssignments.length
    ? s.jobs.find((j) => j.id === myAssignments[0].jobId)
    : null;
  const myThisWeekHours = s.timeEntries
    .filter((t) => t.workerId === me.id && (t.status === "submitted" || t.status === "foreman-approved"))
    .reduce((sum, t) => sum + t.hours, 0);
  const lastWeekPay = s.timeEntries
    .filter((t) => t.workerId === me.id && t.status === "paid")
    .reduce((sum, t) => sum + t.hours * me.payRate + (t.perDiem ?? 0), 0);

  const onboardingDone = me.status !== "applicant" && me.status !== "screening" && me.status !== "i9-pending";

  function switchWorker(id: string) {
    setState((st) => ({ ...st, currentWorkerId: id }));
  }

  return (
    <div className="p-4 space-y-4">
      {/* greeting */}
      <div>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-ink-500">Welcome back</div>
            <div className="text-xl font-semibold">{me.firstName} {me.lastName}</div>
          </div>
          <select
            className="input text-xs w-auto"
            value={me.id}
            onChange={(e) => switchWorker(e.target.value)}
            title="Switch demo worker"
          >
            {s.workers.slice(0, 12).map((w) => (
              <option key={w.id} value={w.id}>
                {w.firstName} {w.lastName} · {w.status}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <span className="chip-blue">{me.trade}</span>
          <span className="chip-gray">{me.experienceLevel}</span>
          <span className="chip-green">${me.payRate.toFixed(2)}/hr</span>
        </div>
      </div>

      {!onboardingDone && (
        <Card className="border-brand-200 bg-gradient-to-br from-brand-50 to-white">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-full bg-brand-600 text-white flex items-center justify-center">
              <Icon.Spark />
            </div>
            <div className="flex-1">
              <div className="font-semibold">Finish your application</div>
              <div className="text-xs text-ink-500 mt-0.5">
                Get verified so you can start receiving job invites.
              </div>
              <ProgressBar
                value={
                  [me.handbookAck, me.safetyVideoDone, me.bankLinked, me.i9Status === "approved"].filter(Boolean).length
                }
                max={4}
              />
              <div className="mt-3 flex gap-2">
                <Link to="/worker/onboarding" className="btn-primary text-xs">
                  Continue onboarding <Icon.ChevronRight width={14} height={14} />
                </Link>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* New invite */}
      {invites.length > 0 && (
        <Card className="border-amber-200">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
              <span className="font-semibold text-sm">New job invite</span>
            </div>
            <span className="chip-amber">Tap to respond</span>
          </div>
          {invites.slice(0, 1).map((inv) => {
            const job = s.jobs.find((j) => j.id === inv.jobId)!;
            return (
              <div key={inv.id}>
                <div className="font-medium">{job.title}</div>
                <div className="text-xs text-ink-500 mt-0.5">
                  {job.city}, {job.state} · {job.estDurationDays}d · ${job.billRate.toFixed(2)} bill rate
                </div>
                <div className="mt-3">
                  <button
                    className="btn-primary w-full"
                    onClick={() => nav("/worker/invites")}
                  >
                    View invite
                  </button>
                </div>
              </div>
            );
          })}
        </Card>
      )}

      {/* Active job */}
      {myActiveJob && (
        <Card>
          <div className="text-xs uppercase tracking-wide text-ink-500">On site now</div>
          <div className="font-semibold mt-1">{myActiveJob.title}</div>
          <div className="text-xs text-ink-500">
            {myActiveJob.address}, {myActiveJob.city}, {myActiveJob.state}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="bg-ink-50 rounded-lg px-3 py-2">
              <div className="text-[10px] uppercase text-ink-400">This wk</div>
              <div className="font-semibold">{myThisWeekHours}h</div>
            </div>
            <div className="bg-ink-50 rounded-lg px-3 py-2">
              <div className="text-[10px] uppercase text-ink-400">Foreman</div>
              <div className="font-medium text-xs truncate">{myActiveJob.supervisorName}</div>
            </div>
            <div className="bg-ink-50 rounded-lg px-3 py-2">
              <div className="text-[10px] uppercase text-ink-400">Start</div>
              <div className="font-medium text-xs">{myActiveJob.startTime}</div>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <Link to="/worker/time" className="btn-primary flex-1">Clock in/out</Link>
            <Link to="/worker/messages" className="btn-secondary">
              <Icon.Chat width={14} height={14} /> Rep
            </Link>
          </div>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        <StatCard label="Rating" value={me.rating.toFixed(1)} icon={<Icon.Star width={14} height={14} />} />
        <StatCard label="On-time" value={`${me.showUpRate}%`} icon={<Icon.Check width={14} height={14} />} />
        <StatCard label="Last week" value={money(lastWeekPay)} icon={<Icon.Dollar width={14} height={14} />} />
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold">Refer a tradesperson</div>
            <div className="text-xs text-ink-500 mt-0.5">
              Earn <span className="text-emerald-700 font-semibold">+$1/hr</span> for every hour they work.
            </div>
          </div>
          <ScoreDot score={9} />
        </div>
        <div className="mt-3 flex items-center gap-2 bg-ink-50 rounded-lg px-3 py-2">
          <code className="text-xs font-mono flex-1">protrade.app/r/{me.referralCode}</code>
          <button className="btn-secondary text-xs"
            onClick={() => {
              try {
                navigator.clipboard?.writeText(`https://protrade.app/r/${me.referralCode}`);
                alert("Link copied");
              } catch {}
            }}
          >
            Copy
          </button>
        </div>
      </Card>

      <Card>
        <div className="font-semibold mb-2">Quick actions</div>
        <div className="grid grid-cols-2 gap-2">
          <QuickAction label="Request day off" to="/worker/profile" icon="Calendar" />
          <QuickAction label="Set availability" to="/worker/profile" icon="Clock" />
          <QuickAction label="Pay history" to="/worker/profile" icon="Dollar" />
          <QuickAction label="Handbook" to="/worker/profile" icon="Doc" />
        </div>
      </Card>

      <div className="text-center text-[11px] text-ink-400 py-3">
        ProTrade · always a real person, 24/7
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: any }) {
  return (
    <div className="card p-3">
      <div className="flex items-center gap-1 text-[10px] uppercase text-ink-400">
        {icon} {label}
      </div>
      <div className="font-semibold mt-0.5">{value}</div>
    </div>
  );
}

function QuickAction({ label, to, icon }: { label: string; to: string; icon: keyof typeof Icon }) {
  const I = Icon[icon];
  return (
    <Link to={to} className="flex items-center gap-2 bg-ink-50 hover:bg-ink-100 rounded-lg px-3 py-2.5 text-sm">
      <I width={16} height={16} className="text-brand-600" />
      <span>{label}</span>
    </Link>
  );
}

