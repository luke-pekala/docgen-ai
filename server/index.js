import "dotenv/config";
import express from "express";
import cors from "cors";
import Anthropic from "@anthropic-ai/sdk";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const app    = express();
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Generation endpoint (SSE streaming) ─────────────────────────────────────
app.post("/api/generate", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
    return res.status(400).json({ error: "prompt is required" });
  }

  // Set SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    const stream = await client.messages.stream({
      model: "claude-opus-4-5",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    });

    for await (const chunk of stream) {
      if (chunk.type === "content_block_delta" && chunk.delta?.type === "text_delta") {
        res.write(`data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`);
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    console.error("Generation error:", err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    } else {
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    }
  }
});

// ─── Notion publish endpoint ──────────────────────────────────────────────────
app.post("/api/notion/publish", async (req, res) => {
  const { notionKey, pageId, title, blocks } = req.body;

  if (!notionKey || !pageId || !blocks) {
    return res.status(400).json({ error: "notionKey, pageId, and blocks are required" });
  }

  try {
    // Notion API: append blocks to page
    // First, add a title heading + divider, then the content blocks
    const titleBlock = {
      object: "block",
      type: "heading_1",
      heading_1: { rich_text: [{ type: "text", text: { content: title || "Generated Documentation" } }] },
    };
    const dividerBlock = { object: "block", type: "divider", divider: {} };

    const allBlocks = [titleBlock, dividerBlock, ...blocks];

    // Notion has a 100-block limit per request — chunk if needed
    const CHUNK_SIZE = 95;
    const chunks = [];
    for (let i = 0; i < allBlocks.length; i += CHUNK_SIZE) {
      chunks.push(allBlocks.slice(i, i + CHUNK_SIZE));
    }

    let lastResponse = null;
    for (const chunk of chunks) {
      const notionRes = await fetch(
        `https://api.notion.com/v1/blocks/${pageId}/children`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${notionKey}`,
            "Content-Type": "application/json",
            "Notion-Version": "2022-06-28",
          },
          body: JSON.stringify({ children: chunk }),
        }
      );

      if (!notionRes.ok) {
        const errData = await notionRes.json().catch(() => ({}));
        throw new Error(errData.message || `Notion API error: ${notionRes.status}`);
      }

      lastResponse = await notionRes.json();

      // Respect Notion rate limits (3 req/sec average)
      if (chunks.length > 1) await new Promise((r) => setTimeout(r, 400));
    }

    res.json({
      success: true,
      blocksAdded: allBlocks.length,
      pageId,
      response: lastResponse,
    });
  } catch (err) {
    console.error("Notion publish error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─── Serve built frontend in production ───────────────────────────────────────
if (process.env.NODE_ENV === "production") {
  const distPath = path.join(__dirname, "..", "dist");
  app.use(express.static(distPath));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n🚀 DocGen AI server running`);
  console.log(`   Server: http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
  if (process.env.NODE_ENV !== "production") {
    console.log(`   Client: http://localhost:5173 (run npm run dev)\n`);
  }
});
