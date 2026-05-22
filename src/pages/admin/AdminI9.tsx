import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Avatar, Card, Empty, SectionTitle, StatusPill } from "../../components/ui";
import { Icon } from "../../components/icons";
import { useAppState, useStore, uid } from "../../lib/store";

export default function AdminI9() {
  const s = useAppState();
  const { setState } = useStore();
  const [sp] = useSearchParams();
  const pending = useMemo(() => s.workers.filter((w) => w.i9Status === "pending"), [s.workers]);
  const [activeId, setActiveId] = useState<string | undefined>(sp.get("w") ?? pending[0]?.id);
  const active = s.workers.find((w) => w.id === activeId);

  function decide(decision: "approved" | "rejected") {
    if (!active) return;
    setState((st) => ({
      ...st,
      workers: st.workers.map((w) =>
        w.id === active.id
          ? { ...w, i9Status: decision, status: decision === "approved" ? "ready" : "screening" }
          : w
      ),
      notifications: [
        {
          id: uid("n"),
          forRole: "tradesperson",
          forUserId: active.id,
          title: decision === "approved" ? "I-9 approved" : "I-9 needs correction",
          body: decision === "approved" ? "You're ready for assignment." : "Please re-upload your documents.",
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...st.notifications,
      ],
    }));
    const next = pending.find((w) => w.id !== active.id);
    setActiveId(next?.id);
  }

  return (
    <div className="space-y-4">
      <SectionTitle
        title="I-9 review"
        subtitle="Verify uploaded documents against extracted data. A human signs off — automation never auto-approves."
      />

      {pending.length === 0 ? (
        <Empty title="All clear" body="No pending I-9s right now." />
      ) : (
        <div className="grid lg:grid-cols-[280px_1fr] gap-4">
          <Card padded={false} className="overflow-hidden">
            <div className="px-4 py-3 border-b border-ink-100 font-semibold">Queue ({pending.length})</div>
            <div className="max-h-[60vh] overflow-y-auto">
              {pending.map((w) => (
                <button key={w.id} onClick={() => setActiveId(w.id)}
                  className={`w-full text-left px-4 py-2.5 border-b border-ink-50 hover:bg-ink-50 ${activeId === w.id ? "bg-brand-50" : ""}`}>
                  <div className="flex items-center gap-2">
                    <Avatar name={`${w.firstName} ${w.lastName}`} size={28} />
                    <div className="flex-1">
                      <div className="font-medium text-sm">{w.firstName} {w.lastName}</div>
                      <div className="text-xs text-ink-500">{w.trade} · {w.state}</div>
                    </div>
                    <span className="chip-amber">{w.i9Confidence}%</span>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {active && (
            <Card>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar name={`${active.firstName} ${active.lastName}`} size={48} />
                  <div>
                    <div className="text-xl font-semibold">{active.firstName} {active.lastName}</div>
                    <div className="text-sm text-ink-500">{active.trade} · {active.experienceLevel} · {active.city}, {active.state}</div>
                  </div>
                </div>
                <StatusPill status={active.i9Status} />
              </div>

              <div className="grid md:grid-cols-2 gap-4 mt-4">
                <div className="space-y-3">
                  <div className="card p-4 bg-ink-50/50">
                    <div className="text-xs uppercase text-ink-500 font-medium">Uploaded — {active.i9DocList === "A" ? "List A" : "List B + C"}</div>
                    <div className="mt-2 grid gap-2">
                      <DocPreview label={active.i9DocList === "A" ? "U.S. Passport" : "Driver's License"} />
                      {active.i9DocList === "B+C" && <DocPreview label="Social Security Card" />}
                    </div>
                  </div>
                  <div className="card p-4 bg-amber-50 border-amber-200">
                    <div className="text-xs text-amber-800 font-medium">Reviewer checklist</div>
                    <ul className="text-sm text-amber-900 mt-1 space-y-1 list-disc pl-4">
                      <li>Photo on ID matches selfie</li>
                      <li>Document is unexpired</li>
                      <li>Numbers match worker-entered values</li>
                      <li>Document does not appear altered</li>
                    </ul>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="card p-4">
                    <div className="text-xs uppercase text-ink-500 font-medium">OCR extraction</div>
                    <Row k="Name" v={`${active.firstName} ${active.lastName}`} />
                    <Row k="SSN" v={`•••• ${active.ssnLast4 ?? "----"}`} />
                    <Row k="Issuing authority" v={active.i9DocList === "A" ? "U.S. Dept of State" : "DMV / SSA"} />
                    <Row k="Expiration" v="2031-04-12" />
                    <div className="mt-3 pt-3 border-t border-ink-100 flex items-center justify-between">
                      <span className="text-sm">Confidence</span>
                      <span className={`font-semibold ${
                        (active.i9Confidence ?? 0) >= 95 ? "text-emerald-700" :
                        (active.i9Confidence ?? 0) >= 85 ? "text-amber-700" : "text-red-700"
                      }`}>{active.i9Confidence}%</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button className="btn-secondary text-red-600" onClick={() => decide("rejected")}>
                      <Icon.X width={14} height={14} /> Send back
                    </button>
                    <button className="btn-primary" onClick={() => decide("approved")}>
                      <Icon.Check width={14} height={14} /> Confirm match
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

function DocPreview({ label }: { label: string }) {
  return (
    <div className="aspect-[5/3] bg-gradient-to-br from-ink-100 to-ink-200 rounded-lg border border-ink-200 flex flex-col items-center justify-center text-ink-500 text-xs">
      <Icon.Doc width={22} height={22} />
      <div className="mt-1 font-medium">{label}</div>
      <div className="text-[10px]">scan preview</div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between text-sm mt-1.5">
      <span className="text-ink-500">{k}</span>
      <span className="font-medium">{v}</span>
    </div>
  );
}
