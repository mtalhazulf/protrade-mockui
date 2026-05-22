import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "../../components/icons";
import { Card, SectionTitle } from "../../components/ui";
import { computeBillRate } from "../../lib/billRate";
import { useAppState, useStore, uid } from "../../lib/store";
import type { ExperienceLevel, State, Trade } from "../../lib/types";
import { money } from "../../lib/format";

const TRADES: Trade[] = ["HVAC", "Sheet Metal", "Electrical", "Plumbing", "Welding", "Carpentry", "General Labor"];
const LEVELS: ExperienceLevel[] = ["Apprentice", "Journeyman", "Lead", "Foreman"];
const STATES: State[] = ["MA", "NH", "ME", "CT", "RI", "VT"];

export default function PortalSubmitJob() {
  const s = useAppState();
  const { setState } = useStore();
  const nav = useNavigate();
  const cid = s.currentClientId ?? s.clients[0]?.id;
  const client = s.clients.find((c) => c.id === cid)!;

  const [trade, setTrade] = useState<Trade>("Sheet Metal");
  const [level, setLevel] = useState<ExperienceLevel>("Journeyman");
  const [headcount, setHead] = useState(2);
  const [title, setTitle] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState(client.city);
  const [state, setStateField] = useState<State>(client.state);
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState("07:00");
  const [dur, setDur] = useState(14);
  const [supName, setSupName] = useState("");
  const [supPhone, setSupPhone] = useState("");
  const [osha, setOsha] = useState<"10" | "30" | "">("");
  const [gas, setGas] = useState(false);
  const [minYears, setMinYears] = useState<number | "">(3);
  const [bg, setBg] = useState(false);
  const [favFirst, setFavFirst] = useState(true);

  const billRate = useMemo(() => computeBillRate(trade, level, state, 4), [trade, level, state]);
  const dailyEstimate = billRate * 8 * headcount;

  const canSubmit = title && address && supName && supPhone;

  function submit() {
    const job = {
      id: uid("j"),
      clientId: cid,
      title,
      address,
      city,
      state,
      trade,
      experienceLevel: level,
      headcount,
      startDate,
      startTime,
      estDurationDays: dur,
      supervisorName: supName,
      supervisorPhone: supPhone,
      requirements: {
        osha: osha || undefined,
        gasPiping: gas || undefined,
        minYears: minYears === "" ? undefined : Number(minYears),
        backgroundCheck: bg || undefined,
      },
      billRate,
      status: "open" as const,
      createdAt: new Date().toISOString(),
    };
    setState((st) => ({
      ...st,
      jobs: [job, ...st.jobs],
      notifications: [
        {
          id: uid("n"),
          forRole: "admin",
          title: "New job submitted",
          body: `${client.companyName} — ${trade} ${level} × ${headcount} in ${city}, ${state}`,
          createdAt: new Date().toISOString(),
          read: false,
          link: `/admin/jobs/${job.id}`,
        },
        ...st.notifications,
      ],
    }));
    nav(`/portal/jobs/${job.id}`);
  }

  return (
    <div className="max-w-4xl">
      <SectionTitle title="Submit a job" subtitle="As easy as DoorDash. Only the info we need." />
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <div className="space-y-3">
              <div>
                <div className="label">Job title</div>
                <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Rooftop unit install" />
              </div>
              <div>
                <div className="label">Trade</div>
                <div className="grid grid-cols-4 gap-2">
                  {TRADES.map((t) => (
                    <button
                      key={t}
                      onClick={() => setTrade(t)}
                      className={`border rounded-lg px-3 py-2 text-sm ${trade === t ? "border-brand-500 bg-brand-50 text-brand-800" : "border-ink-200"}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <div className="label">Experience level</div>
                  <select className="input" value={level} onChange={(e) => setLevel(e.target.value as ExperienceLevel)}>
                    {LEVELS.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <div className="label">Headcount</div>
                  <input type="number" className="input" min={1} max={50} value={headcount} onChange={(e) => setHead(Number(e.target.value))} />
                </div>
                <div>
                  <div className="label">Duration (days)</div>
                  <input type="number" className="input" min={1} value={dur} onChange={(e) => setDur(Number(e.target.value))} />
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="font-semibold mb-2">Site</div>
            <div className="space-y-3">
              <div>
                <div className="label">Address</div>
                <input className="input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Commerce Way" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <div className="label">City</div>
                  <input className="input" value={city} onChange={(e) => setCity(e.target.value)} />
                </div>
                <div>
                  <div className="label">State</div>
                  <select className="input" value={state} onChange={(e) => setStateField(e.target.value as State)}>
                    {STATES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="label">Start date</div>
                  <input type="date" className="input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div>
                  <div className="label">Start time</div>
                  <input type="time" className="input" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="label">Supervisor / foreman name</div>
                  <input className="input" value={supName} onChange={(e) => setSupName(e.target.value)} />
                </div>
                <div>
                  <div className="label">Supervisor phone</div>
                  <input className="input" value={supPhone} onChange={(e) => setSupPhone(e.target.value)} placeholder="(555) 555-5555" />
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="font-semibold mb-2">Special requirements</div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="label">OSHA requirement</div>
                <div className="flex gap-2">
                  {(["", "10", "30"] as const).map((v) => (
                    <button key={v} onClick={() => setOsha(v)} className={`border rounded-lg px-3 py-2 text-sm ${osha === v ? "border-brand-500 bg-brand-50" : "border-ink-200"}`}>
                      {v === "" ? "Any" : `OSHA ${v}`}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="label">Minimum years</div>
                <input type="number" className="input" value={minYears as any} onChange={(e) => setMinYears(e.target.value === "" ? "" : Number(e.target.value))} />
              </div>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={gas} onChange={(e) => setGas(e.target.checked)} />
                Gas piping certification required
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={bg} onChange={(e) => setBg(e.target.checked)} />
                Background check required
              </label>
              <label className="flex items-center gap-2 col-span-2">
                <input type="checkbox" checked={favFirst} onChange={(e) => setFavFirst(e.target.checked)} />
                Offer to my favorited workers first
              </label>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="sticky top-20">
            <div className="text-xs uppercase font-medium text-ink-500">Instant quote</div>
            <div className="text-3xl font-bold mt-1">{money(billRate)}/hr</div>
            <div className="text-xs text-ink-500">Per worker · all-in bill rate</div>
            <div className="mt-3 border-t border-ink-100 pt-3 space-y-1.5 text-sm">
              <Row label="Workers" value={`${headcount} × ${level} ${trade}`} />
              <Row label="Daily estimate" value={`${money(dailyEstimate)} / 8h`} />
              <Row label="Weekly estimate" value={money(dailyEstimate * 5)} />
              <Row label="Bill rate basis" value="1.7× worker wage" />
            </div>
            <button className="btn-primary w-full mt-4" disabled={!canSubmit} onClick={submit}>
              <Icon.Send width={14} height={14} /> Submit job
            </button>
            <div className="text-[11px] text-ink-400 mt-2 text-center">
              A human reviews picks before invites go out.
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-ink-500">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
