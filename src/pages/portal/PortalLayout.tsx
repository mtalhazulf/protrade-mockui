import { DesktopShell } from "../../components/Shell";
import { useAppState } from "../../lib/store";

export default function PortalLayout() {
  const s = useAppState();
  const cid = s.currentClientId ?? s.clients[0]?.id;
  const openInv = s.invoices.filter((i) => i.clientId === cid && i.status !== "paid").length;
  return (
    <DesktopShell
      title="Contractor portal"
      nav={[
        { to: "/portal", end: true, label: "Dashboard", icon: "Home" },
        { to: "/portal/jobs/new", label: "Submit a job", icon: "Plus" },
        { to: "/portal/jobs", label: "Jobs & roster", icon: "Briefcase" },
        { to: "/portal/invoices", label: "Invoices", icon: "Dollar", badge: openInv },
        { to: "/portal/documents", label: "Documents", icon: "Doc" },
        { to: "/portal/messages", label: "Messages", icon: "Chat" },
      ]}
    />
  );
}
