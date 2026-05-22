import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { Icon } from "../../components/icons";
import { Card, StatusPill } from "../../components/ui";
import { useAppState, useStore } from "../../lib/store";

export default function ForemanApproval() {
  const { jobId } = useParams();
  const s = useAppState();
  const { setState } = useStore();

  // demo: if no jobId path, pick first job with submitted entries
  const job = useMemo(() => {
    if (jobId && jobId !== "demo") return s.jobs.find((j) => j.id === jobId);
    const withSubmitted = s.timeEntries.find((t) => t.status === "submitted" || t.status === "foreman-approved");
    return withSubmitted ? s.jobs.find((j) => j.id === withSubmitted.jobId) : s.jobs[0];
  }, [jobId, s.jobs, s.timeEntries]);

  if (!job) return <div className="p-6">No job found.</div>;
  const client = s.clients.find((c) => c.id === job.clientId);

  const entries = s.timeEntries
    .filter((t) => t.jobId === job.id && (t.status === "submitted" || t.status === "foreman-approved" || t.status === "paid"))
    .sort((a, b) => a.workerId.localeCompare(b.workerId) || a.date.localeCompare(b.date));

  const byWorker = entries.reduce<Record<string, typeof entries>>((acc, e) => {
    (acc[e.workerId] ||= []).push(e);
    return acc;
  }, {});

  function approve(id: string) {
    setState((st) => ({
      ...st,
      timeEntries: st.timeEntries.map((t) =>
        t.id === id ? { ...t, status: "foreman-approved", foremanApprovedAt: new Date().toISOString(), foremanName: job?.supervisorName } : t
      ),
    }));
  }
  function reject(id: string) {
    setState((st) => ({
      ...st,
      timeEntries: st.timeEntries.map((t) =>
        t.id === id ? { ...t, status: "rejected" } : t
      ),
    }));
  }
  function approveAllForWorker(wid: string) {
    setState((st) => ({
      ...st,
      timeEntries: st.timeEntries.map((t) =>
        t.workerId === wid && t.jobId === job?.id && t.status === "submitted"
          ? { ...t, status: "foreman-approved", foremanApprovedAt: new Date().toISOString(), foremanName: job?.supervisorName }
          : t
      ),
    }));
  }

  const submittedCount = entries.filter((e) => e.status === "submitted").length;

  return (
    <div className="min-h-screen bg-ink-50 flex justify-center">
      <div className="w-full max-w-md bg-white shadow-2xl min-h-screen">
        <div className="bg-brand-600 text-white px-4 py-5">
          <div className="flex items-center gap-2 text-xs opacity-80">
            <Icon.Phone width={14} height={14} />
            <span>Browser link · no install</span>
          </div>
          <div className="mt-2 font-semibold text-lg">Hours approval</div>
          <div className="text-sm opacity-90">{job.title}</div>
          <div className="text-xs opacity-80 mt-0.5">
            {client?.companyName} · {job.city}, {job.state}
          </div>
          <div className="mt-3 bg-white/15 rounded-lg px-3 py-2 text-xs">
            You are <span className="font-medium">{job.supervisorName}</span>. Approve each day's hours below.
            ProTrade routes approved hours directly into payroll.
          </div>
        </div>

        <div className="p-4 space-y-3">
          {submittedCount === 0 && (
            <Card>
              <div className="text-sm text-ink-500">No hours awaiting your approval right now.</div>
            </Card>
          )}

          {Object.entries(byWorker).map(([wid, list]) => {
            const w = s.workers.find((w) => w.id === wid);
            const submittedHere = list.filter((l) => l.status === "submitted");
            return (
              <Card key={wid}>
                <div className="flex items-center justify-between">
                  <div className="font-semibold">{w?.firstName} {w?.lastName}</div>
                  <div className="text-xs text-ink-500">{list.reduce((s, e) => s + e.hours, 0)}h total</div>
                </div>
                <div className="mt-2 divide-y divide-ink-100">
                  {list.map((e) => (
                    <div key={e.id} className="py-2.5 flex items-center gap-2">
                      <div className="flex-1">
                        <div className="text-sm font-medium">{new Date(e.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</div>
                        <div className="text-xs text-ink-500">{e.clockIn} → {e.clockOut} · {e.hours}h</div>
                      </div>
                      {e.status === "submitted" ? (
                        <>
                          <button onClick={() => reject(e.id)} className="px-2 py-1.5 rounded text-xs text-red-600 hover:bg-red-50">
                            <Icon.X width={14} height={14} />
                          </button>
                          <button onClick={() => approve(e.id)} className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded text-xs font-semibold">
                            <Icon.Check width={14} height={14} className="inline -mt-0.5" /> Approve
                          </button>
                        </>
                      ) : (
                        <StatusPill status={e.status} />
                      )}
                    </div>
                  ))}
                </div>
                {submittedHere.length > 1 && (
                  <button onClick={() => approveAllForWorker(wid)} className="btn-primary w-full mt-3 text-sm">
                    Approve all {submittedHere.length} days
                  </button>
                )}
              </Card>
            );
          })}

          <div className="text-center text-[11px] text-ink-400 pt-3">
            Questions? Reply to the SMS or call ProTrade ops.
          </div>
        </div>
      </div>
    </div>
  );
}
