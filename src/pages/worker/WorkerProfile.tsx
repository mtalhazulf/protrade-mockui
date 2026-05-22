import { Avatar, Card, StatusPill } from "../../components/ui";
import { Icon } from "../../components/icons";
import { useAppState, useStore, uid } from "../../lib/store";

const WEEK = ["S", "M", "T", "W", "T", "F", "S"];

export default function WorkerProfile() {
  const s = useAppState();
  const { setState } = useStore();
  const me = s.workers.find((w) => w.id === s.currentWorkerId) ?? s.workers[10];

  const myPay = s.timeEntries.filter((t) => t.workerId === me.id && t.status === "paid");
  const totalPay = myPay.reduce((s, t) => s + t.hours * me.payRate + (t.perDiem ?? 0), 0);

  function toggleDay(i: number) {
    setState((st) => ({
      ...st,
      workers: st.workers.map((w) =>
        w.id === me.id
          ? {
              ...w,
              availability: {
                ...w.availability,
                weekdays: w.availability.weekdays.map((d, idx) => (idx === i ? !d : d)),
              },
            }
          : w
      ),
    }));
  }

  function requestDayOff() {
    setState((st) => ({
      ...st,
      notifications: [
        {
          id: uid("n"),
          forRole: "admin",
          title: "Day-off request",
          body: `${me.firstName} ${me.lastName} requested a day off.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...st.notifications,
      ],
    }));
    alert("Day-off request submitted to your rep.");
  }

  return (
    <div className="p-4 space-y-3">
      <Card>
        <div className="flex items-center gap-3">
          <Avatar name={`${me.firstName} ${me.lastName}`} size={56} />
          <div className="flex-1">
            <div className="font-semibold text-lg">{me.firstName} {me.lastName}</div>
            <div className="text-xs text-ink-500">{me.city}, {me.state}</div>
            <div className="flex items-center gap-1 mt-1">
              <span className="chip-blue">{me.trade}</span>
              <span className="chip-gray">{me.experienceLevel}</span>
              {me.certifiedPro && <span className="chip-green">Certified Pro</span>}
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-2">
        <Stat icon="Star" label="Rating" value={me.rating.toFixed(1)} />
        <Stat icon="Check" label="On-time" value={`${me.showUpRate}%`} />
        <Stat icon="Dollar" label="Rate" value={`$${me.payRate}/h`} />
      </div>

      <Card>
        <div className="flex items-center justify-between mb-2">
          <div className="font-semibold">Availability</div>
          <div className="text-xs text-ink-500">Auto-excluded on blocked days</div>
        </div>
        <div className="flex items-center gap-1.5">
          {WEEK.map((d, i) => (
            <button
              key={i}
              onClick={() => toggleDay(i)}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold ${
                me.availability.weekdays[i] ? "bg-emerald-500 text-white" : "bg-ink-100 text-ink-500 line-through"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-2">
        <button className="btn-secondary" onClick={requestDayOff}>
          <Icon.Calendar width={14} height={14} /> Request day off
        </button>
        <button className="btn-secondary" onClick={() => alert("Request submitted to your rep.")}>
          <Icon.X width={14} height={14} /> Leave job
        </button>
      </div>

      <Card>
        <div className="font-semibold mb-2">Certifications</div>
        <div className="space-y-2">
          {me.certifications.map((c) => (
            <div key={c.id} className="flex items-center gap-3">
              <div className="h-8 w-8 rounded bg-brand-50 text-brand-700 flex items-center justify-center">
                <Icon.Shield width={16} height={16} />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium">{c.kind}</div>
                <div className="text-xs text-ink-500">{c.fileName} · {c.ocrConfidence}% OCR</div>
              </div>
              <span className="chip-green">verified</span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-2">
          <div className="font-semibold">Pay history</div>
          <div className="text-sm font-semibold">${totalPay.toFixed(0)}</div>
        </div>
        {myPay.length === 0 ? (
          <div className="text-sm text-ink-500">No paid weeks yet.</div>
        ) : (
          <div className="text-sm divide-y divide-ink-100">
            {myPay.slice(0, 6).map((p) => (
              <div key={p.id} className="py-2 flex items-center justify-between">
                <span>{p.date}</span>
                <span className="font-medium">${(p.hours * me.payRate + (p.perDiem ?? 0)).toFixed(2)}</span>
                <StatusPill status={p.status} />
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="bg-emerald-50 border-emerald-200">
        <div className="font-semibold">Referral program</div>
        <div className="text-xs text-emerald-800 mt-1">
          +$1/hr for every hour your referral works. Currently our #1 source of new hires.
        </div>
        <div className="mt-2 bg-white border border-emerald-200 rounded-lg px-3 py-2 font-mono text-xs">
          protrade.app/r/{me.referralCode}
        </div>
      </Card>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: keyof typeof Icon; label: string; value: string }) {
  const I = Icon[icon];
  return (
    <Card padded={false} className="p-3">
      <div className="flex items-center gap-1 text-[10px] uppercase text-ink-400">
        <I width={12} height={12} /> {label}
      </div>
      <div className="font-semibold text-base">{value}</div>
    </Card>
  );
}
