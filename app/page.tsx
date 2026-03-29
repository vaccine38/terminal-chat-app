"use client";

import { useState, useRef, useEffect } from "react";

type Message = { role: "user" | "assistant"; content: string; responseMs?: number };

const MAX_LENGTH = parseInt(process.env.NEXT_PUBLIC_MAX_MESSAGE_LENGTH ?? "2000", 10);

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    const updated: Message[] = [...messages, { role: "user", content: text }];
    setMessages(updated);
    setInput("");
    setLoading(true);

    const start = Date.now();
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      const responseMs = Date.now() - start;
      setMessages([
        ...updated,
        { role: "assistant", content: data.reply ?? data.error ?? "Error", responseMs },
      ]);
    } catch {
      setMessages([
        ...updated,
        { role: "assistant", content: "Failed to reach the server." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  function formatTime(ms: number) {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${Math.floor(ms / 60000)}m ${((ms % 60000) / 1000).toFixed(0)}s`;
  }

  return (
    <div className="scanlines flex flex-col h-screen overflow-hidden bg-[#0a0a0a] text-[#e0e0e0] font-mono">
      {/* Header — system status bar */}
      <header className="border-b-2 border-[#00ff41] px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-[#00ff41] text-xs tracking-widest font-bold">[ TERMINAL ]</span>
          <span className="text-[#444444] text-xs">//</span>
          <span className="text-[#e0e0e0] text-xs tracking-wide">CHAT INTERFACE v1.0</span>
        </div>
        <div className="flex items-center gap-6 text-xs text-[#444444]">
          <span>ENGINE: <span className="text-[#00ff41]">GROQ</span></span>
          <span>STATUS: <span className="text-[#00ff41]">ONLINE</span></span>
        </div>
      </header>

      {/* Messages */}
      <div className="terminal-scroll flex-1 overflow-y-auto px-6 py-4 space-y-3">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-[#444444] text-xs tracking-wider">
            <span>{">"} AWAITING INPUT</span>
            <span className="blink text-[#00ff41]">_</span>
          </div>
        )}

        {messages.map((msg, i) =>
          msg.role === "user" ? (
            <div key={i} className="flex flex-col items-end">
              <div className="text-[#444444] text-xs mb-1 tracking-widest">[ USER ]</div>
              <div className="max-w-[75%] bg-[#111111] border border-[#1f1f1f] border-l-2 border-l-[#00ff41] px-4 py-2.5 text-sm whitespace-pre-wrap text-[#e0e0e0]">
                {msg.content}
              </div>
            </div>
          ) : (
            <div key={i} className="flex flex-col items-start">
              <div className="flex items-center gap-3 text-xs mb-1">
                <span className="text-[#444444] tracking-widest">[ SYS ]</span>
                {msg.responseMs !== undefined && (
                  <span className="text-[#00ff41] opacity-70">{formatTime(msg.responseMs)}</span>
                )}
              </div>
              <div className="max-w-[75%] bg-[#111111] border border-[#1f1f1f] border-l-2 border-l-[#444444] px-4 py-2.5 text-sm whitespace-pre-wrap text-[#e0e0e0]">
                {msg.content}
              </div>
            </div>
          )
        )}

        {loading && (
          <div className="flex flex-col items-start">
            <div className="text-[#444444] text-xs mb-1 tracking-widest">[ SYS ]</div>
            <div className="max-w-[75%] bg-[#111111] border border-[#1f1f1f] border-l-2 border-l-[#444444] px-4 py-2.5 text-sm text-[#00ff41]">
              <span className="processing-text thinking-dots">PROCESSING</span>
              <div className="processing-bar" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input bar — terminal prompt */}
      <div className="border-t-2 border-[#1f1f1f] px-6 py-4 shrink-0">
        <div className="flex flex-col gap-2 max-w-3xl mx-auto">
          <div className="text-[#444444] text-xs tracking-widest">INPUT &gt;&gt;</div>
          <div className="flex items-center border border-[#1f1f1f] border-l-2 border-l-[#00ff41] bg-[#111111]">
            <span className="text-[#00ff41] px-3 py-2.5 text-sm select-none shrink-0">&gt;_</span>
            <textarea
              className="terminal-input flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-[#e0e0e0] focus:outline-none max-h-40 min-h-[42px]"
              placeholder="type command and press ENTER"
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              maxLength={MAX_LENGTH}
            />
            <button
              onClick={send}
              disabled={!input.trim() || loading || input.length > MAX_LENGTH}
              className="shrink-0 border-l border-[#1f1f1f] bg-transparent text-[#00ff41] px-5 py-2.5 text-xs tracking-widest font-bold disabled:opacity-25 hover:bg-[#00ff41] hover:text-[#0a0a0a] transition-colors duration-100"
            >
              SEND
            </button>
          </div>
          <div className="flex justify-between text-xs text-[#444444]">
            <span>
              CHARS:{" "}
              <span className={input.length >= MAX_LENGTH ? "text-red-500" : "text-[#00ff41]"}>
                {String(input.length).padStart(4, "0")}
              </span>{" "}
              / {MAX_LENGTH}
            </span>
            <span>
              {input.length >= MAX_LENGTH ? (
                <span className="text-red-500 blink">!! LIMIT REACHED</span>
              ) : (
                "READY"
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
