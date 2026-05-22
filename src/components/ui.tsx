import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <div className={`card ${padded ? "p-5" : ""} ${className}`}>{children}</div>
  );
}

export function SectionTitle({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between mb-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        {subtitle && <p className="text-sm text-ink-500 mt-0.5">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: "default" | "good" | "warn" | "bad";
}) {
  const toneClasses =
    tone === "good"
      ? "text-emerald-700"
      : tone === "warn"
      ? "text-amber-700"
      : tone === "bad"
      ? "text-red-700"
      : "text-ink-900";
  return (
    <Card className="flex flex-col gap-1">
      <div className="text-xs uppercase font-medium text-ink-500 tracking-wide">
        {label}
      </div>
      <div className={`text-2xl font-semibold ${toneClasses}`}>{value}</div>
      {hint && <div className="text-xs text-ink-500">{hint}</div>}
    </Card>
  );
}

export function Empty({
  title,
  body,
  cta,
}: {
  title: string;
  body?: string;
  cta?: ReactNode;
}) {
  return (
    <div className="card p-10 text-center">
      <div className="mx-auto h-12 w-12 rounded-full bg-ink-100 flex items-center justify-center text-ink-400">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v5M12 16h.01" strokeLinecap="round" />
        </svg>
      </div>
      <div className="mt-3 font-medium">{title}</div>
      {body && <div className="text-sm text-ink-500 mt-1">{body}</div>}
      {cta && <div className="mt-4">{cta}</div>}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  if (!open) return null;
  const w =
    size === "sm" ? "max-w-md" : size === "md" ? "max-w-xl" : size === "lg" ? "max-w-3xl" : "max-w-5xl";
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink-900/50 backdrop-blur-sm p-0 sm:p-4">
      <div className={`bg-white w-full ${w} rounded-t-2xl sm:rounded-2xl shadow-2xl border border-ink-200 max-h-[92vh] flex flex-col`}>
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-ink-100">
          <h3 className="font-semibold">{title}</h3>
          <button onClick={onClose} className="text-ink-400 hover:text-ink-700 text-xl leading-none">×</button>
        </div>
        <div className="px-5 py-4 overflow-y-auto">{children}</div>
        {footer && <div className="px-5 py-3 border-t border-ink-100 bg-ink-50/60 rounded-b-2xl">{footer}</div>}
      </div>
    </div>
  );
}

export function ProgressBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="h-1.5 w-full bg-ink-100 rounded-full overflow-hidden">
      <div className="h-full bg-brand-600 rounded-full transition-all" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const hue = Array.from(name).reduce((s, c) => s + c.charCodeAt(0), 0) % 360;
  return (
    <div
      className="rounded-full flex items-center justify-center font-medium text-white shrink-0"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, hsl(${hue} 70% 50%), hsl(${(hue + 40) % 360} 70% 40%))`,
        fontSize: size * 0.38,
      }}
    >
      {initials}
    </div>
  );
}

export function ScoreDot({ score }: { score: number }) {
  const color =
    score >= 9 ? "bg-emerald-500" : score >= 7 ? "bg-brand-500" : score >= 5 ? "bg-amber-500" : "bg-red-500";
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
      <span className={`h-2 w-2 rounded-full ${color}`} />
      {score}/10
    </span>
  );
}

export function Badge({ tone = "gray", children }: { tone?: "blue" | "green" | "amber" | "red" | "gray"; children: ReactNode }) {
  const cls = {
    blue: "chip-blue",
    green: "chip-green",
    amber: "chip-amber",
    red: "chip-red",
    gray: "chip-gray",
  }[tone];
  return <span className={cls}>{children}</span>;
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, "blue" | "green" | "amber" | "red" | "gray"> = {
    open: "blue",
    dispatching: "amber",
    filled: "green",
    "in-progress": "green",
    completed: "gray",
    cancelled: "red",
    draft: "gray",
    submitted: "amber",
    "foreman-approved": "blue",
    paid: "green",
    rejected: "red",
    sent: "blue",
    factored: "blue",
    disputed: "red",
    review: "amber",
    "signed-off": "green",
    applicant: "amber",
    screening: "amber",
    "i9-pending": "amber",
    ready: "green",
    assigned: "blue",
    inactive: "gray",
    removed: "red",
    invited: "amber",
    accepted: "green",
    declined: "red",
    "auto-assigned": "blue",
    approved: "green",
    pending: "amber",
  };
  return <Badge tone={map[status] || "gray"}>{status.replace(/-/g, " ")}</Badge>;
}
