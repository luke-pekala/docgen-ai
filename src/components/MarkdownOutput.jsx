import React from "react";

function InlineMD({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**") && p.endsWith("**"))
          return <strong key={i}>{p.slice(2, -2)}</strong>;
        if (p.startsWith("`") && p.endsWith("`"))
          return (
            <code
              key={i}
              style={{
                fontFamily: "Geist Mono, monospace",
                fontSize: "0.88em",
                padding: "1px 5px",
                borderRadius: 4,
                background: "rgba(120,120,120,0.15)",
              }}
            >
              {p.slice(1, -1)}
            </code>
          );
        if (p.startsWith("*") && p.endsWith("*"))
          return <em key={i}>{p.slice(1, -1)}</em>;
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

export default function MarkdownOutput({ content, streaming, theme, t }) {
  const lines = content.split("\n");
  const els = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const isLast = i === lines.length - 1;

    if (line.startsWith("# ")) {
      els.push(
        <h1
          key={i}
          style={{
            fontSize: 20,
            fontWeight: 700,
            marginBottom: 12,
            marginTop: els.length ? 24 : 0,
            letterSpacing: "-0.02em",
            fontFamily: "Geist, sans-serif",
          }}
        >
          {line.slice(2)}
        </h1>
      );
    } else if (line.startsWith("## ")) {
      els.push(
        <h2
          key={i}
          style={{
            fontSize: 15,
            fontWeight: 700,
            marginBottom: 8,
            marginTop: els.length ? 20 : 0,
            fontFamily: "Geist, sans-serif",
          }}
        >
          <InlineMD text={line.slice(3)} />
        </h2>
      );
    } else if (line.startsWith("### ")) {
      els.push(
        <h3
          key={i}
          style={{
            fontSize: 13,
            fontWeight: 600,
            marginBottom: 6,
            marginTop: 16,
            color: t.textMuted,
            fontFamily: "Geist, sans-serif",
          }}
        >
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const code = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        code.push(lines[i]);
        i++;
      }
      els.push(
        <div key={"c" + i} style={{ position: "relative", marginBottom: 14, marginTop: 4 }}>
          {lang && (
            <span
              style={{
                position: "absolute",
                top: 8,
                right: 10,
                fontSize: 10,
                color: "#666",
                fontFamily: "Geist Mono",
              }}
            >
              {lang}
            </span>
          )}
          <pre
            style={{
              background: theme === "dark" ? "#000" : "#1a1a1a",
              color: "#e2e8f0",
              padding: "13px 15px",
              borderRadius: 8,
              fontSize: 12,
              lineHeight: 1.7,
              margin: 0,
              overflowX: "auto",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {code.join("\n")}
          </pre>
        </div>
      );
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      const items = [];
      while (i < lines.length && (lines[i].startsWith("- ") || lines[i].startsWith("* "))) {
        items.push(lines[i].slice(2));
        i++;
      }
      els.push(
        <ul key={"ul" + i} style={{ marginBottom: 10, paddingLeft: 20 }}>
          {items.map((it, j) => (
            <li key={j} style={{ marginBottom: 3, fontSize: 13, lineHeight: 1.75 }}>
              <InlineMD text={it} />
            </li>
          ))}
        </ul>
      );
      continue;
    } else if (/^\d+\.\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s/, ""));
        i++;
      }
      els.push(
        <ol key={"ol" + i} style={{ marginBottom: 10, paddingLeft: 20 }}>
          {items.map((it, j) => (
            <li key={j} style={{ marginBottom: 3, fontSize: 13, lineHeight: 1.75 }}>
              <InlineMD text={it} />
            </li>
          ))}
        </ol>
      );
      continue;
    } else if (line.startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        rows.push(lines[i]);
        i++;
      }
      const headers = rows[0]
        .split("|")
        .filter((c) => c.trim())
        .map((c) => c.trim());
      const dataRows = rows
        .slice(2)
        .map((r) =>
          r
            .split("|")
            .filter((c) => c.trim())
            .map((c) => c.trim())
        );
      els.push(
        <div key={"tbl" + i} style={{ overflowX: "auto", marginBottom: 16 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: t.bgMuted }}>
                {headers.map((h, j) => (
                  <th
                    key={j}
                    style={{
                      padding: "7px 11px",
                      textAlign: "left",
                      border: `1px solid ${t.border}`,
                      fontWeight: 600,
                      color: t.textMuted,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dataRows.map((row, ri) => (
                <tr
                  key={ri}
                  style={{ background: ri % 2 === 0 ? "transparent" : t.bgSubtle }}
                >
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      style={{
                        padding: "6px 11px",
                        border: `1px solid ${t.border}`,
                        fontSize: 12,
                      }}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    } else if (line.trim() === "---") {
      els.push(
        <hr
          key={i}
          style={{ border: "none", borderTop: `1px solid ${t.border}`, margin: "16px 0" }}
        />
      );
    } else if (line.trim()) {
      els.push(
        <p key={i} style={{ marginBottom: 10, fontSize: 13, lineHeight: 1.8, color: t.text }}>
          <InlineMD text={line} />
          {streaming && isLast && (
            <span
              style={{
                animation: "pulse 1s infinite",
                display: "inline-block",
                marginLeft: 2,
              }}
            >
              ▋
            </span>
          )}
        </p>
      );
    }

    i++;
  }

  return <div>{els}</div>;
}
