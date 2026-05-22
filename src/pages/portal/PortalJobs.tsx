import { Link, useParams } from "react-router-dom";
import { Icon } from "../../components/icons";
import { Avatar, Card, ScoreDot, SectionTitle, StatusPill } from "../../components/ui";
import { useAppState, useStore, uid } from "../../lib/store";
import { dateShort, money } from "../../lib/format";
import { useState } from "react";

export function PortalJobsList() {
  const s = useAppState();
  const cid = s.currentClientId ?? s.clients[0]?.id;
  const myJobs = s.jobs.filter((j) => j.clientId === cid);
  return (
    <div>
      <SectionTitle
        title="Jobs & roster"
        subtitle="See who's on each job, request more, or remove people."
        right={<Link to="/portal/jobs/new" className="btn-primary text-sm"><Icon.Plus width={14} height={14} /> New job</Link>}
      />
      <Card padded={false}>
        <table className="w-full">
          <thead className="border-b border-ink-100">
            <tr>
              <th className="table-th">Job</th>
              <th className="table-th">Location</th>
              <th className="table-th">Trade · Level</th>
              <th className="table-th">Starts</th>
              <th className="table-th">Roster</th>
              <th className="table-th">Bill rate</th>
              <th className="table-th">Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {myJobs.map((j) => {
              const onsite = s.assignments.filter((a) => a.jobId === j.id && a.state === "accepted").length;
              return (
                <tr key={j.id} className="border-b border-ink-50 hover:bg-ink-50">
                  <td className="table-td font-medium">{j.title}</td>
                  <td className="table-td text-ink-500">{j.city}, {j.state}</td>
                  <td className="table-td">{j.trade} · {j.experienceLevel}</td>
                  <td className="table-td">{dateShort(j.startDate)} · {j.startTime}</td>
                  <td className="table-td">{onsite}/{j.headcount}</td>
                  <td className="table-td">{money(j.billRate)}</td>
                  <td className="table-td"><StatusPill status={j.status} /></td>
                  <td className="table-td text-right">
                    <Link to={`/portal/jobs/${j.id}`} className="text-brand-600 hover:underline text-xs">Open →</Link>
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

export function PortalJobDetail() {
  const { id } = useParams();
  const s = useAppState();
  const { setState } = useStore();
  const job = s.jobs.find((j) => j.id === id);
  const [requestOpen, setRequestOpen] = useState(false);
  const [requestN, setRequestN] = useState(2);
  if (!job) return <div>Job not found</div>;

  const j = job;
  const accepted = s.assignments.filter((a) => a.jobId === j.id && a.state === "accepted");
  const invited = s.assignments.filter((a) => a.jobId === j.id && a.state === "invited");

  function removeWorker(workerId: string) {
    if (!confirm("Remove this worker from the job?")) return;
    setState((st) => ({
      ...st,
      assignments: st.assignments.map((a) =>
        a.jobId === j.id && a.workerId === workerId ? { ...a, state: "removed" } : a
      ),
      notifications: [
        {
          id: uid("n"),
          forRole: "admin",
          title: "Worker removal request",
          body: `Client requested removal from ${j.title}.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...st.notifications,
      ],
    }));
  }

  function favorite(workerId: string) {
    setState((st) => ({
      ...st,
      workers: st.workers.map((w) =>
        w.id === workerId ? { ...w, favorite: !w.favorite } : w
      ),
    }));
  }

  function requestMore() {
    setState((st) => ({
      ...st,
      jobs: st.jobs.map((x) => (x.id === j.id ? { ...x, headcount: x.headcount + requestN } : x)),
      notifications: [
        {
          id: uid("n"),
          forRole: "admin",
          title: "More workers requested",
          body: `+${requestN} for ${j.title}`,
          createdAt: new Date().toISOString(),
          read: false,
          link: `/admin/jobs/${j.id}`,
        },
        ...st.notifications,
      ],
    }));
    setRequestOpen(false);
  }

  return (
    <div className="space-y-4">
      <div>
        <Link to="/portal/jobs" className="text-sm text-ink-500 hover:text-ink-800 inline-flex items-center gap-1">
          <Icon.ChevronLeft width={14} height={14} /> All jobs
        </Link>
      </div>

      <Card>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold">{j.title}</h2>
              <StatusPill status={j.status} />
            </div>
            <div className="text-sm text-ink-500 mt-1">
              {j.address}, {j.city}, {j.state}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase text-ink-400">Bill rate</div>
            <div className="text-2xl font-semibold">{money(j.billRate)}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 text-sm">
          <Info label="Trade" value={`${j.experienceLevel} ${j.trade}`} />
          <Info label="Headcount" value={`${accepted.length}/${j.headcount}`} />
          <Info label="Starts" value={`${j.startDate} · ${j.startTime}`} />
          <Info label="Duration" value={`${j.estDurationDays} days`} />
          <Info label="Supervisor" value={j.supervisorName} />
          <Info label="Supervisor phone" value={j.supervisorPhone} />
          <Info label="OSHA" value={j.requirements.osha ?? "—"} />
          <Info label="Min years" value={j.requirements.minYears?.toString() ?? "—"} />
        </div>
      </Card>

      <Card>
        <SectionTitle
          title="Roster"
          subtitle={`${accepted.length} on site · ${invited.length} pending`}
          right={
            <button className="btn-secondary text-sm" onClick={() => setRequestOpen((o) => !o)}>
              <Icon.Plus width={14} height={14} /> Request more
            </button>
          }
        />
        {requestOpen && (
          <div className="bg-ink-50 rounded-lg p-3 mb-3 flex items-center gap-3">
            <span className="text-sm">Add</span>
            <input
              type="number"
              min={1}
              max={20}
              value={requestN}
              onChange={(e) => setRequestN(Number(e.target.value))}
              className="input w-20"
            />
            <span className="text-sm">more workers</span>
            <div className="flex-1" />
            <button className="btn-ghost text-sm" onClick={() => setRequestOpen(false)}>Cancel</button>
            <button className="btn-primary text-sm" onClick={requestMore}>Submit request</button>
          </div>
        )}

        <table className="w-full">
          <thead>
            <tr className="border-b border-ink-100">
              <th className="table-th">Worker</th>
              <th className="table-th">Experience</th>
              <th className="table-th">Certifications</th>
              <th className="table-th">Rating</th>
              <th className="table-th">On-time</th>
              <th className="table-th">Match</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {[...accepted, ...invited].map((a) => {
              const w = s.workers.find((w) => w.id === a.workerId)!;
              return (
                <tr key={a.id} className="border-b border-ink-50">
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <button onClick={() => favorite(w.id)} className={w.favorite ? "text-amber-500" : "text-ink-300"}>
                        {w.favorite ? <Icon.StarFill width={14} height={14} /> : <Icon.Star width={14} height={14} />}
                      </button>
                      <Avatar name={`${w.firstName} ${w.lastName}`} size={28} />
                      <div>
                        <div className="font-medium">{w.firstName} {w.lastName}</div>
                        <div className="text-xs text-ink-500">{w.city}, {w.state} · {a.state}</div>
                      </div>
                      {w.certifiedPro && <span className="chip-green ml-1">Certified Pro</span>}
                    </div>
                  </td>
                  <td className="table-td">{w.yearsExperience}y · {w.experienceLevel}</td>
                  <td className="table-td">
                    <div className="flex gap-1 flex-wrap">
                      {w.certifications.map((c) => (
                        <span key={c.id} className="chip-gray text-[10px]">{c.kind}</span>
                      ))}
                    </div>
                  </td>
                  <td className="table-td">{w.rating.toFixed(1)} ★</td>
                  <td className="table-td">{w.showUpRate}%</td>
                  <td className="table-td"><ScoreDot score={a.matchScore} /></td>
                  <td className="table-td text-right">
                    {a.state === "accepted" && (
                      <button onClick={() => removeWorker(w.id)} className="text-red-600 hover:underline text-xs">
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {accepted.length === 0 && invited.length === 0 && (
              <tr><td colSpan={7} className="table-td text-center text-ink-500 py-6">No assignments yet. Admin will dispatch shortly.</td></tr>
            )}
          </tbody>
        </table>
      </Card>

      <Card>
        <SectionTitle title="Time cards" subtitle="View daily hours per worker on this job" />
        <table className="w-full">
          <thead>
            <tr className="border-b border-ink-100">
              <th className="table-th">Worker</th>
              <th className="table-th">Date</th>
              <th className="table-th">In</th>
              <th className="table-th">Out</th>
              <th className="table-th">Hours</th>
              <th className="table-th">Status</th>
            </tr>
          </thead>
          <tbody>
            {s.timeEntries.filter((t) => t.jobId === j.id).slice(0, 12).map((t) => {
              const w = s.workers.find((w) => w.id === t.workerId)!;
              return (
                <tr key={t.id} className="border-b border-ink-50 last:border-0">
                  <td className="table-td">{w?.firstName} {w?.lastName}</td>
                  <td className="table-td">{t.date}</td>
                  <td className="table-td">{t.clockIn ?? "—"}</td>
                  <td className="table-td">{t.clockOut ?? "—"}</td>
                  <td className="table-td">{t.hours}</td>
                  <td className="table-td"><StatusPill status={t.status} /></td>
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
