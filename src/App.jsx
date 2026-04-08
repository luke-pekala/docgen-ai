import { useState, useRef, useEffect, useCallback } from "react";
import { TOKENS } from "./tokens.js";
import { TEMPLATES } from "./templates.js";
import MarkdownOutput from "./components/MarkdownOutput.jsx";
import NotionPanel from "./components/NotionPanel.jsx";

// ─── Small shared components ──────────────────────────────────────────────────
function Label({ children }) {
  return (
    <div
      style={{
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: "#71717a",
        marginBottom: 8,
      }}
    >
      {children}
    </div>
  );
}

function Chip({ children, color }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "2px 7px",
        borderRadius: 4,
        fontSize: 10,
        fontWeight: 500,
        fontFamily: "Geist Mono, monospace",
        background: `${color}18`,
        color,
        border: `1px solid ${color}30`,
      }}
    >
      {children}
    </span>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [theme, setTheme]           = useState("dark");
  const t                           = TOKENS[theme];
  const [selectedTpl, setSelectedTpl] = useState("how_to_guide");
  const [notes, setNotes]           = useState("");
  const [ctx, setCtx]               = useState({ product: "", audience: "", version: "" });
  const [output, setOutput]         = useState("");
  const [streaming, setStreaming]   = useState(false);
  const [error, setError]           = useState("");
  const [wordCount, setWordCount]   = useState(0);
  const [copied, setCopied]         = useState(false);
  const [showNotion, setShowNotion] = useState(false);
  const outputRef                   = useRef(null);
  const readerRef                   = useRef(null);

  useEffect(() => {
    setWordCount(output ? output.trim().split(/\s+/).filter(Boolean).length : 0);
  }, [output]);

  useEffect(() => {
    if (outputRef.current && streaming)
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [output, streaming]);

  const generate = useCallback(async () => {
    if (!notes.trim()) { setError("Please enter some notes first."); return; }
    setError(""); setOutput(""); setStreaming(true);

    const tpl    = TEMPLATES[selectedTpl];
    const prompt = tpl.buildPrompt(notes, ctx);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      const reader  = res.body.getReader();
      readerRef.current = reader;
      const decoder = new TextDecoder();
      let buf       = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() || "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data);
            if (parsed.text) setOutput((p) => p + parsed.text);
          } catch {}
        }
      }
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message || "Generation failed.");
    } finally {
      setStreaming(false);
    }
  }, [notes, selectedTpl, ctx]);

  const stop = () => {
    if (readerRef.current) { readerRef.current.cancel(); readerRef.current = null; }
    setStreaming(false);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tpl = TEMPLATES[selectedTpl];

  const inputBase = {
    width: "100%",
    background: t.bgSubtle,
    border: `1px solid ${t.border}`,
    borderRadius: 6,
    color: t.text,
    outline: "none",
    transition: "border 0.12s",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: t.bg,
        color: t.text,
        fontFamily: "'Geist', system-ui, sans-serif",
        display: "flex",
        flexDirection: "column",
        transition: "background 0.2s, color 0.2s",
      }}
    >
      <style>{`
        .tpl-btn { transition: all 0.12s ease; }
        .tpl-btn:hover { transform: translateY(-1px); }
        .action { transition: all 0.12s ease; }
        .action:hover:not(:disabled) { opacity: 0.85; transform: translateY(-1px); }
        .ghost { transition: background 0.12s; }
        .ghost:hover { background: ${t.bgMuted} !important; }
      `}</style>

      {/* ── Header ── */}
      <header
        style={{
          height: 52,
          borderBottom: `1px solid ${t.border}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 20px",
          position: "sticky",
          top: 0,
          zIndex: 100,
          background:
            theme === "dark" ? "rgba(9,9,11,0.92)" : "rgba(255,255,255,0.92)",
          backdropFilter: "blur(10px)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 26, height: 26, background: t.text, borderRadius: 5,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13,
            }}
          >
            📄
          </div>
          <span style={{ fontWeight: 700, fontSize: 14, letterSpacing: "-0.025em" }}>
            DocGen AI
          </span>
          <span
            style={{
              fontSize: 10, fontWeight: 500, padding: "2px 6px", borderRadius: 4,
              background: t.bgMuted, border: `1px solid ${t.border}`,
              color: t.textMuted, fontFamily: "Geist Mono, monospace", letterSpacing: "0.04em",
            }}
          >
            DOCSTRUCT
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 11, color: t.textSubtle, fontFamily: "Geist Mono, monospace" }}>
            Phase 3 · 3 of 5
          </span>
          <button
            onClick={() => setTheme((th) => (th === "dark" ? "light" : "dark"))}
            className="ghost"
            style={{
              border: `1px solid ${t.border}`, background: "transparent",
              color: t.textMuted, borderRadius: 6, padding: "4px 9px",
              cursor: "pointer", fontSize: 13,
            }}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>
      </header>

      {/* ── Body ── */}
      <div
        style={{
          flex: 1, display: "flex",
          maxWidth: 1360, width: "100%", margin: "0 auto",
          padding: "20px 20px 48px",
        }}
      >
        {/* ── LEFT PANEL ── */}
        <div
          style={{
            width: 340, flexShrink: 0, paddingRight: 20,
            display: "flex", flexDirection: "column", gap: 18,
          }}
        >
          {/* Template picker */}
          <div>
            <Label>Template</Label>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {Object.entries(TEMPLATES).map(([key, tmpl]) => {
                const active = selectedTpl === key;
                return (
                  <button
                    key={key}
                    className="tpl-btn"
                    onClick={() => setSelectedTpl(key)}
                    style={{
                      display: "flex", alignItems: "center", gap: 10,
                      padding: "9px 11px", borderRadius: 8, cursor: "pointer",
                      background: active ? t.bgMuted : "transparent",
                      border: `1px solid ${active ? t.borderStrong : t.border}`,
                      color: t.text, textAlign: "left",
                      boxShadow: active ? `0 0 0 2px ${tmpl.color}22` : "none",
                    }}
                  >
                    <span
                      style={{
                        width: 26, height: 26, borderRadius: 5, flexShrink: 0,
                        background: `${tmpl.color}20`,
                        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13,
                      }}
                    >
                      {tmpl.icon}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{tmpl.label}</div>
                      <div style={{ fontSize: 11, color: t.textMuted, marginTop: 1 }}>{tmpl.desc}</div>
                    </div>
                    {active && (
                      <div
                        style={{
                          width: 5, height: 5, borderRadius: "50%",
                          background: tmpl.color, flexShrink: 0,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes input */}
          <div>
            <div
              style={{
                display: "flex", justifyContent: "space-between",
                alignItems: "center", marginBottom: 8,
              }}
            >
              <Label>Your Notes</Label>
              <span style={{ fontSize: 10, color: t.textSubtle, fontFamily: "Geist Mono" }}>
                {notes.length} chars
              </span>
            </div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={"Paste bullet points or rough notes…\n\n• Feature does X\n• Users should Y first\n• Returns Z on success\n• Edge case: what if A"}
              style={{
                ...inputBase, minHeight: 150, padding: "11px 13px",
                fontSize: 12, lineHeight: 1.65, fontFamily: "Geist Mono, monospace",
              }}
              onFocus={(e) => (e.target.style.borderColor = t.borderStrong)}
              onBlur={(e)  => (e.target.style.borderColor = t.border)}
            />
          </div>

          {/* Context fields */}
          <div>
            <Label>
              Context{" "}
              <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, fontSize: 10 }}>
                (optional)
              </span>
            </Label>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {[
                { k: "product",  label: "Product / API Name", ph: "e.g. Stripe Payments API" },
                { k: "audience", label: "Target Audience",    ph: "e.g. Backend engineers" },
                { k: "version",  label: "Version",            ph: "e.g. v2.3.1" },
              ].map((f) => (
                <div key={f.k}>
                  <div style={{ fontSize: 10, color: t.textSubtle, marginBottom: 3 }}>{f.label}</div>
                  <input
                    value={ctx[f.k]}
                    onChange={(e) => setCtx((p) => ({ ...p, [f.k]: e.target.value }))}
                    placeholder={f.ph}
                    style={{ ...inputBase, padding: "7px 10px", fontSize: 12 }}
                    onFocus={(e) => (e.target.style.borderColor = t.borderStrong)}
                    onBlur={(e)  => (e.target.style.borderColor = t.border)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Generate / Stop */}
          <div style={{ display: "flex", gap: 7 }}>
            <button
              onClick={streaming ? stop : generate}
              disabled={!streaming && !notes.trim()}
              className="action"
              style={{
                flex: 1, padding: "10px 16px",
                background: streaming ? "#ef444415" : t.accent,
                color: streaming ? "#ef4444" : t.accentFg,
                border: streaming ? "1px solid #ef444435" : "none",
                borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                opacity: !streaming && !notes.trim() ? 0.38 : 1,
              }}
            >
              {streaming ? (
                <>
                  <span style={{ animation: "pulse 0.8s infinite", display: "inline-block" }}>⏹</span>
                  Stop
                </>
              ) : (
                <>
                  <span>✨</span> Generate
                </>
              )}
            </button>
            {output && !streaming && (
              <button
                onClick={() => { setOutput(""); setWordCount(0); setShowNotion(false); }}
                className="ghost"
                style={{
                  padding: "10px 12px", background: "transparent",
                  border: `1px solid ${t.border}`, borderRadius: 8,
                  color: t.textMuted, cursor: "pointer", fontSize: 13,
                }}
              >
                ✕
              </button>
            )}
          </div>

          {error && (
            <div
              style={{
                padding: "9px 11px", background: "#ef444412",
                border: "1px solid #ef444428", borderRadius: 7,
                fontSize: 12, color: "#ef4444", lineHeight: 1.5,
              }}
            >
              {error}
            </div>
          )}

          {/* Notion toggle */}
          {output && !streaming && (
            <div className="fade-in">
              <button
                onClick={() => setShowNotion((p) => !p)}
                className="ghost"
                style={{
                  width: "100%", padding: "9px 12px",
                  background: showNotion ? t.bgMuted : "transparent",
                  border: `1px solid ${t.border}`, borderRadius: 8,
                  color: t.textMuted, cursor: "pointer", fontSize: 12,
                  display: "flex", alignItems: "center", gap: 8, fontWeight: 500,
                }}
              >
                <span>📝</span>
                <span style={{ flex: 1, textAlign: "left" }}>Publish to Notion</span>
                <span style={{ fontSize: 10 }}>{showNotion ? "▲" : "▼"}</span>
              </button>
              {showNotion && (
                <NotionPanel output={output} selectedTpl={selectedTpl} t={t} />
              )}
            </div>
          )}
        </div>

        {/* ── RIGHT PANEL ── */}
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          {/* Output header */}
          <div
            style={{
              display: "flex", alignItems: "center",
              justifyContent: "space-between", marginBottom: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <Label>Output</Label>
              {output && <Chip color={tpl.color}>{tpl.icon} {tpl.label}</Chip>}
              {output && <Chip color={t.textSubtle}>{wordCount.toLocaleString()} words</Chip>}
              {streaming && <Chip color="#3b82f6">⚡ Generating…</Chip>}
            </div>
            {output && !streaming && (
              <button
                onClick={copy}
                className="ghost"
                style={{
                  padding: "4px 10px", background: "transparent",
                  border: `1px solid ${t.border}`, borderRadius: 6,
                  color: copied ? t.success : t.textMuted,
                  cursor: "pointer", fontSize: 11, fontWeight: 500,
                  display: "flex", alignItems: "center", gap: 4,
                  transition: "color 0.15s",
                }}
              >
                {copied ? "✓ Copied" : "⎘ Copy"}
              </button>
            )}
          </div>

          {/* Output box */}
          <div
            ref={outputRef}
            style={{
              flex: 1, minHeight: 520,
              background: t.bgSubtle, border: `1px solid ${t.border}`,
              borderRadius: 10, padding: "20px 22px",
              overflowY: "auto", position: "relative",
            }}
          >
            {!output && !streaming ? (
              <div
                style={{
                  position: "absolute", inset: 0,
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center",
                  color: t.textSubtle, gap: 14, pointerEvents: "none",
                }}
              >
                <div style={{ fontSize: 36, opacity: 0.2 }}>📝</div>
                <div style={{ fontSize: 12, textAlign: "center", lineHeight: 1.7, maxWidth: 260 }}>
                  Select a template, paste your bullet points,
                  <br />
                  and click{" "}
                  <strong style={{ color: t.textMuted }}>Generate</strong>{" "}
                  to expand
                  <br />
                  them into structured documentation.
                </div>
                <div
                  style={{
                    display: "flex", gap: 5, flexWrap: "wrap",
                    justifyContent: "center", maxWidth: 300,
                  }}
                >
                  {Object.values(TEMPLATES).map((tp) => (
                    <span
                      key={tp.label}
                      style={{
                        fontSize: 10, padding: "2px 7px", borderRadius: 4,
                        background: `${tp.color}15`, color: tp.color,
                        border: `1px solid ${tp.color}25`,
                      }}
                    >
                      {tp.icon} {tp.label}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <MarkdownOutput
                content={output}
                streaming={streaming}
                theme={theme}
                t={t}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
