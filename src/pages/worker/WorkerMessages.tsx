import { useState } from "react";
import { Icon } from "../../components/icons";
import { Avatar, Card } from "../../components/ui";
import { useAppState, useStore, uid } from "../../lib/store";
import { relTime } from "../../lib/format";

export default function WorkerMessages() {
  const s = useAppState();
  const { setState } = useStore();
  const [text, setText] = useState("");
  const me = s.workers.find((w) => w.id === s.currentWorkerId) ?? s.workers[10];

  const threadId = `worker_${me.id}`;
  const thread = s.threads.find((t) => t.id === threadId);
  const messages = s.messages
    .filter((m) => m.threadId === threadId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  function ensureThread() {
    if (!thread) {
      setState((st) => ({
        ...st,
        threads: [
          ...st.threads,
          {
            id: threadId,
            workerId: me.id,
            subject: "Your ProTrade rep",
            participants: ["tradesperson", "admin"],
            lastUpdated: new Date().toISOString(),
          },
        ],
        messages: [
          ...st.messages,
          {
            id: uid("m"),
            threadId,
            fromRole: "admin",
            fromName: "Ed (Recruiter)",
            body: `Hey ${me.firstName} — welcome aboard. I'm your rep. Text me anytime, day or night.`,
            createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
          },
        ],
      }));
    }
  }

  function send() {
    if (!text.trim()) return;
    ensureThread();
    setState((st) => ({
      ...st,
      messages: [
        ...st.messages,
        {
          id: uid("m"),
          threadId,
          fromRole: "tradesperson",
          fromName: `${me.firstName} ${me.lastName}`,
          body: text.trim(),
          createdAt: new Date().toISOString(),
        },
      ],
    }));
    setText("");
    setTimeout(() => {
      setState((st) => ({
        ...st,
        messages: [
          ...st.messages,
          {
            id: uid("m"),
            threadId,
            fromRole: "admin",
            fromName: "Ed (Recruiter)",
            body: "Got it — I'm on it. Will get back to you in a few minutes.",
            createdAt: new Date().toISOString(),
          },
        ],
      }));
    }, 900);
  }

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center gap-3">
        <Avatar name="Ed Coordinator" />
        <div className="flex-1">
          <div className="font-semibold">Your rep · Ed</div>
          <div className="text-xs text-emerald-700 flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> available 24/7
          </div>
        </div>
        <button className="btn-secondary text-xs">
          <Icon.Phone width={14} height={14} /> Call
        </button>
      </div>

      {(messages.length === 0) && (
        <Card>
          <div className="text-sm text-ink-500">No messages yet — say hi to start the thread.</div>
        </Card>
      )}

      <div className="space-y-2">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.fromRole === "tradesperson" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
              m.fromRole === "tradesperson" ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-900"
            }`}>
              <div>{m.body}</div>
              <div className={`text-[10px] mt-1 ${m.fromRole === "tradesperson" ? "text-brand-100" : "text-ink-500"}`}>
                {relTime(m.createdAt)}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="sticky bottom-0 bg-white pt-2 -mx-4 px-4 pb-2 border-t border-ink-100">
        <div className="flex gap-2">
          <input
            className="input flex-1"
            placeholder="Type a message…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
          />
          <button className="btn-primary" onClick={send}>
            <Icon.Send width={16} height={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
