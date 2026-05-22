import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "../../components/icons";
import { Card, ProgressBar } from "../../components/ui";
import { useAppState, useStore } from "../../lib/store";
import { computePayRange } from "../../lib/billRate";
import type { Trade, ExperienceLevel, State } from "../../lib/types";

const TRADES: Trade[] = ["HVAC", "Sheet Metal", "Electrical", "Plumbing", "Welding", "Carpentry", "General Labor"];
const LEVELS: ExperienceLevel[] = ["Apprentice", "Journeyman", "Lead", "Foreman"];
const STATES: State[] = ["MA", "NH", "ME", "CT", "RI", "VT"];

const STEPS = [
  "How it works",
  "About you",
  "Experience",
  "Certifications",
  "I-9 docs",
  "Skills test",
  "Recruiter call",
  "Background & banking",
  "Identity",
  "Policies & safety",
  "Done",
];

export default function WorkerOnboarding() {
  const [step, setStep] = useState(0);
  const [trade, setTrade] = useState<Trade>("Sheet Metal");
  const [level, setLevel] = useState<ExperienceLevel>("Journeyman");
  const [state, setStateField] = useState<State>("MA");
  const [years, setYears] = useState(5);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [ssnLast4, setSsn] = useState("");
  const [oshaUploaded, setOsha] = useState(false);
  const [i9Uploaded, setI9] = useState(false);
  const [basicScore, setBasicScore] = useState<number | null>(null);
  const [callDate, setCallDate] = useState<string>("");
  const [agreedRate, setAgreedRate] = useState<number | null>(null);
  const [bgConsent, setBgConsent] = useState(false);
  const [bankLinked, setBankLinked] = useState(false);
  const [idConfirmed, setIdConfirmed] = useState(false);
  const [handbookAck, setHandbookAck] = useState(false);
  const [safetyDone, setSafetyDone] = useState(false);

  const range = computePayRange(trade, level, state, years);
  const { setState: setStore } = useStore();
  const s = useAppState();
  const nav = useNavigate();

  function finish() {
    const id = `w_${(s.workers.length + 1).toString().padStart(3, "0")}`;
    setStore((st) => ({
      ...st,
      workers: [
        ...st.workers,
        {
          id,
          firstName: first || "New",
          lastName: last || "Applicant",
          email,
          phone,
          city,
          state,
          trade,
          experienceLevel: level,
          yearsExperience: years,
          certifications: oshaUploaded
            ? [{ id: "c1", kind: "OSHA 10", fileName: "osha10.pdf", ocrConfidence: 96 }]
            : [],
          references: [],
          payRate: agreedRate ?? range.high,
          status: "ready",
          rating: 0,
          showUpRate: 100,
          certifiedPro: false,
          i9Status: "approved",
          i9Confidence: 95,
          i9DocList: "A",
          ssnLast4,
          bankLinked,
          handbookAck,
          safetyVideoDone: safetyDone,
          skillsBasicScore: basicScore ?? 0,
          policyAck: handbookAck,
          availability: { weekdays: [false, true, true, true, true, true, false] },
          referralCode: `${(first || "NW").slice(0, 2).toUpperCase()}${(st.workers.length + 1).toString().padStart(3, "0")}`,
          createdAt: new Date().toISOString(),
        },
      ],
      currentWorkerId: id,
    }));
    nav("/worker");
  }

  const total = STEPS.length;

  return (
    <div className="min-h-full bg-white">
      <div className="px-4 pt-4 pb-2 sticky top-0 bg-white z-10 border-b border-ink-100">
        <div className="flex items-center justify-between text-xs text-ink-500">
          <button onClick={() => (step === 0 ? nav("/worker") : setStep((s) => s - 1))} className="flex items-center gap-1">
            <Icon.ChevronLeft width={16} height={16} /> Back
          </button>
          <span>Step {step + 1} of {total}</span>
        </div>
        <div className="mt-2">
          <ProgressBar value={step + 1} max={total} />
        </div>
        <div className="mt-2 font-semibold">{STEPS[step]}</div>
      </div>

      <div className="p-4 space-y-4">
        {step === 0 && (
          <div className="space-y-4">
            <Card>
              <div className="font-semibold">ProTrade is built for trades</div>
              <div className="text-sm text-ink-500 mt-1">
                Apply once. Get matched to commercial jobs across New England. Verified pay, on-time invites, real reps available 24/7.
              </div>
            </Card>
            <div className="grid gap-2">
              <Feature title="Step 1 — Apply" body="Trade, skills, certs, references. Takes ~5 minutes." n="1" />
              <Feature title="Step 2 — Verify" body="I-9, identity, basic skills check, recruiter call." n="2" />
              <Feature title="Step 3 — Get to work" body="Accept invites with one tap, log time daily." n="3" />
            </div>
            <Card className="bg-emerald-50 border-emerald-200">
              <div className="text-sm">
                <div className="font-semibold text-emerald-900">Pay range previews</div>
                <div className="text-emerald-800 mt-0.5">${range.low.toFixed(0)}–${range.high.toFixed(0)}/hr for {level} {trade} in {state}.</div>
              </div>
            </Card>
            <button className="btn-primary w-full" onClick={() => setStep(1)}>
              Start application
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <div>
              <div className="label">First name</div>
              <input className="input" value={first} onChange={(e) => setFirst(e.target.value)} placeholder="Marcus" />
            </div>
            <div>
              <div className="label">Last name</div>
              <input className="input" value={last} onChange={(e) => setLast(e.target.value)} placeholder="Murphy" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="label">City</div>
                <input className="input" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Boston" />
              </div>
              <div>
                <div className="label">State</div>
                <select className="input" value={state} onChange={(e) => setStateField(e.target.value as State)}>
                  {STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div>
              <div className="label">Phone</div>
              <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(617) 555-0142" />
            </div>
            <div>
              <div className="label">Email</div>
              <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
            </div>
            <button className="btn-primary w-full" onClick={() => setStep(2)}>Continue</button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <div>
              <div className="label">Primary trade</div>
              <div className="grid grid-cols-2 gap-2">
                {TRADES.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTrade(t)}
                    className={`border rounded-lg px-3 py-2.5 text-sm text-left ${
                      trade === t ? "border-brand-500 bg-brand-50 text-brand-800" : "border-ink-200"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="label">Experience level</div>
              <div className="grid grid-cols-2 gap-2">
                {LEVELS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setLevel(t)}
                    className={`border rounded-lg px-3 py-2.5 text-sm ${
                      level === t ? "border-brand-500 bg-brand-50 text-brand-800" : "border-ink-200"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="label">Years of experience: <span className="font-semibold text-ink-900">{years}</span></div>
              <input type="range" min={0} max={25} value={years} onChange={(e) => setYears(Number(e.target.value))} className="w-full" />
            </div>
            <Card className="bg-emerald-50 border-emerald-200">
              <div className="text-xs text-emerald-700 uppercase font-medium">Estimated pay range</div>
              <div className="text-2xl font-bold text-emerald-900">
                ${range.low.toFixed(0)}–${range.high.toFixed(0)}/hr
              </div>
              <div className="text-xs text-emerald-700">Final rate confirmed on the recruiter call.</div>
            </Card>
            <button className="btn-primary w-full" onClick={() => setStep(3)}>Continue</button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <div className="text-sm text-ink-500">Upload your certifications. We'll scan them with OCR — you can confirm extracted details next.</div>
            <UploadBox label="OSHA 10" hint="Required for most sites" done={oshaUploaded} onClick={() => setOsha(true)} />
            <UploadBox label="OSHA 30" hint="Bonus" done={false} onClick={() => alert("(demo) skipped")} />
            {trade === "HVAC" && (
              <UploadBox label="EPA 608" hint="HVAC refrigerants" done={false} onClick={() => alert("(demo) skipped")} />
            )}
            {oshaUploaded && (
              <Card className="border-emerald-200 bg-emerald-50">
                <div className="text-xs text-emerald-700 uppercase font-medium">OCR detected</div>
                <div className="text-sm mt-1">OSHA 10 · Issued 2023-04 · 96% confidence</div>
              </Card>
            )}
            <button className="btn-primary w-full" onClick={() => setStep(4)} disabled={!oshaUploaded}>
              Continue
            </button>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3">
            <div className="text-sm text-ink-500">
              Upload your I-9 documents now, before pay rate is set. We use this in the standard I-9 pattern (List A, or List B + C).
            </div>
            <UploadBox label="List A — Passport" hint="One option" done={i9Uploaded} onClick={() => setI9(true)} />
            <UploadBox label="List B + C — Driver's License + Social Security card" hint="Alternative" done={false} onClick={() => alert("(demo) one path is enough")} />
            <div>
              <div className="label">SSN (last 4)</div>
              <input className="input" value={ssnLast4} maxLength={4} onChange={(e) => setSsn(e.target.value.replace(/\D/g, ""))} placeholder="1234" />
            </div>
            <Card className="bg-amber-50 border-amber-200">
              <div className="text-xs text-amber-800">
                Stored securely. Reviewed by a human before approval — automation never auto-approves I-9s.
              </div>
            </Card>
            <button className="btn-primary w-full" onClick={() => setStep(5)} disabled={!i9Uploaded || ssnLast4.length !== 4}>
              Continue
            </button>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3">
            <div className="text-sm text-ink-500">A short required test. Optional advanced tests can unlock higher pay.</div>
            {basicScore == null ? (
              <Card>
                <div className="font-semibold">Basic safety + trade knowledge (10 questions)</div>
                <div className="text-sm text-ink-500 mt-1">5–8 minutes.</div>
                <button
                  className="btn-primary mt-3"
                  onClick={() => {
                    const score = 75 + Math.floor(Math.random() * 25);
                    setBasicScore(score);
                  }}
                >
                  Start test
                </button>
              </Card>
            ) : (
              <Card className="border-emerald-200 bg-emerald-50">
                <div className="text-xs uppercase text-emerald-700 font-medium">Result</div>
                <div className="text-2xl font-bold text-emerald-900">{basicScore}%</div>
                <div className="text-sm text-emerald-800">Passed. Recruiter will see this before your call.</div>
              </Card>
            )}
            <Card>
              <div className="font-semibold flex items-center gap-2">Advanced HVAC test <span className="chip-amber">+$2/hr potential</span></div>
              <div className="text-sm text-ink-500 mt-1">25 questions, ~20 minutes.</div>
              <button className="btn-secondary mt-3" disabled>Take later</button>
            </Card>
            <button className="btn-primary w-full" onClick={() => setStep(6)} disabled={basicScore == null}>
              Continue
            </button>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-3">
            <div className="text-sm text-ink-500">Pick a 15-minute slot with a recruiter. We pre-compute your rate range; the call confirms the final number.</div>
            <Card>
              <div className="text-xs uppercase text-ink-500 font-medium">Suggested rate</div>
              <div className="text-xl font-semibold">${range.low.toFixed(0)} – ${range.high.toFixed(0)}/hr</div>
              <div className="text-xs text-ink-500 mt-0.5">Based on trade, level, state, and test score.</div>
            </Card>
            <div className="grid grid-cols-2 gap-2">
              {["Tomorrow 9:00am", "Tomorrow 1:30pm", "Tomorrow 4:00pm", "Thu 10:00am"].map((s) => (
                <button key={s}
                  onClick={() => setCallDate(s)}
                  className={`border rounded-lg px-3 py-2.5 text-sm ${callDate === s ? "border-brand-500 bg-brand-50 text-brand-800" : "border-ink-200"}`}>
                  {s}
                </button>
              ))}
            </div>
            {callDate && (
              <Card className="bg-brand-50 border-brand-200">
                <div className="text-sm font-medium">Booked: {callDate}</div>
                <div className="mt-3">
                  <div className="label">Once on the call, agree to a rate:</div>
                  <div className="grid grid-cols-3 gap-2">
                    {[range.low, (range.low + range.high) / 2, range.high].map((r, i) => (
                      <button key={i}
                        onClick={() => setAgreedRate(r)}
                        className={`border rounded-lg px-2 py-2 text-sm ${agreedRate === r ? "border-brand-500 bg-brand-50 text-brand-800" : "border-ink-200 bg-white"}`}>
                        ${r.toFixed(0)}/hr
                      </button>
                    ))}
                  </div>
                </div>
              </Card>
            )}
            <button className="btn-primary w-full" onClick={() => setStep(7)} disabled={agreedRate == null}>
              Continue
            </button>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-3">
            <Card>
              <div className="font-semibold">Background check</div>
              <div className="text-xs text-ink-500 mt-0.5">Standard pre-employment screening via our partner.</div>
              <label className="flex items-center gap-2 mt-3 text-sm">
                <input type="checkbox" checked={bgConsent} onChange={(e) => setBgConsent(e.target.checked)} />
                I consent to the background check.
              </label>
            </Card>
            <Card>
              <div className="font-semibold">Direct deposit</div>
              <div className="text-xs text-ink-500 mt-0.5">Banking handled by our payroll provider (Plaid-style flow).</div>
              <button className="btn-secondary mt-3" onClick={() => setBankLinked(true)} disabled={bankLinked}>
                {bankLinked ? "✓ Bank linked" : "Link bank account"}
              </button>
            </Card>
            <button className="btn-primary w-full" onClick={() => setStep(8)} disabled={!bgConsent || !bankLinked}>
              Continue
            </button>
          </div>
        )}

        {step === 8 && (
          <div className="space-y-3">
            <div className="text-sm text-ink-500">Identity check — selfie + ID. (Persona / ID.me pattern.)</div>
            <Card className="text-center py-8">
              <div className="mx-auto h-20 w-20 rounded-full bg-ink-100 flex items-center justify-center">
                <Icon.Users width={32} height={32} />
              </div>
              <div className="mt-3 text-sm">
                {idConfirmed ? "✓ Match confirmed (99.2%)" : "Tap to take selfie + scan ID"}
              </div>
              <button className="btn-primary mt-3" onClick={() => setIdConfirmed(true)}>
                {idConfirmed ? "Done" : "Run identity check"}
              </button>
            </Card>
            <button className="btn-primary w-full" onClick={() => setStep(9)} disabled={!idConfirmed}>Continue</button>
          </div>
        )}

        {step === 9 && (
          <div className="space-y-3">
            <Card>
              <div className="font-semibold">Handbook & policies</div>
              <div className="text-xs text-ink-500 mt-0.5">
                Read the policies including the no-show / no-call policy: one breach ends assignment.
              </div>
              <label className="flex items-center gap-2 mt-3 text-sm">
                <input type="checkbox" checked={handbookAck} onChange={(e) => setHandbookAck(e.target.checked)} />
                I have read and agree to the handbook and policies.
              </label>
            </Card>
            <Card>
              <div className="font-semibold">Safety video (8 min)</div>
              <button className="btn-secondary mt-3" onClick={() => setSafetyDone(true)}>
                {safetyDone ? "✓ Watched" : "▶ Watch now"}
              </button>
            </Card>
            <Card>
              <div className="font-semibold">Benefits overview</div>
              <div className="text-xs text-ink-500 mt-0.5">PTO accrues at 1 hour per 30 hours worked. Health benefits available after 90 days.</div>
            </Card>
            <button className="btn-primary w-full" onClick={() => setStep(10)} disabled={!handbookAck || !safetyDone}>
              Continue
            </button>
          </div>
        )}

        {step === 10 && (
          <div className="space-y-3">
            <Card className="text-center py-8 bg-emerald-50 border-emerald-200">
              <div className="mx-auto h-14 w-14 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                <Icon.Check width={28} height={28} />
              </div>
              <div className="mt-3 font-semibold">You're ready to work</div>
              <div className="text-sm text-emerald-800 mt-1">
                We'll text and notify you the moment a matching invite is sent.
              </div>
            </Card>
            <button className="btn-primary w-full" onClick={finish}>
              Go to my dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Feature({ title, body, n }: { title: string; body: string; n: string }) {
  return (
    <div className="flex items-start gap-3 card p-4">
      <div className="h-8 w-8 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center font-semibold">{n}</div>
      <div>
        <div className="font-medium text-sm">{title}</div>
        <div className="text-xs text-ink-500 mt-0.5">{body}</div>
      </div>
    </div>
  );
}

function UploadBox({ label, hint, done, onClick }: { label: string; hint: string; done: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className={`w-full text-left border-2 border-dashed rounded-xl px-4 py-3 flex items-center gap-3 ${
        done ? "border-emerald-300 bg-emerald-50" : "border-ink-200 hover:border-brand-300 bg-white"
      }`}>
      <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${done ? "bg-emerald-600 text-white" : "bg-ink-100 text-ink-500"}`}>
        {done ? <Icon.Check /> : <Icon.Upload />}
      </div>
      <div className="flex-1">
        <div className="font-medium text-sm">{label}</div>
        <div className="text-xs text-ink-500">{done ? "Uploaded · scanning…" : hint}</div>
      </div>
    </button>
  );
}
