# Teachera

**Teachera** is a three-sided platform connecting aspiring educators in Indonesia with international school students and their parents, through a structured 10-week IGCSE tutoring certification program.

🌐 **Live:** https://MKhairulHamid.github.io/teachera/

---

## What It Does

- **Educators** complete a 20-stage video portfolio program (2 stages/week, 10 weeks), peer-reviewing each other to unlock the next week
- **Parents** browse verified tutors with public video proof of teaching quality
- **Students** track progress through their tutor's profile

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS v4 |
| Routing | React Router v6 (HashRouter for GitHub Pages) |
| i18n | react-i18next (English + Indonesian) |
| Icons | Lucide React |
| Backend | Supabase (Auth + PostgreSQL + RLS) |
| Deploy | GitHub Pages via GitHub Actions |

---

## Local Development

```bash
# 1. Clone
git clone https://github.com/MKhairulHamid/teachera.git
cd teachera

# 2. Install
npm install

# 3. Set env vars
cp .env.example .env
# Edit .env with your Supabase URL and anon key

# 4. Run database migration
# Paste supabase/migrations/001_initial_schema.sql into your Supabase SQL editor

# 5. Start dev server
npm run dev
```

---

## Project Structure

```
src/
├── components/
│   ├── layout/        # Navbar, AppLayout
│   └── ui/            # Button, Card, Badge, Input
├── contexts/          # AuthContext
├── lib/               # supabase.ts, i18n.ts
├── locales/           # en/common.json, id/common.json
├── pages/
│   ├── auth/          # Login, Register, VerifyEmail, ForgotPassword
│   ├── educator/      # Dashboard, Stage, PeerReview, Profile, Onboarding
│   ├── parent/        # Browse, Dashboard
│   └── public/        # Landing, TutorProfile
└── types/             # database.ts
supabase/
└── migrations/        # 001_initial_schema.sql
.github/
└── workflows/         # deploy.yml (GitHub Pages)
```

---

## Environment Variables

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Add these as **GitHub Secrets** (`Settings → Secrets → Actions`) for the CI deploy to inject them at build time.
