import { useMemo, useState } from "react";
import { Avatar, Card } from "../../components/ui";
import { Icon } from "../../components/icons";
import { useAppState, useStore, uid } from "../../lib/store";
import { relTime } from "../../lib/format";

export default function PortalMessages() {
  const s = useAppState();
  const { setState } = useStore();
  const cid = s.currentClientId ?? s.clients[0]?.id;
  const myThreads = s.threads.filter((t) => t.clientId === cid);
  const [activeId, setActiveId] = useState<string>(myThreads[0]?.id ?? "");
  const [text, setText] = useState("");
  const [actionOpen, setActionOpen] = useState(false);

  const messages = useMemo(
    () => s.messages.filter((m) => m.threadId === activeId).sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [s.messages, activeId]
  );
  const thread = s.threads.find((t) => t.id === activeId);
  const job = thread?.jobId ? s.jobs.find((j) => j.id === thread.jobId) : null;

  function newThread() {
    const id = uid("th");
    const job = s.jobs.find((j) => j.clientId === cid);
    setState((st) => ({
      ...st,
      threads: [
        { id, clientId: cid, jobId: job?.id, subject: job ? `Re: ${job.title}` : "New thread", participants: ["contractor", "admin"], lastUpdated: new Date().toISOString() },
        ...st.threads,
      ],
    }));
    setActiveId(id);
  }

  function send(action?: { kind: "remove-worker" | "request-more"; payload?: any }) {
    if (!activeId) return;
    if (!text.trim() && !action) return;
    const client = s.clients.find((c) => c.id === cid)!;
    setState((st) => ({
      ...st,
      messages: [
        ...st.messages,
        {
          id: uid("m"),
          threadId: activeId,
          fromRole: "contractor",
          fromName: client.contactName,
          body: text.trim() || (action?.kind === "request-more" ? `Need ${action.payload?.headcount ?? 1} more workers, same shift.` : "Please remove a worker."),
          createdAt: new Date().toISOString(),
          action,
        },
      ],
      threads: st.threads.map((t) => (t.id === activeId ? { ...t, lastUpdated: new Date().toISOString() } : t)),
    }));
    setText("");
    setActionOpen(false);
    setTimeout(() => {
      setState((st) => ({
        ...st,
        messages: [
          ...st.messages,
          {
            id: uid("m"),
            threadId: activeId,
            fromRole: "admin",
            fromName: "Matthew (account manager)",
            body: "Got it — reviewing now. Will send picks for your approval shortly.",
            createdAt: new Date().toISOString(),
          },
        ],
      }));
    }, 800);
  }

  return (
    <div className="grid grid-cols-3 gap-4 h-[calc(100vh-130px)]">
      <Card padded={false} className="overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-ink-100 flex items-center justify-between">
          <div className="font-semibold">Threads</div>
          <button className="btn-ghost text-xs" onClick={newThread}><Icon.Plus width={14} height={14} /> New</button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {myThreads.length === 0 && (
            <div className="p-4 text-sm text-ink-500">No threads yet.</div>
          )}
          {myThreads.map((t) => {
            const job = t.jobId ? s.jobs.find((j) => j.id === t.jobId) : null;
            return (
              <button
                key={t.id}
                onClick={() => setActiveId(t.id)}
                className={`w-full text-left px-4 py-3 border-b border-ink-50 hover:bg-ink-50 ${activeId === t.id ? "bg-brand-50" : ""}`}
              >
                <div className="font-medium text-sm truncate">{t.subject}</div>
                <div className="text-xs text-ink-500 truncate">{job?.title ?? "—"}</div>
                <div className="text-[10px] text-ink-400 mt-0.5">{relTime(t.lastUpdated)}</div>
              </button>
            );
          })}
        </div>
      </Card>

      <Card padded={false} className="col-span-2 flex flex-col overflow-hidden">
        {thread ? (
          <>
            <div className="px-4 py-3 border-b border-ink-100">
              <div className="font-semibold">{thread.subject}</div>
              {job && <div className="text-xs text-ink-500">{job.title} · {job.city}, {job.state}</div>}
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-ink-50">
              {messages.map((m) => (
                <div key={m.id} className={`flex gap-2 ${m.fromRole === "contractor" ? "justify-end" : ""}`}>
                  {m.fromRole !== "contractor" && <Avatar name={m.fromName} size={32} />}
                  <div className={`max-w-[70%] rounded-2xl px-3 py-2 ${m.fromRole === "contractor" ? "bg-brand-600 text-white" : "bg-white border border-ink-200"}`}>
                    <div className="text-xs font-medium opacity-80">{m.fromName}</div>
                    <div className="text-sm">{m.body}</div>
                    {m.action && (
                      <span className="chip-amber mt-1 inline-block">action: {m.action.kind}</span>
                    )}
                    <div className={`text-[10px] mt-1 ${m.fromRole === "contractor" ? "text-brand-100" : "text-ink-500"}`}>{relTime(m.createdAt)}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-ink-100 p-3">
              {actionOpen && (
                <div className="flex items-center gap-2 mb-2 bg-amber-50 border border-amber-200 rounded-lg p-2 text-sm">
                  <Icon.Spark width={14} height={14} className="text-amber-600" />
                  <span>Action bar — picks reviewed by a human before invites.</span>
                  <button className="btn-ghost text-xs" onClick={() => send({ kind: "request-more", payload: { headcount: 1 } })}>+1 more</button>
                  <button className="btn-ghost text-xs" onClick={() => send({ kind: "request-more", payload: { headcount: 2 } })}>+2 more</button>
                  <button className="btn-ghost text-xs" onClick={() => send({ kind: "remove-worker" })}>Remove worker</button>
                </div>
              )}
              <div className="flex gap-2">
                <button className="btn-secondary" onClick={() => setActionOpen((o) => !o)}>
                  <Icon.Bolt width={14} height={14} /> Actions
                </button>
                <input
                  className="input flex-1"
                  placeholder="Message about a specific job…"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && send()}
                />
                <button className="btn-primary" onClick={() => send()}><Icon.Send width={14} height={14} /></button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-ink-500 text-sm">
            Select or start a thread.
          </div>
        )}
      </Card>
    </div>
  );
}
