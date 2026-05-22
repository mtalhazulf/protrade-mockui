import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { Icon } from "./icons";
import { RoleSwitcher } from "./RoleSwitcher";

interface NavItem {
  to: string;
  label: string;
  icon: keyof typeof Icon;
  badge?: number;
  end?: boolean;
}

export function DesktopShell({
  title,
  nav,
  topRight,
}: {
  title: string;
  nav: NavItem[];
  topRight?: ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-ink-50">
      <aside className="w-60 bg-white border-r border-ink-200 flex flex-col">
        <div className="px-5 py-4 border-b border-ink-100">
          <Link to="/" className="flex items-center gap-2">
            <Icon.Logo />
            <div>
              <div className="font-semibold tracking-tight">ProTrade</div>
              <div className="text-[10px] uppercase tracking-wider text-ink-400">
                {title}
              </div>
            </div>
          </Link>
        </div>
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {nav.map((n) => {
            const I = Icon[n.icon];
            return (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-brand-50 text-brand-700"
                      : "text-ink-700 hover:bg-ink-100"
                  }`
                }
              >
                <I width={16} height={16} />
                <span className="flex-1">{n.label}</span>
                {n.badge ? (
                  <span className="bg-brand-600 text-white text-[10px] font-semibold rounded-full px-1.5">
                    {n.badge}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </nav>
        <div className="border-t border-ink-100 p-3 text-[11px] text-ink-400">
          LocalStorage demo · all data in your browser
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-ink-200 flex items-center justify-between px-5 sticky top-0 z-30">
          <div className="text-sm text-ink-500">
            <BreadcrumbsFromNav nav={nav} />
          </div>
          <div className="flex items-center gap-3">
            {topRight}
            <RoleSwitcher />
          </div>
        </header>
        <main className="flex-1 px-6 py-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function BreadcrumbsFromNav({ nav }: { nav: NavItem[] }) {
  const loc = useLocation();
  const item =
    nav.find((n) => n.to !== "/" && loc.pathname.startsWith(n.to)) ||
    nav.find((n) => n.to === loc.pathname);
  return <span>{item ? item.label : "—"}</span>;
}

export function MobileShell({
  title,
  nav,
}: {
  title: string;
  nav: NavItem[];
}) {
  return (
    <div className="min-h-screen bg-ink-50 flex justify-center">
      <div className="w-full max-w-md bg-white shadow-2xl min-h-screen flex flex-col relative">
        <header className="h-14 bg-white border-b border-ink-100 flex items-center px-4 sticky top-0 z-30 gap-3">
          <Link to="/" className="flex items-center gap-2">
            <Icon.Logo />
            <span className="font-semibold tracking-tight">ProTrade</span>
          </Link>
          <div className="text-[10px] uppercase tracking-wide text-ink-400">{title}</div>
          <div className="flex-1" />
          <RoleSwitcher />
        </header>
        <main className="flex-1 overflow-y-auto pb-20">
          <Outlet />
        </main>
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-ink-100 grid grid-cols-5 z-30">
          {nav.slice(0, 5).map((n) => {
            const I = Icon[n.icon];
            return (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium ${
                    isActive ? "text-brand-700" : "text-ink-500"
                  }`
                }
              >
                <I width={20} height={20} />
                <span>{n.label}</span>
                {n.badge ? (
                  <span className="absolute -mt-7 ml-5 bg-red-500 text-white text-[9px] rounded-full px-1">
                    {n.badge}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
