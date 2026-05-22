import { Link, useNavigate } from "react-router-dom";
import { Icon } from "../components/icons";
import { useStore } from "../lib/store";
import type { Role } from "../lib/types";

const SURFACES: { id: Role; title: string; sub: string; path: string; icon: keyof typeof Icon; color: string }[] = [
  {
    id: "tradesperson",
    title: "Tradesperson",
    sub: "Mobile PWA — apply, onboard, accept jobs, track time",
    path: "/worker",
    icon: "Bolt",
    color: "from-brand-500 to-brand-700",
  },
  {
    id: "contractor",
    title: "Contractor",
    sub: "Web portal — submit jobs, manage roster, pay invoices",
    path: "/portal",
    icon: "Building",
    color: "from-emerald-500 to-emerald-700",
  },
  {
    id: "admin",
    title: "Admin / Internal",
    sub: "Dispatch, I-9 review, payroll, AR, accounts",
    path: "/admin",
    icon: "Shield",
    color: "from-ink-700 to-ink-900",
  },
  {
    id: "foreman",
    title: "Foreman",
    sub: "Approve worker hours from an SMS link — no install",
    path: "/foreman/demo",
    icon: "Phone",
    color: "from-amber-500 to-amber-700",
  },
];

export default function Landing() {
  const nav = useNavigate();
  const { setState, state } = useStore();
  return (
    <div className="min-h-screen bg-gradient-to-b from-ink-50 to-white">
      <div className="max-w-6xl mx-auto px-6 pt-10 pb-16">
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-2.5">
            <Icon.Logo />
            <span className="font-semibold tracking-tight text-lg">ProTrade</span>
            <span className="chip-gray ml-1">Mock UI</span>
          </div>
          <a
            href="https://github.com/mtalhazulf/protrade-mockui"
            className="text-xs text-ink-500 hover:text-ink-800"
          >
            v0.1 · LocalStorage demo
          </a>
        </div>

        <div className="max-w-3xl">
          <div className="chip-blue mb-4">Skilled Trades Staffing Platform</div>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.05]">
            Built like an agency.
            <br />
            Backed by the best tools.
          </h1>
          <p className="text-ink-500 mt-4 text-lg max-w-2xl">
            Pick a surface to explore. Every screen is wired to a single
            LocalStorage-backed dataset — submit a job in the portal and you'll
            see it in the admin dispatch console.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mt-10">
          {SURFACES.map((s) => {
            const I = Icon[s.icon];
            return (
              <button
                key={s.id}
                onClick={() => {
                  setState((st) => ({ ...st, currentRole: s.id }));
                  nav(s.path);
                }}
                className="group text-left card p-6 hover:border-brand-300 transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`h-11 w-11 rounded-xl bg-gradient-to-br ${s.color} text-white flex items-center justify-center`}
                  >
                    <I width={20} height={20} />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-base">{s.title}</div>
                    <div className="text-sm text-ink-500 mt-1">{s.sub}</div>
                  </div>
                  <Icon.ChevronRight className="text-ink-300 group-hover:text-brand-500" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-12 grid sm:grid-cols-3 gap-4">
          <SnapshotCard label="Workers" n={state.workers.length} hint="In the active pool" />
          <SnapshotCard label="Active jobs" n={state.jobs.filter((j) => j.status !== "completed" && j.status !== "cancelled").length} hint="Across NE states" />
          <SnapshotCard
            label="This week"
            n={state.payrollRuns[0]?.totalBilled ?? 0}
            hint="Estimated billed"
            money
          />
        </div>

        <div className="mt-10 text-xs text-ink-400 flex items-center gap-2">
          <span>Tip — open in a phone-sized window for the worker app feel.</span>
          <Link to="/admin/i9" className="text-brand-600 hover:underline">Jump to I-9 review →</Link>
        </div>
      </div>
    </div>
  );
}

function SnapshotCard({ label, n, hint, money }: { label: string; n: number; hint: string; money?: boolean }) {
  return (
    <div className="card p-5">
      <div className="text-xs uppercase tracking-wide text-ink-500">{label}</div>
      <div className="text-3xl font-semibold mt-1">
        {money ? `$${Math.round(n).toLocaleString()}` : n.toLocaleString()}
      </div>
      <div className="text-xs text-ink-400 mt-1">{hint}</div>
    </div>
  );
}
