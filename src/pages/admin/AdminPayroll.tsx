import React, { useState } from "react";
import { Avatar, Card, Empty, SectionTitle, StatusPill } from "../../components/ui";
import { Icon } from "../../components/icons";
import { useAppState, useStore, uid } from "../../lib/store";
import { dateLong, money } from "../../lib/format";

export default function AdminPayroll() {
  const s = useAppState();
  const { setState } = useStore();
  const run = s.payrollRuns[0];
  const [expanded, setExpanded] = useState<string | null>(null);

  if (!run) {
    return (
      <div>
        <SectionTitle title="Payroll" />
        <Empty title="No active payroll run" body="A new run is generated when foreman-approved hours come in." />
      </div>
    );
  }

  const lines = s.payrollLines.filter((l) => l.runId === run.id);

  function signOff() {
    setState((st) => ({
      ...st,
      payrollRuns: st.payrollRuns.map((r) =>
        r.id === run.id ? { ...r, status: "signed-off", signedOffAt: new Date().toISOString(), signedOffBy: "Steven (Owner)" } : r
      ),
      timeEntries: st.timeEntries.map((t) =>
        (t.status === "submitted" || t.status === "foreman-approved") ? { ...t, status: "paid" } : t
      ),
      notifications: [
        {
          id: uid("n"),
          forRole: "admin",
          title: "Payroll signed off",
          body: `Run ${run.weekEnding} signed off by Steven.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...st.notifications,
      ],
    }));
  }

  return (
    <div className="space-y-4">
      <SectionTitle
        title="Payroll review"
        subtitle="Auto-generated from foreman-approved hours. Verify, then sign off — a human owns this."
        right={
          <button className="btn-primary text-sm" onClick={signOff} disabled={run.status === "signed-off"}>
            <Icon.Check width={14} height={14} />
            {run.status === "signed-off" ? "Signed off" : "Sign off & release"}
          </button>
        }
      />

      <div className="grid grid-cols-4 gap-4">
        <Card>
          <div className="text-xs uppercase text-ink-500">Week ending</div>
          <div className="text-xl font-semibold mt-1">{dateLong(run.weekEnding)}</div>
          <div className="mt-1"><StatusPill status={run.status} /></div>
        </Card>
        <Card>
          <div className="text-xs uppercase text-ink-500">Gross pay</div>
          <div className="text-xl font-semibold mt-1">{money(run.totalGross)}</div>
          <div className="text-xs text-ink-500">to {lines.length} workers</div>
        </Card>
        <Card>
          <div className="text-xs uppercase text-ink-500">Billed to clients</div>
          <div className="text-xl font-semibold mt-1">{money(run.totalBilled)}</div>
        </Card>
        <Card>
          <div className="text-xs uppercase text-ink-500">Margin</div>
          <div className="text-xl font-semibold mt-1 text-emerald-700">{money(run.margin)}</div>
          <div className="text-xs text-emerald-700">{((run.margin / Math.max(1, run.totalBilled)) * 100).toFixed(1)}%</div>
        </Card>
      </div>

      <Card padded={false}>
        <div className="px-4 py-3 border-b border-ink-100 flex items-center justify-between">
          <div className="font-semibold">Lines</div>
          <div className="text-xs text-ink-500">Compare hours & time cards side by side with generated payroll</div>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-ink-100">
              <th className="table-th">Worker</th>
              <th className="table-th">Job</th>
              <th className="table-th text-right">Hours</th>
              <th className="table-th text-right">Pay rate</th>
              <th className="table-th text-right">Bill rate</th>
              <th className="table-th text-right">Per diem</th>
              <th className="table-th text-right">Gross</th>
              <th className="table-th text-right">Billed</th>
              <th className="table-th text-right">Margin</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => {
              const w = s.workers.find((w) => w.id === l.workerId)!;
              const j = s.jobs.find((j) => j.id === l.jobId)!;
              const expanded2 = expanded === l.id;
              const cards = s.timeEntries.filter((t) => t.workerId === l.workerId && t.jobId === l.jobId);
              return (
                <React.Fragment key={l.id}>
                  <tr className="border-b border-ink-50 hover:bg-ink-50">
                    <td className="table-td">
                      <div className="flex items-center gap-2">
                        <Avatar name={`${w.firstName} ${w.lastName}`} size={26} />
                        <span className="font-medium">{w.firstName} {w.lastName}</span>
                      </div>
                    </td>
                    <td className="table-td">{j.title}</td>
                    <td className="table-td text-right">{l.hours}</td>
                    <td className="table-td text-right">${l.payRate.toFixed(2)}</td>
                    <td className="table-td text-right">${l.billRate.toFixed(2)}</td>
                    <td className="table-td text-right">{money(l.perDiem)}</td>
                    <td className="table-td text-right font-medium">{money(l.gross)}</td>
                    <td className="table-td text-right font-medium">{money(l.billed)}</td>
                    <td className="table-td text-right text-emerald-700 font-semibold">{money(l.margin)}</td>
                    <td className="table-td">
                      <button onClick={() => setExpanded(expanded2 ? null : l.id)} className="text-xs text-brand-600">
                        {expanded2 ? "Hide" : "Time cards"}
                      </button>
                    </td>
                  </tr>
                  {expanded2 && (
                    <tr className="bg-ink-50/50">
                      <td colSpan={10} className="px-3 py-3">
                        <div className="text-xs uppercase text-ink-500 mb-2">Time cards</div>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                          {cards.slice(-5).map((t) => (
                            <div key={t.id} className="bg-white border border-ink-200 rounded p-2 text-xs">
                              <div className="font-medium">{t.date}</div>
                              <div className="text-ink-500">{t.clockIn} → {t.clockOut}</div>
                              <div className="mt-1 flex items-center justify-between">
                                <span>{t.hours}h</span>
                                <StatusPill status={t.status} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </Card>

      <Card className="bg-ink-50/60">
        <div className="text-sm text-ink-700">
          <Icon.Spark width={14} height={14} className="inline -mt-0.5 text-brand-500" />
          {" "}On sign-off, time entries lock as paid, invoices auto-generate per job, and amounts ship to the factoring company (or fall back to spreadsheet export).
        </div>
      </Card>
    </div>
  );
}
