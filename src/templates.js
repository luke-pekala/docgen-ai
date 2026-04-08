export const TEMPLATES = {
  how_to_guide: {
    label: "How-To Guide",
    icon: "📋",
    color: "#3b82f6",
    desc: "Step-by-step instructions",
    buildPrompt: (notes, ctx) => `You are a technical writer. Create a complete, professional how-to guide.
${ctx.product ? `Product: ${ctx.product}` : ""}${ctx.audience ? `\nAudience: ${ctx.audience}` : ""}${ctx.version ? `\nVersion: ${ctx.version}` : ""}

Expand these notes into a full guide:
${notes}

Use these sections:
## Overview
## Prerequisites
## Step-by-Step Instructions
## Verification
## Troubleshooting
## Next Steps

Tone: clear, direct, encouraging. Format in markdown. Be thorough.`,
  },

  api_reference: {
    label: "API Reference",
    icon: "⚙️",
    color: "#8b5cf6",
    desc: "Endpoints, params & responses",
    buildPrompt: (notes, ctx) => `You are a technical writer creating API reference documentation.
${ctx.product ? `API: ${ctx.product}` : ""}${ctx.audience ? `\nAudience: ${ctx.audience}` : ""}${ctx.version ? `\nVersion: ${ctx.version}` : ""}

Expand these notes:
${notes}

Use these sections:
## Endpoint Overview
## Authentication
## Request Parameters
## Request Body
## Response Schema
## Error Codes
## Code Examples
## Rate Limits & Notes

Use markdown with code blocks. Be precise and technical.`,
  },

  release_notes: {
    label: "Release Notes",
    icon: "🚀",
    color: "#f59e0b",
    desc: "Changelog & version updates",
    buildPrompt: (notes, ctx) => `You are a technical writer creating professional release notes.
${ctx.product ? `Product: ${ctx.product}` : ""}${ctx.version ? `\nVersion: ${ctx.version}` : ""}${ctx.audience ? `\nAudience: ${ctx.audience}` : ""}

Expand these notes:
${notes}

Use these sections:
## Release Summary
## New Features
## Improvements
## Bug Fixes
## Breaking Changes
## Dependencies
## Upgrade Instructions

Be informative and transparent. Use markdown.`,
  },

  concept_explanation: {
    label: "Concept Explanation",
    icon: "💡",
    color: "#10b981",
    desc: "Deep-dive conceptual docs",
    buildPrompt: (notes, ctx) => `You are a technical educator creating a concept explanation document.
${ctx.product ? `System: ${ctx.product}` : ""}${ctx.audience ? `\nAudience: ${ctx.audience}` : ""}

Expand these notes:
${notes}

Use these sections:
## What Is It?
## Mental Model
## How It Works
## Key Components
## Real-World Example
## When To Use It
## When NOT To Use It
## Further Reading

Tone: educational, approachable, rigorous. Use markdown.`,
  },

  troubleshooting_guide: {
    label: "Troubleshooting Guide",
    icon: "🔍",
    color: "#ef4444",
    desc: "Debug flows & solutions",
    buildPrompt: (notes, ctx) => `You are a technical support specialist creating a troubleshooting guide.
${ctx.product ? `Product: ${ctx.product}` : ""}${ctx.audience ? `\nAudience: ${ctx.audience}` : ""}${ctx.version ? `\nVersion: ${ctx.version}` : ""}

Expand these notes:
${notes}

Use these sections:
## Symptoms Overview
## Quick Diagnosis Checklist
## Common Causes
## Step-by-Step Resolution
## Verification Steps
## Prevention
## When To Escalate
## Diagnostic Commands

Tone: calm, systematic, actionable. Use markdown.`,
  },
};
