# DocGen AI 📄

> AI documentation generator — turns bullet points into polished, structured docs in real time.

Part of the **DOCSTRUCT** portfolio · Phase 3, App 3 of 5

---

## What It Does

Paste rough notes or bullet points → choose a template → watch a complete, professional documentation section stream in real time. One click publishes directly to Notion.

**5 Template Types**
| Template | Best For |
|---|---|
| 📋 How-To Guide | Step-by-step instructions |
| ⚙️ API Reference | Endpoints, params, error codes |
| 🚀 Release Notes | Changelogs, upgrade guides |
| 💡 Concept Explanation | Deep-dive technical concepts |
| 🔍 Troubleshooting Guide | Debug flows, root causes |

---

## Tech Stack

- **Frontend** — React 18 + Vite
- **Backend** — Express.js (API proxy, keeps keys secure)
- **AI** — Anthropic Claude API with SSE streaming
- **Publishing** — Notion API
- **Design** — DOCSTRUCT system (Geist + Geist Mono, dark/light tokens)

---

## Local Development

### 1. Prerequisites
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/settings/api-keys)

### 2. Clone & Install
```bash
git clone https://github.com/YOUR_USERNAME/docgen-ai.git
cd docgen-ai
npm install
```

### 3. Configure Environment
```bash
cp .env.example .env
# Open .env and add your ANTHROPIC_API_KEY
```

### 4. Run
```bash
npm run dev
```

This starts both the Vite dev server (port 5173) and Express backend (port 3001) concurrently.

Open **http://localhost:5173**

---

## Notion Integration

To publish generated docs to Notion:

1. Go to [notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Create a new integration → copy the **Internal Integration Token**
3. Open the Notion page you want to publish to
4. Click **•••** → **Add connections** → select your integration
5. Copy the **Page ID** from the URL: `notion.so/Your-Page-Title-`**`abc123def456`**
6. In DocGen AI, generate content → click **Publish to Notion** → paste your token and page ID

---

## Deployment

### Render.com (Recommended — Free)

1. Push to GitHub
2. Go to [render.com](https://render.com) → **New Web Service**
3. Connect your GitHub repo
4. Render auto-detects `render.yaml` — click **Apply**
5. Add environment variable: `ANTHROPIC_API_KEY` = your key
6. Deploy → your app is live at `https://docgen-ai.onrender.com`

### Railway

```bash
# Install Railway CLI
npm install -g @railway/cli
railway login
railway init
railway up
# Add ANTHROPIC_API_KEY in Railway dashboard
```

### Manual VPS / Server

```bash
npm install
npm run build
NODE_ENV=production ANTHROPIC_API_KEY=your-key node server/index.js
```

---

## Project Structure

```
docgen-ai/
├── src/
│   ├── App.jsx                  # Main application
│   ├── main.jsx                 # React entry point
│   ├── index.css                # Global styles
│   ├── tokens.js                # DOCSTRUCT design tokens
│   ├── templates.js             # 5 doc templates + prompts
│   ├── notionUtils.js           # Markdown → Notion blocks
│   └── components/
│       ├── MarkdownOutput.jsx   # Streaming markdown renderer
│       └── NotionPanel.jsx      # Notion publish UI
├── server/
│   └── index.js                 # Express API server
├── public/
│   └── favicon.svg
├── index.html
├── vite.config.js
├── render.yaml                  # One-click Render deployment
├── .env.example                 # Environment variable template
└── package.json
```

---

## Portfolio

**DocGen AI** | React · Claude API · Notion API  
*AI documentation generator that expands bullet points into 5 structured doc types. Features template-specific prompting, streaming output, and one-click Notion publishing.*
