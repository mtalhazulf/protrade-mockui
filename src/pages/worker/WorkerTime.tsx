import { useMemo, useState } from "react";
import { Card, Empty, StatusPill } from "../../components/ui";
import { useAppState, useStore, uid } from "../../lib/store";

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

export default function WorkerTime() {
  const s = useAppState();
  const { setState } = useStore();
  const me = s.workers.find((w) => w.id === s.currentWorkerId) ?? s.workers[10];

  const activeAssign = s.assignments.find((a) => a.workerId === me.id && a.state === "accepted");
  const job = activeAssign ? s.jobs.find((j) => j.id === activeAssign.jobId) : null;
  const [activeDay, setActiveDay] = useState<string>(isoDate(new Date()));

  const days = useMemo(() => {
    const out: string[] = [];
    const today = new Date();
    const offset = (today.getDay() + 6) % 7; // mon=0
    const monday = new Date(today);
    monday.setDate(today.getDate() - offset);
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      out.push(isoDate(d));
    }
    return out;
  }, []);

  const myEntries = s.timeEntries.filter((t) => t.workerId === me.id && days.includes(t.date));
  const entryFor = (date: string) => myEntries.find((t) => t.date === date);

  function clockToggle(date: string) {
    if (!job) return;
    const existing = entryFor(date);
    if (!existing) {
      setState((st) => ({
        ...st,
        timeEntries: [
          ...st.timeEntries,
          {
            id: uid("t"),
            jobId: job.id,
            workerId: me.id,
            date,
            clockIn: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }),
            hours: 0,
            status: "draft",
          },
        ],
      }));
    } else if (!existing.clockOut) {
      const now = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
      // compute hours
      const [ih, im] = (existing.clockIn ?? "07:00").split(":").map(Number);
      const [oh, om] = now.split(":").map(Number);
      const hours = Math.max(0.25, Math.round(((oh + om / 60) - (ih + im / 60)) * 4) / 4);
      setState((st) => ({
        ...st,
        timeEntries: st.timeEntries.map((t) =>
          t.id === existing.id ? { ...t, clockOut: now, hours } : t
        ),
      }));
    }
  }

  function submitWeek() {
    if (!job) return;
    setState((st) => ({
      ...st,
      timeEntries: st.timeEntries.map((t) =>
        t.workerId === me.id && days.includes(t.date) && (t.status === "draft" || !t.status)
          ? { ...t, status: "submitted" }
          : t
      ),
      notifications: [
        {
          id: uid("n"),
          forRole: "foreman",
          title: "Time submitted",
          body: `${me.firstName} ${me.lastName} submitted hours for ${job.title}`,
          createdAt: new Date().toISOString(),
          read: false,
          link: `/foreman/${job.id}`,
        },
        {
          id: uid("n"),
          forRole: "admin",
          title: "Hours submitted",
          body: `${me.firstName} ${me.lastName} sent time to foreman for approval.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...st.notifications,
      ],
    }));
    alert("Time submitted — your foreman will get an SMS link to approve.");
  }

  if (!job) {
    return (
      <div className="p-4">
        <Empty title="Not assigned to a job" body="When you accept an invite, time tracking shows up here." />
      </div>
    );
  }

  const totalHours = myEntries.reduce((s, t) => s + (t.hours || 0), 0);
  const anyDraft = myEntries.some((t) => t.status === "draft");

  return (
    <div className="p-4 space-y-3">
      <div>
        <h2 className="font-semibold">Time tracking</h2>
        <div className="text-xs text-ink-500">{job.title} · {job.city}, {job.state}</div>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-2">
          <div className="text-xs uppercase tracking-wide text-ink-500">This week</div>
          <div className="text-sm font-semibold">{totalHours.toFixed(1)}h</div>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((d) => {
            const t = entryFor(d);
            const dt = new Date(d);
            const isToday = d === isoDate(new Date());
            return (
              <button
                key={d}
                onClick={() => setActiveDay(d)}
                className={`rounded-lg p-2 text-center ${
                  activeDay === d ? "bg-brand-600 text-white" : "bg-ink-50"
                }`}
              >
                <div className="text-[10px] uppercase">{dt.toLocaleDateString("en-US", { weekday: "short" })}</div>
                <div className={`font-semibold text-sm ${isToday && activeDay !== d ? "text-brand-700" : ""}`}>{dt.getDate()}</div>
                <div className="text-[10px] mt-0.5">{t ? `${t.hours}h` : "—"}</div>
              </button>
            );
          })}
        </div>
      </Card>

      <Card>
        {(() => {
          const entry = entryFor(activeDay);
          const isClockedIn = entry && entry.clockIn && !entry.clockOut;
          return (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{new Date(activeDay).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</div>
                  <div className="text-xs text-ink-500 mt-0.5">
                    {entry?.clockIn ? `In ${entry.clockIn}` : "Not started"}
                    {entry?.clockOut ? ` · Out ${entry.clockOut}` : ""}
                  </div>
                </div>
                {entry?.status && <StatusPill status={entry.status} />}
              </div>
              <button
                onClick={() => clockToggle(activeDay)}
                className={`mt-3 w-full py-3 rounded-xl font-semibold text-white ${
                  isClockedIn ? "bg-red-600 hover:bg-red-700" : "bg-emerald-600 hover:bg-emerald-700"
                }`}
                disabled={Boolean(entry?.clockOut)}
              >
                {entry?.clockOut ? `${entry.hours}h logged` : isClockedIn ? "Clock out" : "Clock in"}
              </button>
            </>
          );
        })()}
      </Card>

      <button
        className="btn-primary w-full"
        onClick={submitWeek}
        disabled={!anyDraft && !myEntries.some((t) => t.status === "submitted" || t.status === "foreman-approved")}
      >
        Submit week to foreman for approval
      </button>

      <Card className="bg-amber-50 border-amber-200">
        <div className="text-xs uppercase text-amber-800 font-medium">Heads up</div>
        <div className="text-sm text-amber-900">
          Your foreman will get an SMS link to approve each day. You don't need to chase them — they'll just tap "approve" in their browser.
        </div>
      </Card>
    </div>
  );
}
