import { useMemo, useState } from "react";
import { Avatar, Card, SectionTitle } from "../../components/ui";
import { Icon } from "../../components/icons";
import { useAppState, useStore, uid } from "../../lib/store";
import { relTime } from "../../lib/format";

export default function AdminMessages() {
  const s = useAppState();
  const { setState } = useStore();
  const [activeId, setActiveId] = useState<string>(s.threads[0]?.id ?? "");
  const [text, setText] = useState("");

  const messages = useMemo(
    () => s.messages.filter((m) => m.threadId === activeId).sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [s.messages, activeId]
  );

  function send() {
    if (!text.trim() || !activeId) return;
    setState((st) => ({
      ...st,
      messages: [
        ...st.messages,
        {
          id: uid("m"),
          threadId: activeId,
          fromRole: "admin",
          fromName: "Matthew (account manager)",
          body: text.trim(),
          createdAt: new Date().toISOString(),
        },
      ],
      threads: st.threads.map((t) => (t.id === activeId ? { ...t, lastUpdated: new Date().toISOString() } : t)),
    }));
    setText("");
  }

  function sendProfile() {
    if (!activeId) return;
    const w = s.workers.find((w) => w.certifiedPro)!;
    setState((st) => ({
      ...st,
      messages: [
        ...st.messages,
        {
          id: uid("m"),
          threadId: activeId,
          fromRole: "admin",
          fromName: "Matthew (account manager)",
          body: `Here's a candidate profile: ${w.firstName} ${w.lastName} — ${w.yearsExperience}y ${w.trade}, ${w.rating.toFixed(1)}★, ${w.showUpRate}% on-time.`,
          createdAt: new Date().toISOString(),
          action: { kind: "send-profile", payload: { workerId: w.id } },
        },
      ],
    }));
  }

  return (
    <div className="grid grid-cols-3 gap-4 h-[calc(100vh-130px)]">
      <Card padded={false} className="overflow-hidden flex flex-col">
        <SectionTitle title="Threads" />
        <div className="flex-1 overflow-y-auto -mx-5 -mb-5">
          {s.threads.length === 0 && <div className="p-4 text-sm text-ink-500">No threads.</div>}
          {s.threads.map((t) => {
            const c = t.clientId ? s.clients.find((c) => c.id === t.clientId) : null;
            const w = t.workerId ? s.workers.find((w) => w.id === t.workerId) : null;
            return (
              <button key={t.id} onClick={() => setActiveId(t.id)}
                className={`w-full text-left px-5 py-3 border-b border-ink-50 hover:bg-ink-50 ${activeId === t.id ? "bg-brand-50" : ""}`}>
                <div className="flex items-center gap-2">
                  <Avatar name={c?.companyName ?? w?.firstName ?? "?"} size={28} />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{t.subject}</div>
                    <div className="text-xs text-ink-500 truncate">{c?.companyName ?? `${w?.firstName} ${w?.lastName}`}</div>
                  </div>
                  <div className="text-[10px] text-ink-400">{relTime(t.lastUpdated)}</div>
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      <Card padded={false} className="col-span-2 flex flex-col overflow-hidden">
        {activeId && (
          <>
            <div className="px-4 py-3 border-b border-ink-100 flex items-center justify-between">
              <div className="font-semibold">{s.threads.find((t) => t.id === activeId)?.subject}</div>
              <button onClick={sendProfile} className="btn-secondary text-xs">
                <Icon.Send width={12} height={12} /> Send candidate profile
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-ink-50">
              {messages.map((m) => (
                <div key={m.id} className={`flex gap-2 ${m.fromRole === "admin" ? "justify-end" : ""}`}>
                  {m.fromRole !== "admin" && <Avatar name={m.fromName} size={32} />}
                  <div className={`max-w-[70%] rounded-2xl px-3 py-2 ${m.fromRole === "admin" ? "bg-brand-600 text-white" : "bg-white border border-ink-200"}`}>
                    <div className="text-xs font-medium opacity-80">{m.fromName}</div>
                    <div className="text-sm">{m.body}</div>
                    {m.action && <span className="chip-amber mt-1 inline-block">action: {m.action.kind}</span>}
                    <div className={`text-[10px] mt-1 ${m.fromRole === "admin" ? "text-brand-100" : "text-ink-500"}`}>{relTime(m.createdAt)}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-ink-100 p-3 flex gap-2">
              <input className="input flex-1" value={text} onChange={(e) => setText(e.target.value)} placeholder="Reply to client…" onKeyDown={(e) => e.key === "Enter" && send()} />
              <button className="btn-primary" onClick={send}><Icon.Send width={14} height={14} /></button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
