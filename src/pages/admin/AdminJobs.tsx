import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Icon } from "../../components/icons";
import { Avatar, Card, ScoreDot, SectionTitle, StatusPill } from "../../components/ui";
import { useAppState, useStore, uid } from "../../lib/store";
import { dateShort, money } from "../../lib/format";
import type { Worker, Job } from "../../lib/types";

export function AdminJobsList() {
  const s = useAppState();
  const [filter, setFilter] = useState<"all" | "open" | "active" | "completed">("all");
  let jobs = s.jobs;
  if (filter === "open") jobs = jobs.filter((j) => j.status === "open" || j.status === "dispatching");
  if (filter === "active") jobs = jobs.filter((j) => j.status === "in-progress" || j.status === "filled");
  if (filter === "completed") jobs = jobs.filter((j) => j.status === "completed" || j.status === "cancelled");

  return (
    <div className="space-y-4">
      <SectionTitle
        title="Jobs & dispatch"
        subtitle="Review picks, send invites, oversee crews."
      />
      <div className="flex items-center gap-2">
        {(["all", "open", "active", "completed"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${filter === f ? "bg-brand-600 text-white" : "bg-white border border-ink-200 text-ink-700"}`}>
            {f}
          </button>
        ))}
      </div>
      <Card padded={false}>
        <table className="w-full">
          <thead className="border-b border-ink-100">
            <tr>
              <th className="table-th">Job</th>
              <th className="table-th">Client</th>
              <th className="table-th">Trade · Level</th>
              <th className="table-th">Starts</th>
              <th className="table-th">Roster</th>
              <th className="table-th">Bill rate</th>
              <th className="table-th">Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {jobs.map((j) => {
              const client = s.clients.find((c) => c.id === j.clientId);
              const onsite = s.assignments.filter((a) => a.jobId === j.id && a.state === "accepted").length;
              return (
                <tr key={j.id} className="border-b border-ink-50 hover:bg-ink-50">
                  <td className="table-td font-medium">{j.title}</td>
                  <td className="table-td">{client?.companyName}</td>
                  <td className="table-td">{j.trade} · {j.experienceLevel}</td>
                  <td className="table-td">{dateShort(j.startDate)}</td>
                  <td className="table-td">{onsite}/{j.headcount}</td>
                  <td className="table-td">{money(j.billRate)}</td>
                  <td className="table-td"><StatusPill status={j.status} /></td>
                  <td className="table-td text-right">
                    <Link to={`/admin/jobs/${j.id}`} className="text-brand-600 hover:underline text-xs">Dispatch →</Link>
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

function scoreCandidate(w: Worker, j: Job): number {
  let score = 5;
  if (w.trade === j.trade) score += 2;
  if (w.experienceLevel === j.experienceLevel) score += 1;
  if (w.state === j.state) score += 1;
  if (j.requirements.minYears && w.yearsExperience >= j.requirements.minYears) score += 0.5;
  if (w.certifications.some((c) => c.kind === `OSHA ${j.requirements.osha ?? "10"}`)) score += 0.5;
  if (j.requirements.gasPiping && !w.certifications.some((c) => c.kind === "Gas Piping")) score -= 1;
  score += (w.rating - 3) * 0.3;
  score += (w.showUpRate - 90) / 50;
  if (w.favorite) score += 1;
  return Math.max(1, Math.min(10, Math.round(score * 10) / 10));
}

export function AdminJobDispatch() {
  const { id } = useParams();
  const s = useAppState();
  const { setState } = useStore();
  const jobFound = s.jobs.find((j) => j.id === id);
  const [confirmingId, setConfirmingId] = useState<string[]>([]);
  if (!jobFound) return <div>Not found</div>;
  const job: Job = jobFound;
  const client = s.clients.find((c) => c.id === job.clientId);

  const assignments = s.assignments.filter((a) => a.jobId === job.id);
  const assignedIds = new Set(assignments.map((a) => a.workerId));

  const candidates = s.workers
    .filter((w) =>
      ((w.status === "ready" || w.status === "assigned") &&
        w.trade === job.trade)
    )
    .map((w) => ({ ...w, score: scoreCandidate(w, job) }))
    .sort((a, b) => b.score - a.score);

  function toggleConfirm(id: string) {
    setConfirmingId((arr) => (arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]));
  }

  function sendInvites() {
    const newOnes = confirmingId.filter((id) => !assignedIds.has(id));
    if (newOnes.length === 0) return;
    setState((st) => ({
      ...st,
      assignments: [
        ...st.assignments,
        ...newOnes.map((wid) => {
          const w = st.workers.find((w) => w.id === wid)!;
          return {
            id: uid("a"),
            jobId: job.id,
            workerId: wid,
            state: "invited" as const,
            invitedAt: new Date().toISOString(),
            matchScore: scoreCandidate(w, job),
          };
        }),
      ],
      jobs: st.jobs.map((j) => (j.id === job.id && j.status === "open" ? { ...j, status: "dispatching" } : j)),
      notifications: newOnes.flatMap((wid) => {
        return [{
          id: uid("n"),
          forRole: "tradesperson" as const,
          forUserId: wid,
          title: "New job invite",
          body: `${job.title} — ${job.city}, ${job.state}`,
          createdAt: new Date().toISOString(),
          read: false,
          link: "/worker/invites",
        }];
      }),
    }));
    setConfirmingId([]);
  }

  return (
    <div className="space-y-4">
      <Link to="/admin/jobs" className="text-sm text-ink-500 hover:text-ink-800 inline-flex items-center gap-1">
        <Icon.ChevronLeft width={14} height={14} /> Jobs
      </Link>
      <Card>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold">{job.title}</h2>
              <StatusPill status={job.status} />
            </div>
            <div className="text-sm text-ink-500 mt-1">
              {client?.companyName} · {job.address}, {job.city}, {job.state}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase text-ink-400">Bill rate</div>
            <div className="text-2xl font-semibold">{money(job.billRate)}</div>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-3 mt-4 text-sm">
          <Info label="Need" value={`${job.headcount} workers`} />
          <Info label="Trade" value={`${job.experienceLevel} ${job.trade}`} />
          <Info label="Starts" value={`${job.startDate} ${job.startTime}`} />
          <Info label="Duration" value={`${job.estDurationDays} days`} />
          <Info label="OSHA" value={job.requirements.osha ?? "—"} />
          <Info label="Min years" value={job.requirements.minYears?.toString() ?? "—"} />
          <Info label="Gas piping" value={job.requirements.gasPiping ? "Yes" : "—"} />
          <Info label="BG check" value={job.requirements.backgroundCheck ? "Yes" : "—"} />
        </div>
        <div className="mt-3 p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
          <Icon.Check width={14} height={14} className="inline -mt-0.5" /> Workers comp event pushed automatically on job creation
        </div>
      </Card>

      <Card>
        <SectionTitle
          title="Active assignments"
          subtitle={`${assignments.filter((a) => a.state === "accepted").length} accepted · ${assignments.filter((a) => a.state === "invited").length} pending`}
        />
        {assignments.length === 0 ? (
          <div className="text-sm text-ink-500">No invites yet.</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-ink-100">
                <th className="table-th">Worker</th>
                <th className="table-th">State</th>
                <th className="table-th">Invited</th>
                <th className="table-th">Match</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((a) => {
                const w = s.workers.find((w) => w.id === a.workerId)!;
                return (
                  <tr key={a.id} className="border-b border-ink-50 last:border-0">
                    <td className="table-td">
                      <div className="flex items-center gap-2">
                        <Avatar name={`${w.firstName} ${w.lastName}`} size={28} />
                        <div>
                          <div className="font-medium">{w.firstName} {w.lastName}</div>
                          <div className="text-xs text-ink-500">{w.city}, {w.state} · ${w.payRate}/hr</div>
                        </div>
                      </div>
                    </td>
                    <td className="table-td"><StatusPill status={a.state} /></td>
                    <td className="table-td text-xs text-ink-500">{new Date(a.invitedAt).toLocaleString()}</td>
                    <td className="table-td"><ScoreDot score={a.matchScore} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>

      <Card>
        <SectionTitle
          title="Best-fit candidates"
          subtitle="Algorithm ranked — human approves before invites go out."
          right={
            <button className="btn-primary text-sm" onClick={sendInvites} disabled={confirmingId.length === 0}>
              <Icon.Send width={14} height={14} /> Invite {confirmingId.length}
            </button>
          }
        />
        <table className="w-full">
          <thead>
            <tr className="border-b border-ink-100">
              <th className="table-th">Worker</th>
              <th className="table-th">Trade</th>
              <th className="table-th">Years</th>
              <th className="table-th">Rating</th>
              <th className="table-th">On-time</th>
              <th className="table-th">Score</th>
              <th className="table-th">Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {candidates.slice(0, 15).map((w) => {
              const already = assignedIds.has(w.id);
              const checked = confirmingId.includes(w.id);
              return (
                <tr key={w.id} className="border-b border-ink-50 hover:bg-ink-50">
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      {w.favorite && <Icon.StarFill width={14} height={14} className="text-amber-500" />}
                      <Avatar name={`${w.firstName} ${w.lastName}`} size={26} />
                      <span className="font-medium">{w.firstName} {w.lastName}</span>
                      {w.certifiedPro && <span className="chip-green ml-1">Pro</span>}
                    </div>
                  </td>
                  <td className="table-td">{w.trade}</td>
                  <td className="table-td">{w.yearsExperience}</td>
                  <td className="table-td">{w.rating.toFixed(1)} ★</td>
                  <td className="table-td">{w.showUpRate}%</td>
                  <td className="table-td"><ScoreDot score={w.score} /></td>
                  <td className="table-td">{already ? <span className="chip-gray">invited</span> : <span className="chip-green">ready</span>}</td>
                  <td className="table-td text-right">
                    <button
                      onClick={() => !already && toggleConfirm(w.id)}
                      className={`text-xs px-2 py-1 rounded ${already ? "bg-ink-100 text-ink-400" : checked ? "bg-brand-600 text-white" : "bg-white border border-ink-200 hover:border-brand-400"}`}
                      disabled={already}
                    >
                      {already ? "invited" : checked ? "✓ confirmed" : "Confirm"}
                    </button>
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

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase text-ink-400 font-medium">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}
