import { useNavigate } from "react-router-dom";
import { useStore } from "../lib/store";
import type { Role } from "../lib/types";
import { Icon } from "./icons";

const ROLES: { id: Role; label: string; path: string; sub: string }[] = [
  { id: "tradesperson", label: "Tradesperson", path: "/worker", sub: "Mobile PWA" },
  { id: "contractor", label: "Contractor", path: "/portal", sub: "Web portal" },
  { id: "admin", label: "Admin", path: "/admin", sub: "Internal suite" },
  { id: "foreman", label: "Foreman", path: "/foreman/demo", sub: "SMS link" },
];

export function RoleSwitcher() {
  const { state, setState, reset } = useStore();
  const nav = useNavigate();
  return (
    <div className="flex items-center gap-2">
      <div className="hidden sm:flex items-center gap-1 bg-ink-100 rounded-lg p-1">
        {ROLES.map((r) => (
          <button
            key={r.id}
            onClick={() => {
              setState((s) => ({ ...s, currentRole: r.id }));
              nav(r.path);
            }}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              state.currentRole === r.id
                ? "bg-white text-brand-700 shadow-sm"
                : "text-ink-600 hover:text-ink-900"
            }`}
            title={r.sub}
          >
            {r.label}
          </button>
        ))}
      </div>
      <button
        onClick={() => {
          if (confirm("Reset all data and reload seed?")) {
            reset();
            nav("/");
          }
        }}
        className="btn-ghost text-xs"
        title="Reset mock data"
      >
        <Icon.Refresh width={14} height={14} /> Reset
      </button>
    </div>
  );
}
