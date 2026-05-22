import { Icon } from "../../components/icons";
import { Card, Empty, ScoreDot, StatusPill } from "../../components/ui";
import { useAppState, useStore, uid } from "../../lib/store";

export default function WorkerInvites() {
  const s = useAppState();
  const { setState } = useStore();
  const me = s.workers.find((w) => w.id === s.currentWorkerId) ?? s.workers[10];

  const myInvites = s.assignments.filter((a) => a.workerId === me.id);

  function respond(assignId: string, decision: "accepted" | "declined") {
    setState((st) => ({
      ...st,
      assignments: st.assignments.map((a) =>
        a.id === assignId
          ? { ...a, state: decision, respondedAt: new Date().toISOString() }
          : a
      ),
      notifications: [
        {
          id: uid("n"),
          forRole: "admin",
          title: decision === "accepted" ? "Worker accepted invite" : "Worker declined",
          body: `${me.firstName} ${me.lastName} ${decision} the invite.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...st.notifications,
      ],
    }));
  }

  // Fabricate a fresh invite if user has none
  function addDemoInvite() {
    const job = s.jobs.find((j) => j.status === "open" || j.status === "dispatching") ?? s.jobs[6];
    setState((st) => ({
      ...st,
      assignments: [
        ...st.assignments,
        {
          id: uid("a"),
          jobId: job.id,
          workerId: me.id,
          state: "invited",
          invitedAt: new Date().toISOString(),
          matchScore: 9,
        },
      ],
    }));
  }

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Invites</h2>
        <button className="btn-ghost text-xs" onClick={addDemoInvite}>+ Demo invite</button>
      </div>

      {myInvites.length === 0 && (
        <Empty
          title="No invites yet"
          body="We'll text and notify you when a job matches your trade, level, and area."
          cta={<button className="btn-primary" onClick={addDemoInvite}>Show me a sample invite</button>}
        />
      )}

      {myInvites.map((a) => {
        const job = s.jobs.find((j) => j.id === a.jobId)!;
        const client = s.clients.find((c) => c.id === job.clientId);
        return (
          <Card key={a.id}>
            <div className="flex items-start justify-between">
              <div>
                <div className="font-semibold">{job.title}</div>
                <div className="text-xs text-ink-500">
                  {job.city}, {job.state}
                </div>
              </div>
              <ScoreDot score={a.matchScore} />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <Info label="Pay rate" value={`$${me.payRate.toFixed(2)}/hr`} />
              <Info label="Duration" value={`${job.estDurationDays} days`} />
              <Info label="Start" value={`${job.startDate} · ${job.startTime}`} />
              <Info label="Position" value={`${job.experienceLevel} ${job.trade}`} />
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs text-ink-500">
              <Icon.Building width={14} height={14} /> {client?.companyName ?? "Client"}
              <span>·</span>
              <StatusPill status={a.state} />
            </div>

            {a.state === "invited" ? (
              <div className="grid grid-cols-2 gap-2 mt-3">
                <button className="btn-secondary" onClick={() => respond(a.id, "declined")}>
                  <Icon.X width={14} height={14} /> Decline
                </button>
                <button className="btn-primary" onClick={() => respond(a.id, "accepted")}>
                  <Icon.Check width={14} height={14} /> Accept
                </button>
              </div>
            ) : a.state === "accepted" ? (
              <Card className="mt-3 bg-emerald-50 border-emerald-200">
                <div className="text-xs uppercase font-medium text-emerald-700">Address revealed</div>
                <div className="text-sm font-medium">{job.address}</div>
                <div className="text-xs text-emerald-800 mt-1">
                  Foreman: {job.supervisorName} · {job.supervisorPhone}
                </div>
              </Card>
            ) : (
              <div className="text-xs text-ink-500 mt-3">No action available.</div>
            )}
          </Card>
        );
      })}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-ink-50 rounded-lg px-3 py-2">
      <div className="text-[10px] uppercase text-ink-400">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}
