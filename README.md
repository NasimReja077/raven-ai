<div align="center">

<img src="https://img.shields.io/badge/Raven-AI%20Knowledge%20Vault-7c3aed?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMiAyQzYuNDggMiAyIDYuNDggMiAxMnM0LjQ4IDEwIDEwIDEwIDEwLTQuNDggMTAtMTBTMTcuNTIgMiAxMiAyeiIvPjwvc3ZnPg==" />

# 🖤 Raven AI — Your Personal Knowledge Vault

**"Raven remembers everything."**

An AI-powered knowledge vault that saves, organizes, and resurfaces anything from the web — articles, YouTube videos, PDFs, tweets, GitHub repos — connected through a living Knowledge Graph.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20App-7c3aed?style=flat-square)](https://raven-ai-frontend-3d0d.onrender.com/)
[![Backend API](https://img.shields.io/badge/Backend%20API-Render-0891b2?style=flat-square)](https://raven-ai-backend-3d0d.onrender.com/)
[![License](https://img.shields.io/badge/License-ISC-green?style=flat-square)](LICENSE)
[![Node](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=node.js)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev)

</div>

---

## 🌟 Why Raven?

Most bookmarking tools are link graveyards. You save something, forget it exists, and never see it again. **Raven is different.**

Inspired by the raven — the most intelligent bird, known for hoarding shiny things, having a remarkable memory, and seeing patterns others miss — Raven doesn't just store links. It **reads**, **understands**, **connects**, and **resurfaces** your saved knowledge at the right moment.
---

## ✨ Key Features -

### 🔍 Smart Saving
- **Auto Content Detection** — Automatically identifies articles, YouTube videos, PDFs, tweets, images, and GitHub repos from any URL
- **Web Scraper with Fallback** — Axios for fast scraping; Puppeteer for JavaScript-heavy sites
- **YouTube Transcript Extraction** — Saves and indexes full video transcripts
- **PDF Text Extraction** — Indexes PDFs with `pdf-parse`; OCR for scanned images via Tesseract.js
- **Chrome Extension** — Save any page with one click from your browser

### 🤖 AI Processing Pipeline
- **Auto Summarization** — Generates 2-4 sentence summaries + punchy short notes via Groq, with Gemini fallback
- **Key Points Extraction** — Distills 5 key takeaways per save
- **AI Tag Generation** — Automatically creates and assigns relevant tags
- **Topics & Keywords** — Extracts broad topics and specific domain keywords
- **Difficulty Rating** — Labels content as beginner / intermediate / advanced

### 🔎 Semantic Search
- **Vector Embeddings** — Every save is embedded using Gemini
- **Pinecone Vector DB** — Fast approximate nearest-neighbor search across your vault
- **Hybrid Search** — Combines semantic vector search with traditional text search
- **Title/Tag Boosting** — Elevates exact matches above semantic results
- **Chat with Your Vault** — Ask questions over your saves and get grounded answers with clickable citations

Chat with your vault at `POST /api/chat` (authentication required) or through
the authenticated Socket.IO `chat:ask` event. Both accept only a question,
return up to 8 cited saves, and are limited to 20 requests per user per
15 minutes. Pinecone document indexes use the Documents API with API version
`2026-07`; configure `PINECONE_EMBEDDING_FIELD` and `PINECONE_TEXT_FIELD` to
match the field names in your index schema if they differ from the defaults.
Chat uses Gemini dense-vector search first, then tries Pinecone text and
integrated-embedding search if the index rejects that vector field. The text
field must support full-text search or integrated embedding for these fallbacks.
Reprocess existing saves with `POST /api/saves/:id/reprocess` so they are
written through the Documents API and can be retrieved by chat.

#### Postman test

- Method and URL: `POST http://localhost:5000/api/chat`
- Authorization: **Bearer Token** — use the access token returned by login.
- Header: `Content-Type: application/json`
- Body (**raw**, **JSON**):

```json
{
  "question": "What did I save about transformer attention?"
}
```

Successful requests return `success: true` and a `data` object containing the
grounded answer, provider, and citations. Ask a topic that exists in your own
saved items; an empty vault and questions with no matching saves return honest
empty-state answers instead of generated guesses.

Example response:

```json
{
  "statusCode": 200,
  "message": "Vault answer generated",
  "data": {
    "answer": "Your saved notes describe attention as a way to combine information from multiple positions. [Source 1]",
    "sources": [
      {
        "saveId": "665f1a0b2f3c4d5e6a7b8c9d",
        "title": "Transformer attention notes",
        "type": "note",
        "url": "https://example.com/transformer-notes",
        "score": 0.87,
        "snippet": "Self-attention computes relationships between tokens..."
      }
    ],
    "provider": "groq",
    "emptyVault": false
  },
  "success": true
}
```

The Socket.IO client sends `chat:ask` with `{ "question": "..." }`; the server
acknowledges with `{ "success": true, "data": { ... } }` or an error message.

### 🕸️ Knowledge Graph
- **D3.js Visualization** — Interactive force-directed graph of your entire vault
- **Three Link Types** — Shared-tag links, cluster links, embedding-similarity links (cosine ≥ 0.80)
- **Click-to-Inspect** — Click any node to open the save detail panel

### 🎯 AI Clustering
- **K-Means Clustering** — Groups semantically similar saves (K-Means++ initialization)
- **DBSCAN Clustering** — Density-based clustering; handles noise/outliers
- **AI-Generated Labels** — Each cluster gets a 2-4 word label from Groq, with Gemini fallback
- **Parameter Suggestion** — Auto-suggests optimal DBSCAN epsilon using k-distance graphs

### 📂 Organization
- **Collections** — Custom folders with icons and descriptions
- **Tags** — Color-coded labels; AI-generated + user-created
- **Favorites** — Star saves for quick access
- **Archive** — Soft-delete with restore capability
- **Highlights** — Save text snippets with personal notes

### 🔁 Resurfacing
- **Memory Resurface** — Intelligently resurfaces saves you haven't seen in 30+ days
- **Spaced Repetition Style** — Tracks resurface count and last-seen date
- **Homepage Memories Strip** — Shows 3 resurfaced saves on every visit

### 🔐 Authentication & Security
- **JWT Access Tokens** — Short-lived (15m), stored in memory only
- **Refresh Token Rotation** — Long-lived (30d), HTTP-only cookie; blacklisted on logout
- **OTP Email Verification** — 6-digit OTP with 1-hour expiry via Nodemailer
- **Password Reset Flow** — Secure token-based reset with email confirmation
- **Redis Token Blacklist** — Invalidates tokens instantly on logout
- **Rate Limiting** — Express-rate-limit on all API and auth routes

### ⚡ Background Processing
- **BullMQ Job Queue** — Async processing of saves without blocking the UI
- **Redis-Backed Workers** — 3 concurrent workers with exponential backoff retry (3x)
- **Job Priority Levels** — Fresh saves take priority over reprocessing jobs

---

## 🛠️ Tech Stack

<table>
<tr>
<td valign="top" width="33%">

### Frontend
- React 19 + Vite 8
- Redux Toolkit + React Query
- React Router v7
- Tailwind CSS v4
- shadcn/ui components
- Framer Motion
- D3.js (knowledge graph)
- Axios

</td>
<td valign="top" width="33%">

### Backend
- Node.js 20 + Express v5
- MongoDB + Mongoose
- Redis + BullMQ
- Puppeteer (scraping fallback)
- Tesseract.js (OCR)
- Nodemailer
- Multer + Cloudinary

</td>
<td valign="top" width="33%">

### AI & Infrastructure
- Groq (text generation) + Gemini (embeddings and text fallback)
- Pinecone (Vector DB)
- Render (Hosting)
- MongoDB Atlas
- Redis Cloud
- Cloudinary (File Storage)

</td>
</tr>
</table>

---

## 📁 Project Structure

```
raven-ai/
├── Frontend/                    # React + Vite SPA
│   └── src/
│       ├── features/            # Feature-sliced architecture
│       │   ├── auth/            # Login, signup, OTP, password reset
│       │   ├── saves/           # Core save CRUD + detail view
│       │   ├── collections/     # Collection management
│       │   ├── tags/            # Tag management
│       │   ├── clusters/        # AI clusters view
│       │   ├── graph/           # D3 knowledge graph
│       │   └── user/            # Profile + settings
│       ├── components/
│       │   ├── common/          # SaveCard, FilterTabs, modals
│       │   ├── layout/          # AppLayout, Topbar, Sidebar
│       │   └── ui/              # shadcn primitives + custom
│       ├── app/                 # Redux store + UI slice
│       ├── lib/                 # Axios instance, React Query client, utils
│       └── hooks/               # useDebounce, useIsMobile
│
├── Backend/                     # Node.js + Express REST API
│   └── src/
│       ├── routes/              # Auth, saves, collections, tags, clusters, graph
│       ├── controllers/         # Request handlers
│       ├── models/              # Mongoose schemas (User, SaveItem, Tag, Collection)
│       ├── services/
│       │   ├── scraper.service.js      # Web scraping pipeline
│       │   ├── ai.service.js           # Groq + Gemini provider wrapper
│       │   ├── aiProcessor.service.js  # Full AI pipeline
│       │   ├── embedding.service.js    # Vector processing + Pinecone
│       │   ├── clustering.service.js   # K-Means clustering
│       │   └── dbscan.service.js       # DBSCAN clustering
│       ├── workers/             # BullMQ background workers
│       ├── jobs/                # Queue definitions
│       ├── middlewares/         # Auth, rate limiting, validation, error handling
│       └── config/              # DB, Redis, Cloudinary, Pinecone, Mailer
│
└── Extension/                   # Chrome browser extension
    ├── manifest.json            # MV3 manifest
    ├── popup.html / popup.js    # Extension UI
    ├── background.js            # Service worker + context menus
    └── content.js               # Token bridge (web app ↔ extension)

```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- MongoDB Atlas account
- Redis Cloud account (or local Redis)
- Groq API key — [console.groq.com/keys](https://console.groq.com/keys)
- Gemini API key — [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
- Pinecone account — [pinecone.io](https://pinecone.io)
- Cloudinary account — [cloudinary.com](https://cloudinary.com)
- Gmail account with App Password for email

### Backend Setup

```bash
# Clone the repository
git clone https://github.com/NasimReja077/raven-ai.git
cd raven-ai/Backend

# Install dependencies
npm install

# Install Puppeteer's Chrome binary
npx puppeteer browsers install chrome

# Create environment file
cp .env.sample .env
# Fill in all required values in .env

# Start development server
npm run dev
```

**Backend `.env` reference:**

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_jwt_refresh_secret
OTP_SECRET=your_otp_secret

# Redis
REDIS_URL=redis://default:password@host:6379

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# AI
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.8-flash
GEMINI_EMBED_MODEL=gemini-embedding-001

# Pinecone
PINECONE_API_KEY=your_pinecone_key
PINECONE_INDEX=raven
PINECONE_NAMESPACE=__default__
PINECONE_EMBEDDING_FIELD=embedding
PINECONE_TEXT_FIELD=chunk_text
# Optional: use the host from this exact index to skip describeIndex lookup.
# PINECONE_INDEX_HOST=your-index-host.svc.region.pinecone.io

# Email (Gmail App Password)
EMAIL_USER=your.email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM_TEAM_NAME=Raven AI Team
EMAIL_MAX_ATTEMPTS=4
EMAIL_RETRY_DELAY_MS=10000
EMAIL_WORKER_CONCURRENCY=5
EMAIL_FALLBACK_DIRECT=true

# Local development runs workers separately. Render Free can run them in the API.
RUN_WORKERS=false
SAVE_WORKER_CONCURRENCY=1

# Optional: only set if Puppeteer cannot find its installed Chrome.
# Find its executable path with: npx puppeteer browsers list
# PUPPETEER_EXECUTABLE_PATH=/absolute/path/to/chrome

# Frontend URL (for CORS + email links)
FRONTEND_URL=http://localhost:5173
```

`EMAIL_MAX_ATTEMPTS` defaults to `4`; it is the number of delivery attempts
before an email is moved to the dead-letter queue. `EMAIL_FALLBACK_DIRECT`
defaults to `true`: if RabbitMQ is unavailable, the API attempts direct email
delivery. Set it to `false` to fail the email request instead. The direct
fallback requires valid SMTP credentials.

`PUPPETEER_EXECUTABLE_PATH` is optional. Puppeteer normally locates the Chrome
binary installed by `npx puppeteer browsers install chrome`. If it cannot,
run `npx puppeteer browsers list` and set this variable to the full executable
path shown for Chrome on that machine.

The backend generates Gemini embeddings with 1024 dimensions. The Pinecone
index must declare `PINECONE_EMBEDDING_FIELD` (normally `embedding`) as a
`dense_vector` field with dimension `1024`. For text-search fallback,
`PINECONE_TEXT_FIELD` (normally `chunk_text`) must be a `string` field with
`full_text_search` enabled. Pinecone does not allow changing a document
index's schema after creation, so create a new index with these fields if the
current schema is missing them, then update `PINECONE_INDEX` and
`PINECONE_INDEX_HOST` in Render. The backend generates embeddings itself;
`PINECONE_USE_INTEGRATED_EMBED` is not a supported backend setting. After
switching indexes, reprocess saves with the authenticated
`POST /api/saves/:id/reprocess` endpoint.

For Render Free, set `RUN_WORKERS=true` and `SAVE_WORKER_CONCURRENCY=1` in the
backend service environment so it processes save jobs in the same web service.
For local development, leave `RUN_WORKERS=false` and start the worker processes
separately as shown below. The default save-worker concurrency is `3` when the
setting is omitted.

In another terminal, start the email worker (and, if needed, the save-processing
worker):

```bash
npm run worker
npm run save-worker
```

### Docker

Copy `Backend/.env.sample` to `Backend/.env`, then set distinct strong JWT
and OTP secrets along with your email, Google OAuth, Cloudinary, Groq, Gemini
and Pinecone credentials. Compose builds and serves the frontend at
`http://localhost:5173` (using host port 5175 to avoid conflicting with the
local Vite server on port 5174), and starts the API, Redis-backed BullMQ `save-worker`,
and RabbitMQ email worker. The frontend image defaults to the API at
`http://localhost:5001/api`; override `VITE_API_URL` when building for another
host. Start the stack with:

```bash
docker compose up --build
```

The API is available at `http://localhost:5001`. Set the Google OAuth callback
URL in Google Cloud to `http://localhost:5001/api/auth/google/callback` for
local Docker, or to the public API URL used by your deployment.

### Frontend Setup

```bash
cd raven-ai/Frontend

# Install dependencies
npm install

# Create environment file
cp .env.sample .env
# Set VITE_API_URL=http://localhost:5000/api

# Start development server
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## Deployment

### Render Setup

**Backend (Web Service)**
- Root Directory: `Backend`
- Build Command: `npm install && npx puppeteer browsers install chrome`
- Start Command: `npm start`
- Node Version: 20

**Frontend (Static Site)**
- Root Directory: `Frontend`
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`

**Environment Variables**

Backend:
```
NODE_ENV=production
FRONTEND_URL=https://your-frontend.onrender.com
MONGODB_URI=...
JWT_SECRET=...
JWT_REFRESH_SECRET=...
REDIS_URL=...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
GROQ_API_KEY=...
GROQ_MODEL=openai/gpt-oss-20b
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-3.8-flash
GEMINI_EMBED_MODEL=gemini-embedding-001
PINECONE_API_KEY=...
PINECONE_INDEX=raven-embeddings
EMAIL_USER=...
EMAIL_PASS=...
```

Frontend:
```
VITE_API_URL=https://your-backend.onrender.com/api
```

---

## Chrome Extension Setup

1. Open Chrome and go to `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `Extension/` folder
5. Click the Raven AI icon in your toolbar to save any page

---

## 👤 Author

**Nasim Reja Mondal**

- 💼 GitHub: [@NasimReja077](https://github.com/NasimReja077)
- 🔗 LinkedIn: [linkedin.com/in/nasim-reja-mondal](https://linkedin.com/in/nasim-reja-mondal)
- 📧 Email: rejanasim611@gmail.com

---

<div align="center">

**Built with 🖤 by Nasim Reja Mondal**

*"Like the raven, Raven remembers everything — so you don't have to."*

</div>
