import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Avatar, Card, Modal, SectionTitle, StatusPill } from "../../components/ui";
import { Icon } from "../../components/icons";
import { useAppState, useStore, uid } from "../../lib/store";
import type { ExperienceLevel, State, Trade } from "../../lib/types";
import { dateShort, money } from "../../lib/format";

const TRADES: Trade[] = ["HVAC", "Sheet Metal", "Electrical", "Plumbing", "Welding", "Carpentry", "General Labor"];
const LEVELS: ExperienceLevel[] = ["Apprentice", "Journeyman", "Lead", "Foreman"];
const STATES: State[] = ["MA", "NH", "ME", "CT", "RI", "VT"];

export function AdminWorkersList() {
  const s = useAppState();
  const [q, setQ] = useState("");
  const [trade, setTrade] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [adding, setAdding] = useState(false);

  const list = useMemo(() => {
    return s.workers.filter((w) => {
      if (q && !`${w.firstName} ${w.lastName} ${w.email}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (trade && w.trade !== trade) return false;
      if (status && w.status !== status) return false;
      return true;
    });
  }, [s.workers, q, trade, status]);

  return (
    <div className="space-y-4">
      <SectionTitle
        title="Workers"
        subtitle={`${s.workers.length} in pool · ${s.workers.filter((w) => w.status === "ready").length} ready · ${s.workers.filter((w) => w.status === "assigned").length} on site`}
        right={<button className="btn-primary text-sm" onClick={() => setAdding(true)}><Icon.Plus width={14} height={14} /> Add worker</button>}
      />
      <Card padded={false}>
        <div className="p-3 border-b border-ink-100 flex items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Icon.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email" className="input pl-9" />
          </div>
          <select value={trade} onChange={(e) => setTrade(e.target.value)} className="input w-auto text-sm">
            <option value="">All trades</option>
            {TRADES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="input w-auto text-sm">
            <option value="">All statuses</option>
            {["applicant", "screening", "i9-pending", "ready", "assigned", "inactive"].map((s) => <option key={s}>{s}</option>)}
          </select>
          <div className="text-xs text-ink-500">{list.length} shown</div>
        </div>
        <table className="w-full">
          <thead className="border-b border-ink-100">
            <tr>
              <th className="table-th">Worker</th>
              <th className="table-th">Trade · Level</th>
              <th className="table-th">Years</th>
              <th className="table-th">Rate</th>
              <th className="table-th">Rating</th>
              <th className="table-th">On-time</th>
              <th className="table-th">Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((w) => (
              <tr key={w.id} className="border-b border-ink-50 hover:bg-ink-50">
                <td className="table-td">
                  <div className="flex items-center gap-2">
                    {w.favorite && <Icon.StarFill width={12} height={12} className="text-amber-500" />}
                    <Avatar name={`${w.firstName} ${w.lastName}`} size={28} />
                    <div>
                      <div className="font-medium">{w.firstName} {w.lastName}</div>
                      <div className="text-xs text-ink-500">{w.city}, {w.state}</div>
                    </div>
                    {w.certifiedPro && <span className="chip-green ml-1">Pro</span>}
                  </div>
                </td>
                <td className="table-td">{w.trade} · {w.experienceLevel}</td>
                <td className="table-td">{w.yearsExperience}</td>
                <td className="table-td">${w.payRate}/hr</td>
                <td className="table-td">{w.rating.toFixed(1)} ★</td>
                <td className="table-td">{w.showUpRate}%</td>
                <td className="table-td"><StatusPill status={w.status} /></td>
                <td className="table-td text-right">
                  <Link to={`/admin/workers/${w.id}`} className="text-brand-600 hover:underline text-xs">Open →</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <AddWorkerModal open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}

function AddWorkerModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { setState } = useStore();
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [trade, setTrade] = useState<Trade>("Sheet Metal");
  const [level, setLevel] = useState<ExperienceLevel>("Journeyman");
  const [state, setStateField] = useState<State>("MA");
  const [city, setCity] = useState("");
  const [years, setYears] = useState(3);
  const [rate, setRate] = useState(32);

  function add() {
    const id = uid("w");
    setState((st) => ({
      ...st,
      workers: [
        {
          id, firstName: first || "New", lastName: last || "Worker",
          email, phone, city, state, trade, experienceLevel: level,
          yearsExperience: years, certifications: [], references: [],
          payRate: rate, status: "applicant", rating: 0, showUpRate: 100,
          certifiedPro: false, i9Status: "pending",
          handbookAck: false, safetyVideoDone: false, policyAck: false,
          availability: { weekdays: [false, true, true, true, true, true, false] },
          referralCode: (first || "NW").slice(0, 2).toUpperCase() + Math.floor(Math.random() * 999),
          createdAt: new Date().toISOString(),
        },
        ...st.workers,
      ],
    }));
    onClose();
    setFirst(""); setLast(""); setPhone(""); setEmail(""); setCity("");
  }

  return (
    <Modal open={open} onClose={onClose} title="Add worker" footer={
      <div className="flex justify-end gap-2">
        <button className="btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn-primary" onClick={add}>Create worker</button>
      </div>
    }>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><div className="label">First name</div><input className="input" value={first} onChange={(e) => setFirst(e.target.value)} /></div>
          <div><div className="label">Last name</div><input className="input" value={last} onChange={(e) => setLast(e.target.value)} /></div>
          <div><div className="label">Phone</div><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <div><div className="label">Email</div><input className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><div className="label">City</div><input className="input" value={city} onChange={(e) => setCity(e.target.value)} /></div>
          <div><div className="label">State</div>
            <select className="input" value={state} onChange={(e) => setStateField(e.target.value as State)}>
              {STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div><div className="label">Trade</div>
            <select className="input" value={trade} onChange={(e) => setTrade(e.target.value as Trade)}>
              {TRADES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div><div className="label">Level</div>
            <select className="input" value={level} onChange={(e) => setLevel(e.target.value as ExperienceLevel)}>
              {LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
          <div><div className="label">Years</div><input type="number" className="input" value={years} onChange={(e) => setYears(Number(e.target.value))} /></div>
          <div><div className="label">Pay rate ($/hr)</div><input type="number" className="input" value={rate} onChange={(e) => setRate(Number(e.target.value))} /></div>
        </div>
      </div>
    </Modal>
  );
}

export function AdminWorkerDetail() {
  const { id } = useParams();
  const s = useAppState();
  const { setState } = useStore();
  const wFound = s.workers.find((w) => w.id === id);
  if (!wFound) return <div>Worker not found</div>;
  const w = wFound;

  const placements = s.assignments.filter((a) => a.workerId === w.id);
  const myTime = s.timeEntries.filter((t) => t.workerId === w.id);
  const totalHours = myTime.reduce((sum, t) => sum + t.hours, 0);

  function updateRate(rate: number) {
    setState((st) => ({
      ...st,
      workers: st.workers.map((x) => (x.id === w.id ? { ...x, payRate: rate } : x)),
    }));
  }
  function remove() {
    if (!confirm("Mark this worker as removed?")) return;
    setState((st) => ({
      ...st,
      workers: st.workers.map((x) => (x.id === w.id ? { ...x, status: "removed" } : x)),
    }));
  }

  return (
    <div className="space-y-4">
      <Link to="/admin/workers" className="text-sm text-ink-500 hover:text-ink-800 inline-flex items-center gap-1">
        <Icon.ChevronLeft width={14} height={14} /> Workers
      </Link>
      <Card>
        <div className="flex items-start gap-4">
          <Avatar name={`${w.firstName} ${w.lastName}`} size={56} />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold">{w.firstName} {w.lastName}</h2>
              <StatusPill status={w.status} />
              {w.certifiedPro && <span className="chip-green">Certified Pro</span>}
            </div>
            <div className="text-sm text-ink-500">{w.city}, {w.state} · {w.trade} · {w.experienceLevel} · {w.yearsExperience}y</div>
            <div className="text-sm text-ink-500">{w.email} · {w.phone}</div>
          </div>
          <button onClick={remove} className="btn-secondary text-xs text-red-600">
            <Icon.Trash width={14} height={14} /> Remove
          </button>
        </div>
        <div className="grid grid-cols-4 gap-3 mt-4">
          <Stat label="Pay rate" value={`$${w.payRate}/hr`} />
          <Stat label="Rating" value={`${w.rating.toFixed(1)} ★`} />
          <Stat label="On-time" value={`${w.showUpRate}%`} />
          <Stat label="Hours" value={totalHours.toFixed(1)} />
        </div>
        <div className="mt-3 flex items-center gap-2">
          <span className="label !mb-0">Adjust rate:</span>
          {[w.payRate - 2, w.payRate, w.payRate + 2].map((r) => (
            <button key={r} onClick={() => updateRate(r)} className="btn-ghost text-xs">
              ${r.toFixed(2)}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <SectionTitle title="Placement history" />
          {placements.length === 0 ? (
            <div className="text-sm text-ink-500">No placements yet.</div>
          ) : (
            <div className="divide-y divide-ink-100">
              {placements.map((a) => {
                const j = s.jobs.find((j) => j.id === a.jobId);
                if (!j) return null;
                return (
                  <div key={a.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">{j.title}</div>
                      <div className="text-xs text-ink-500">{j.city}, {j.state} · {dateShort(j.startDate)}</div>
                    </div>
                    <StatusPill status={a.state} />
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card>
          <SectionTitle title="Certifications & I-9" />
          <div className="space-y-2">
            {w.certifications.map((c) => (
              <div key={c.id} className="flex items-center justify-between text-sm">
                <span>{c.kind}</span>
                <span className="chip-gray">{c.ocrConfidence}% OCR</span>
              </div>
            ))}
            <div className="flex items-center justify-between text-sm pt-2 border-t border-ink-100">
              <span>I-9 status</span>
              <StatusPill status={w.i9Status} />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>SSN last 4</span>
              <span className="font-mono">•••• {w.ssnLast4 ?? "----"}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Bank linked</span>
              <span>{w.bankLinked ? "✓" : "—"}</span>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <SectionTitle title="Recent time entries" />
        <table className="w-full">
          <thead>
            <tr className="border-b border-ink-100">
              <th className="table-th">Date</th>
              <th className="table-th">Job</th>
              <th className="table-th">In/Out</th>
              <th className="table-th">Hours</th>
              <th className="table-th text-right">Gross</th>
              <th className="table-th">Status</th>
            </tr>
          </thead>
          <tbody>
            {myTime.slice(0, 10).map((t) => {
              const j = s.jobs.find((j) => j.id === t.jobId);
              return (
                <tr key={t.id} className="border-b border-ink-50 last:border-0">
                  <td className="table-td">{t.date}</td>
                  <td className="table-td">{j?.title}</td>
                  <td className="table-td text-xs">{t.clockIn ?? "—"} → {t.clockOut ?? "—"}</td>
                  <td className="table-td">{t.hours}</td>
                  <td className="table-td text-right">{money(t.hours * w.payRate + (t.perDiem ?? 0))}</td>
                  <td className="table-td"><StatusPill status={t.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {myTime.length === 0 && <div className="text-sm text-ink-500 py-3">No time entries.</div>}
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-ink-50 rounded-lg p-3">
      <div className="text-[10px] uppercase text-ink-400 font-medium">{label}</div>
      <div className="font-semibold mt-0.5">{value}</div>
    </div>
  );
}
