"use client";

import { useState, useRef, useEffect } from "react";
import {
  type TeacherFunction,
  type Mode,
  buildApiMessage,
  getPlaceholder,
} from "./lib/prompts";

// --- Types ---

type Message = {
  role: "user" | "assistant";
  content: string;
  responseMs?: number;
  teacherFn?: TeacherFunction;
};

// --- Mode config — add new modes here only ---

type ModeConfig = {
  label: string;
};

const MODE_CONFIG: Record<Mode, ModeConfig> = {
  normal:  { label: "[ NORMAL ]"  },
  teacher: { label: "[ TEACHER ]" },
};

// --- Mode accent colors ---

const MODE_ACCENT: Record<Mode, { accent: string; accentBg: string }> = {
  normal:  { accent: "#00ff41", accentBg: "#00ff4119" },
  teacher: { accent: "#ffcc00", accentBg: "#ffcc0019" },
};

// --- Teacher function config ---

const TEACHER_FUNCTIONS: { fn: TeacherFunction; label: string }[] = [
  { fn: "rewrite",    label: "REWRITE"   },
  { fn: "dictionary", label: "DICT"      },
  { fn: "toeic",      label: "TOEIC"     },
  { fn: "grammar",    label: "GRAMMAR"   },
  { fn: "translate",  label: "TRANSLATE" },
];

const FN_BORDER: Record<TeacherFunction, string> = {
  rewrite:    "border-l-[var(--accent)]",
  dictionary: "border-l-[#00aaff]",
  toeic:      "border-l-[#ffaa00]",
  grammar:    "border-l-[#ff6b6b]",
  translate:  "border-l-[#aa88ff]",
};

// --- Constants ---

const MAX_LENGTH = parseInt(process.env.NEXT_PUBLIC_MAX_MESSAGE_LENGTH ?? "2000", 10);

// --- Component ---

