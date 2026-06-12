# Calm Execution OS

A premium personal self-regulation and execution operating system built with React + Vite.

## Features

- **Today** — Daily intention, focus, priorities, affirmations & daily scores
- **Identidade & Gratidão** — Identity assumption system with gratitude bank (Lei da Suposição)
- **Planner** — Weekly project planner with AI-generated 7-day breakdown
- **Execution** — Deep work timer with progress ring and session history
- **Awareness** — Focus distraction tracking and pattern analysis
- **Regulation** — Emotional check-in, breathing timer, grounding prompts
- **Reflection** — Night reflection journal
- **Analytics** — Score trends and weekly pattern charts
- **Anchor** — Personal purpose and grounding image

All data is stored in **localStorage** — private, on-device, no backend needed.

---

## Local Development

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

---

## Deploy to Vercel

### Option 1 — Vercel CLI (fastest)

```bash
npm install -g vercel
vercel
```

Follow the prompts. Vercel will auto-detect Vite.

### Option 2 — GitHub + Vercel Dashboard

1. Push this folder to a GitHub repository:

```bash
git init
git add .
git commit -m "Initial commit — Calm Execution OS"
git remote add origin https://github.com/YOUR_USER/calm-execution-os.git
git push -u origin main
```

2. Go to [vercel.com](https://vercel.com) → **Add New Project** → Import your repo.

3. Vercel settings (auto-detected, no changes needed):
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

4. Click **Deploy**. Done.

---

## Tech Stack

- [React 18](https://react.dev)
- [Vite 5](https://vitejs.dev)
- [Recharts](https://recharts.org)
- LocalStorage for persistence (no backend)
