import React, { useState } from "react";
import { markdownToNotionBlocks } from "../notionUtils.js";
import { TEMPLATES } from "../templates.js";

export default function NotionPanel({ output, selectedTpl, t }) {
  const [notionKey, setNotionKey]     = useState("");
  const [notionPageId, setNotionPageId] = useState("");
  const [notionTitle, setNotionTitle] = useState("");
  const [pubStatus, setPubStatus]     = useState(null);
  const [pubMsg, setPubMsg]           = useState("");

  const publish = async () => {
    if (!notionKey || !notionPageId) {
      setPubStatus("error");
      setPubMsg("Notion integration token and page ID are required.");
      return;
    }
    if (!output) {
      setPubStatus("error");
      setPubMsg("Generate content first.");
      return;
    }

    setPubStatus("loading");
    setPubMsg("");

    try {
      const blocks = markdownToNotionBlocks(output);
      const title =
        notionTitle ||
        `${TEMPLATES[selectedTpl].label} — ${new Date().toLocaleDateString()}`;

      const res = await fetch("/api/notion/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notionKey, pageId: notionPageId, title, blocks }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

      setPubStatus("success");
      setPubMsg(`✓ Published "${title}" to Notion — ${blocks.length} blocks added.`);
    } catch (err) {
      setPubStatus("error");
      setPubMsg(`Publish failed: ${err.message || "Unknown error."}`);
    }
  };

  const fieldStyle = {
    width: "100%",
    padding: "6px 9px",
    background: t.bg,
    border: `1px solid ${t.border}`,
    borderRadius: 5,
    color: t.text,
    fontSize: 11,
    fontFamily: "Geist Mono, monospace",
    outline: "none",
  };

  const fields = [
    { label: "Integration Token", ph: "secret_xxx…", val: notionKey,   set: setNotionKey,   type: "password" },
    { label: "Target Page ID",    ph: "abc123def456…", val: notionPageId, set: setNotionPageId },
    { label: "Title (optional)",  ph: "Auto-generated", val: notionTitle,  set: setNotionTitle },
  ];

  return (
    <div
      className="fade-in"
      style={{
        marginTop: 8,
        background: t.bgSubtle,
        border: `1px solid ${t.border}`,
        borderRadius: 8,
        padding: 13,
      }}
    >
      <div style={{ fontSize: 11, color: t.textMuted, fontWeight: 600, marginBottom: 10 }}>
        🔗 Notion Integration
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        {fields.map((f, fi) => (
          <div key={fi}>
            <div style={{ fontSize: 10, color: t.textSubtle, marginBottom: 3 }}>{f.label}</div>
            <input
              type={f.type || "text"}
              value={f.val}
              onChange={(e) => f.set(e.target.value)}
              placeholder={f.ph}
              style={fieldStyle}
              onFocus={(e) => (e.target.style.borderColor = t.borderStrong)}
              onBlur={(e)  => (e.target.style.borderColor = t.border)}
            />
          </div>
        ))}

        <button
          onClick={publish}
          disabled={pubStatus === "loading"}
          style={{
            marginTop: 2,
            padding: "8px 12px",
            background: t.text,
            color: t.bg,
            border: "none",
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
            opacity: pubStatus === "loading" ? 0.55 : 1,
            transition: "opacity 0.12s",
          }}
        >
          {pubStatus === "loading" ? "Publishing…" : "↑ Publish to Notion"}
        </button>

        {pubStatus && pubMsg && (
          <div
            style={{
              fontSize: 11,
              padding: "8px 10px",
              borderRadius: 6,
              lineHeight: 1.55,
              background:
                pubStatus === "success" ? t.successBg : "#ef444412",
              color:
                pubStatus === "success" ? t.success : "#ef4444",
              border: `1px solid ${
                pubStatus === "success" ? t.success + "30" : "#ef444430"
              }`,
            }}
          >
            {pubMsg}
          </div>
        )}
      </div>
    </div>
  );
}