export default function Home() {
  const [mode, setMode] = useState<Mode>("normal");
  const [histories, setHistories] = useState<Record<Mode, Message[]>>({
    normal:  [],
    teacher: [],
  });
  const [activeTeacherFn, setActiveTeacherFn] = useState<TeacherFunction>("rewrite");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const messages = histories[mode];

  function setMessages(updated: Message[]) {
    setHistories(prev => ({ ...prev, [mode]: updated }));
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [histories, loading]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [mode]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    if (text.length > MAX_LENGTH) return;

    const teacherFn: TeacherFunction | undefined = mode === "teacher" ? activeTeacherFn : undefined;
    const apiMessage = buildApiMessage(text, mode, activeTeacherFn);

    const updated: Message[] = [
      ...messages,
      { role: "user", content: text, teacherFn },
    ];
    setMessages(updated);
    setInput("");
    setLoading(true);

    const start = Date.now();
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: apiMessage }),
      });
      const data = await res.json();
      setMessages([
        ...updated,
        {
          role: "assistant",
          content: data.reply ?? data.error ?? "Error",
          responseMs: Date.now() - start,
          teacherFn,
        },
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

  function renderModeInputExtras(currentMode: Mode) {
    switch (currentMode) {
      case "teacher":
        return (
          <div className="flex items-center gap-2 flex-wrap">
            {TEACHER_FUNCTIONS.map(({ fn, label }) => (
              <button
                key={fn}
                onClick={() => setActiveTeacherFn(fn)}
                className={`text-xs tracking-widest px-3 py-1 border transition-colors duration-100 cursor-pointer ${
                  activeTeacherFn === fn
                    ? "border-[var(--accent)] text-[#0a0a0a] bg-[var(--accent)]"
                    : "border-[#333333] text-[#444444] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                }`}
              >
                {label}
              </button>
            ))}
            <span className="text-[#444444] text-xs ml-auto">
              FN: <span className="text-[var(--accent)]">{activeTeacherFn.toUpperCase()}</span>
            </span>
          </div>
        );
      case "normal":
      default:
        return null;
    }
  }

  return (
    <div
      className="scanlines flex flex-col h-screen overflow-hidden bg-[#0a0a0a] text-[#e0e0e0] font-mono"
      style={{ "--accent": MODE_ACCENT[mode].accent, "--accent-bg": MODE_ACCENT[mode].accentBg } as React.CSSProperties}
    >
      {/* Header */}
      <header className="border-b-2 border-[var(--accent)] px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-6">
          {/* Brand */}
          <div className="flex items-center gap-4">
            <span className="text-[var(--accent)] text-xs tracking-widest font-bold">[ TERMINAL ]</span>
            <span className="text-[#444444] text-xs">//</span>
            <span className="text-[#e0e0e0] text-xs tracking-wide">CHAT INTERFACE v1.0</span>
          </div>
          {/* Mode tabs — driven by MODE_CONFIG */}
          <div className="flex items-center gap-1">
            {(Object.entries(MODE_CONFIG) as [Mode, ModeConfig][]).map(([m, cfg]) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`text-xs tracking-widest px-3 py-1 border transition-colors duration-100 cursor-pointer ${
                  mode === m
                    ? "tab-active border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-bg)]"
                    : "border-[#333333] text-[#444444] hover:border-[var(--accent)] hover:text-[var(--accent)] hover:opacity-50"
                }`}
              >
                {cfg.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-6 text-xs text-[#444444]">
          <span>ENGINE: <span className="text-[var(--accent)]">GROQ</span></span>
          <span>STATUS: <span className="text-[var(--accent)]">ONLINE</span></span>
        </div>
      </header>

      {/* Messages */}
      <div className="terminal-scroll flex-1 overflow-y-auto px-6 py-4 space-y-3">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-[#444444] text-xs tracking-wider">
            <span>{">"} AWAITING INPUT</span>
            <span className="blink text-[var(--accent)]">_</span>
          </div>
        )}

        {messages.map((msg, i) =>
          msg.role === "user" ? (
            <div key={i} className="flex flex-col items-end">
              <div className="text-[#444444] text-xs mb-1 tracking-widest">
                {"[ USER"}
                {msg.teacherFn && (
                  <span className="text-[var(--accent)]">{` // ${msg.teacherFn.toUpperCase()}`}</span>
                )}
                {" ]"}
              </div>
              <div className="max-w-[75%] bg-[#111111] border border-[#1f1f1f] border-l-2 border-l-[var(--accent)] px-4 py-2.5 text-sm whitespace-pre-wrap text-[#e0e0e0]">
                {msg.content}
              </div>
            </div>
          ) : (
            <div key={i} className="flex flex-col items-start">
              <div className="flex items-center gap-3 text-xs mb-1">
                <span className="text-[#444444] tracking-widest">
                  {"[ SYS"}
                  {msg.teacherFn && (
                    <span className="text-[var(--accent)]">{` // ${msg.teacherFn.toUpperCase()}`}</span>
                  )}
                  {" ]"}
                </span>
                {msg.responseMs !== undefined && (
                  <span className="text-[var(--accent)] opacity-70">{formatTime(msg.responseMs)}</span>
                )}
              </div>
              <div
                className={`max-w-[75%] bg-[#111111] border border-[#1f1f1f] border-l-2 px-4 py-2.5 text-sm whitespace-pre-wrap text-[#e0e0e0] ${
                  msg.teacherFn ? FN_BORDER[msg.teacherFn] : "border-l-[#444444]"
                }`}
              >
                {msg.content}
              </div>
            </div>
          )
        )}

        {loading && (
          <div className="flex flex-col items-start">
            <div className="text-[#444444] text-xs mb-1 tracking-widest">[ SYS ]</div>
            <div className="max-w-[75%] bg-[#111111] border border-[#1f1f1f] border-l-2 border-l-[#444444] px-4 py-2.5 text-sm text-[var(--accent)]">
              <span className="processing-text thinking-dots">PROCESSING</span>
              <div className="processing-bar" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="border-t-2 border-[#1f1f1f] px-6 py-4 shrink-0">
        <div className="flex flex-col gap-2 max-w-3xl mx-auto">
          <div className="text-[#444444] text-xs tracking-widest">INPUT &gt;&gt;</div>
          {renderModeInputExtras(mode)}
          <div className="flex items-center border border-[#1f1f1f] border-l-2 border-l-[var(--accent)] bg-[#111111]">
            <span className="text-[var(--accent)] px-3 py-2.5 text-sm select-none shrink-0">&gt;_</span>
            <textarea
              ref={inputRef}
              className="terminal-input flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-[#e0e0e0] focus:outline-none max-h-40 min-h-[42px]"
              placeholder={getPlaceholder(mode, activeTeacherFn)}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              maxLength={MAX_LENGTH}
            />
            <button
              onClick={send}
              disabled={!input.trim() || loading || input.length > MAX_LENGTH}
              className="shrink-0 border-l border-[#1f1f1f] bg-transparent text-[var(--accent)] px-5 py-2.5 text-xs tracking-widest font-bold disabled:opacity-25 hover:bg-[var(--accent)] hover:text-[#0a0a0a] transition-colors duration-100"
            >
              SEND
            </button>
          </div>
          <div className="flex justify-between text-xs text-[#444444]">
            <span>
              CHARS:{" "}
              <span className={input.length >= MAX_LENGTH ? "text-red-500" : "text-[var(--accent)]"}>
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
