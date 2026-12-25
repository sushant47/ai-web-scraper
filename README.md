# Full-Stack AI Web Scraper & Summarizer

A full-stack web application built with **Angular 22** and **Node.js (Express)** that takes any public webpage URL, scrapes its main readable text content, and summarizes it using a free AI API (**Google Gemini** or **Groq**).

## Tech Stack
- **Frontend:** Angular 22 (Standalone Components, Signals, `HttpClient`)
- **Backend:** Node.js, Express, Cheerio (HTML parsing)
- **AI Integration:** Google Gemini API (`@google/genai`) **or** Groq API (`groq-sdk`) — both offer free tiers

## Project Structure
```text
ai-web-scraper/
├── backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── angular.json
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   └── src/
│       ├── index.html
│       ├── main.ts
│       ├── styles.css
│       ├── environments/
│       │   ├── environment.ts
│       │   └── environment.development.ts
│       └── app/
│           ├── app.config.ts
│           ├── app.ts
│           ├── app.html
│           └── app.css
└── README.md
```

---

## Local Setup Instructions

### Prerequisites
- **Node.js** v18 or higher
- A free API key from either:
  - [Google AI Studio (Gemini)](https://aistudio.google.com/) **or**
  - [Groq Console](https://console.groq.com/) (fallback if AI Studio blocks key creation)

### 1. Backend Setup
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   npm install
   ```
2. Create your environment file inside the **`backend/`** folder (`backend/.env`):
   ```bash
   cp .env.example .env
   ```
3. Open `backend/.env` and add **one** (or both) free AI API keys:
   ```env
   PORT=3000
   AI_PROVIDER=gemini
   GEMINI_API_KEY=your_gemini_api_key_here

   # Or switch AI_PROVIDER=groq and use a free Groq key instead:
   # AI_PROVIDER=groq
   # GROQ_API_KEY=your_groq_api_key_here
   ```
4. Start the backend server:
   ```bash
   npm start
   ```
   The API will run at `http://localhost:3000`.

### 2. Frontend Setup (Angular)
1. Open a second terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   npm install
   ```
2. Start the Angular dev server:
   ```bash
   npm start
   ```
3. Open `http://localhost:4200` in your browser, paste any webpage URL (e.g., a Wikipedia article or blog post), and click **Summarize**.

> **Note:** Never place your `GEMINI_API_KEY` or `GROQ_API_KEY` inside the Angular `frontend/` folder. Only the public backend URL (`apiUrl`) goes in `frontend/src/environments/environment.ts`.

---

## Deployment Guide

### Deploy Backend (Render)
1. Push this repository to GitHub (confirm `backend/.env` is ignored).
2. On [Render](https://render.com/), create a **New Web Service** connected to your repo.
3. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add Environment Variables: `AI_PROVIDER` (`gemini` or `groq`) and your matching `GEMINI_API_KEY` or `GROQ_API_KEY`.
5. Copy your deployed backend URL (e.g., `https://ai-web-scraper-api.onrender.com`).

### Deploy Frontend (Vercel)
1. Update `frontend/src/environments/environment.ts` with your live Render backend URL and push to GitHub.
2. On [Vercel](https://vercel.com/), import your repo and set:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist/frontend/browser`
3. Deploy and test the live URL!
