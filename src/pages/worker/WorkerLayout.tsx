import { MobileShell } from "../../components/Shell";
import { useAppState } from "../../lib/store";

export default function WorkerLayout() {
  const s = useAppState();
  const me = s.workers.find((w) => w.id === s.currentWorkerId);
  const invitesCount = me ? s.assignments.filter((a) => a.workerId === me.id && a.state === "invited").length : 0;
  const messagesCount = s.notifications.filter((n) => n.forRole === "tradesperson" && !n.read).length;
  return (
    <MobileShell
      title="Worker"
      nav={[
        { to: "/worker", end: true, label: "Home", icon: "Home" },
        { to: "/worker/invites", label: "Invites", icon: "Bell", badge: invitesCount },
        { to: "/worker/time", label: "Time", icon: "Clock" },
        { to: "/worker/messages", label: "Messages", icon: "Chat", badge: messagesCount },
        { to: "/worker/profile", label: "Profile", icon: "Users" },
      ]}
    />
  );
}
