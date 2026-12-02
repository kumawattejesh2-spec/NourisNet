# NourishNet — AI-Powered Smart College Mess Management Ecosystem

> **Better Food. Smarter Decisions. Less Waste.**
> Built for **JK Lakshmipat University (JKLU), Jaipur, Rajasthan, India**.

NourishNet connects anonymous student dining feedback, weekly menu planning, live Jaipur weather intelligence (Open-Meteo), and food waste tracking into a unified decision-support platform for Mess Administrators.

---

## Core Principles

1. **Two User Categories Only**:
   - **Student** — 100% anonymous portal (`/student`). No account, no login, no name/email/roll number required.
   - **Mess Admin** — Authenticated portal (`/admin`) protected by PBKDF2-hashed credentials and `httpOnly` JWT sessions.
2. **Evidence-Grounded AI & Rule-Based Intelligence**:
   - Modular services (`FeedbackAnalysisService`, `WeatherIntelligenceService`, `WasteAnalysisService`, `MenuRecommendationService`).
   - Supports optional LLM narrative summaries when `GEMINI_API_KEY` or `OPENAI_API_KEY` is configured on the backend; transparently falls back to deterministic rule-based statistical analysis (`Rule-Based Statistical Analysis`) or `Insufficient Data` when unavailable.
3. **Human-in-the-Loop Control**:
   - AI recommends; the Mess Administrator always reviews, accepts, modifies, or rejects before publishing any menu change.

---

## Architecture Overview

```text
NourishNet/
├── backend/
│   ├── src/
│   │   ├── config/          # env.ts, constants.ts, store.ts (JSON persistent store)
│   │   ├── controllers/     # auth, menu, feedback, weather, consumption, recommendation, analytics, reports, admin
│   │   ├── engine/          # Explainable rule-based menu scorer & composer
│   │   ├── middleware/      # JWT authenticate, authorize('mess_admin'), rateLimiter, errorHandler
│   │   ├── routes/          # /api/public/*, /api/auth/*, /api/admin/*, domain routes
│   │   ├── scripts/         # seedAdmin.ts (secure CLI admin initialization)
│   │   └── services/
│   │       ├── ai/llmClient.ts
│   │       ├── feedbackAnalysis.service.ts
│   │       ├── weatherIntelligence.service.ts
│   │       ├── wasteAnalysis.service.ts
│   │       └── menuRecommendation.service.ts
│   └── data/nourishnet_store.json
└── frontend/
    └── src/
        ├── features/public/  # LandingPage, AboutPage, HowItWorksPage, LoginPage
        ├── features/student/ # StudentHomePage, MenuexplorerPage, WeeklymenuPage, FoodfeedbackPage
        └── features/admin/   # AdminOverviewPage, MenumanagementPage, StudentfeedbackPage,
                              # WeatherIntelligencePage, WastagePage, RecommendationsPage,
                              # InventoryPage, ReportsPage, SettingsPage
```

---

## Setup & Installation

### 1. Prerequisites
- Node.js 18+ (20+ recommended)
- npm

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `backend/.env`:
```env
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
JWT_SECRET=replace-with-a-strong-random-secret

# Initial Mess Administrator Account
ADMIN_EMAIL=admin@jklu.edu.in
ADMIN_PASSWORD=<choose-a-strong-password>
ADMIN_NAME=Chef Rajesh Kumar

# Optional LLM API Key (leave empty for transparent rule-based analysis)
GEMINI_API_KEY=
OPENAI_API_KEY=
AI_MODEL=gemini-2.0-flash

# JKLU Jaipur Coordinates for Open-Meteo
MESS_LATITUDE=26.9124
MESS_LONGITUDE=75.7873
MESS_CITY=Jaipur, Rajasthan
```

### 4. Initialize Mess Admin Account
No admin passwords are stored in frontend code. Initialize or update the administrator account via `backend/.env` or the CLI seed script:
```bash
npm run seed:admin --workspace backend -- admin@jklu.edu.in "YourStrongPassword" "Chef Rajesh Kumar"
```

### 5. Run Development or Production Servers
```bash
# Development (runs backend on :4000 and frontend on :5173)
npm run dev

# Typecheck & Production Build
npm run typecheck
npm run build
```

---

## Key Features

- **Landing Page (`/`)**: Premium green & cream SaaS experience with interactive student menu preview, Framer Motion animations, and the 6-step NourishNet loop.
- **Anonymous Student Portal (`/student`)**:
  - Overview with today's date, quick menu navigation, food & nutrition insights, and anonymous session submission status (no weather widgets).
  - Today's Menu (`/student/menu`) organized into Breakfast, Lunch, Evening Snacks, and Dinner with dish descriptions, imagery, dietary tags, and real aggregate ratings.
  - Weekly Menu (`/student/weekly-menu`) with Monday–Sunday switcher.
  - Food Feedback (`/student/feedback`) supporting individual dish ratings (1–5 stars), overall meal experience ratings, feedback categories, optional improvement notes, and duplicate-submission protection without collecting any PII.
- **Mess Admin Portal (`/admin`)**:
  - Dashboard Overview with real KPIs, liked/disliked dish highlights, waste trends, Jaipur weather, and pending decisions.
  - Weekly Menu Management with Monday–Sunday planner, Dish Catalog CRUD, Draft vs. Published workflow.
  - AI Student Feedback Intelligence with multi-filter analytics and 8-part summary report.
  - Weather Intelligence with live 7-day Open-Meteo forecast, heat/rain/cool alerts, and Accept/Modify/Reject actions.
  - Food Waste Management with `prepared`, `consumed`, `remaining`, and `discarded` validation (`kg`, `g`, `portions`, `L`), charts, and AI waste report.
  - Reports & Analytics covering all 6 operational reports with real CSV downloads and printable PDF support.

---

## Documentation
- [API Reference](docs/API.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database & Persistence](docs/DATABASE.md)
