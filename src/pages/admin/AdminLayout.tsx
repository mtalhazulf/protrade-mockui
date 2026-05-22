import { DesktopShell } from "../../components/Shell";
import { useAppState } from "../../lib/store";

export default function AdminLayout() {
  const s = useAppState();
  const i9Pending = s.workers.filter((w) => w.i9Status === "pending").length;
  const openJobs = s.jobs.filter((j) => j.status === "open" || j.status === "dispatching").length;
  return (
    <DesktopShell
      title="Internal suite"
      nav={[
        { to: "/admin", end: true, label: "Dashboard", icon: "Home" },
        { to: "/admin/jobs", label: "Jobs & dispatch", icon: "Briefcase", badge: openJobs },
        { to: "/admin/workers", label: "Workers", icon: "Users" },
        { to: "/admin/clients", label: "Clients", icon: "Building" },
        { to: "/admin/i9", label: "I-9 review", icon: "Shield", badge: i9Pending },
        { to: "/admin/payroll", label: "Payroll", icon: "Dollar" },
        { to: "/admin/ar", label: "AR & invoicing", icon: "Doc" },
        { to: "/admin/messages", label: "Messages", icon: "Chat" },
      ]}
    />
  );
}
