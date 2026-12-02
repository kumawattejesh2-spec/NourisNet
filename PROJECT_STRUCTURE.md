# NourishNet — Project Structure & Architecture Blueprint

> Smart College Mess Management and Food Recommendation Platform
> Status: architecture only. No application code is included. This is the reference for building module by module.

---

## Table of Contents

1. Project Overview
2. Technology Stack
3. System Architecture
4. Complete Folder Tree
5. File-by-File Responsibilities
6. Frontend Architecture
7. Backend Architecture
8. Database Architecture
9. API Endpoint Map
10. Recommendation Engine Architecture
11. Authentication and Authorization
12. Data Flow Diagrams
13. Development Roadmap
14. Dependency Map
15. Future Scalability Considerations

---

## 1. Project Overview

**Goal:** Better food decisions, better resource management, less food waste.

NourishNet connects student feedback, weather, inventory, historical menu performance, and wastage records. A rule-based recommendation engine turns them into a suggested menu with quantities and an explanation. The mess administrator always has the final say.

### Roles

| Role | Purpose | Portal prefix |
|---|---|---|
| `student` | Gives feedback, votes, sets preferences, views menus | `/student/*` |
| `mess_admin` | Runs a single mess: menus, inventory, wastage, recommendations, reports | `/admin/*` |
| `super_admin` | Platform-level: users, messes, settings, global analytics | `/super/*` |

### Core loop (the product in one picture)

```mermaid
flowchart LR
  A[Student feedback<br/>Mess Pulse] --> E[Recommendation Engine]
  B[Weather] --> E
  C[Inventory] --> E
  D[History: ratings,<br/>consumption, waste] --> E
  E --> F[Recommendation +<br/>Why This Menu]
  F --> G{Admin review}
  G -->|accept / edit| H[Published menu]
  G -->|reject| E
  H --> I[Meal served]
  I --> J[Record prepared / consumed / remaining]
  J --> K[Wastage + ratings]
  K --> D
```

### Honesty rule
The first engine is **rule-based and heuristic**. UI labels must say "Rule-based recommendation" (and "Demo data" for seeded data). No claim of ML accuracy or real savings.

---

## 2. Technology Stack

| Layer | Choice | Reason |
|---|---|---|
| Frontend | React 18 + TypeScript + Vite | Fast dev loop, typed |
| Styling | Tailwind CSS | Consistent design tokens |
| Routing | React Router v6 | Nested role-based layouts |
| Server state | TanStack Query (recommended addition) | Caching, loading/error states, refetch after mutations |
| Forms/validation | React Hook Form + Zod | Shared schema style with backend |
| Icons / Charts | Lucide React / Recharts | As specified |
| Backend | Node.js + Express + TypeScript | As specified |
| Validation | Zod | One validation library on both sides |
| DB access | `pg` + repository pattern (plain SQL) | Transparent, beginner-friendly; no ORM magic |
| Database | PostgreSQL (local or Supabase Postgres) | Relational data, strong constraints |
| Auth | JWT in httpOnly cookie + bcrypt | Safe from XSS token theft |
| Security | helmet, cors, express-rate-limit | Baseline hardening |
| Logging | pino (or morgan for start) | Debugging |
| Tests | Vitest (both sides) + Supertest (API) | Same runner everywhere |

**Deliberate modifications to your stack (both optional):**
- TanStack Query is added for server-state handling. Without it you hand-write loading/error/refetch logic on every page.
- Plain SQL repositories are used instead of an ORM. If you prefer Prisma, only the `repositories/` layer changes.

**Architecture style:** modular monolith. One backend process, one database, features separated by folders.

---

## 3. System Architecture

```mermaid
flowchart TB
  subgraph Client[Browser: React SPA]
    PUB[Public site]
    STU[Student portal]
    ADM[Mess admin portal]
    SUP[Super admin portal]
    API[Centralized API client]
  end
  subgraph Server[Express API: modular monolith]
    MW[Middleware: auth, RBAC, validate, errors]
    RT[Routes] --> CT[Controllers] --> SV[Services] --> RP[Repositories]
    ENG[Recommendation Engine<br/>pure TypeScript module]
    SV --> ENG
  end
  DB[(PostgreSQL)]
  WX[Weather provider<br/>adapter, optional]
  PUB & STU & ADM & SUP --> API --> MW --> RT
  RP --> DB
  ENG -. via service .-> WX
```

**Layer rules (enforced by convention):**

| Layer | May call | Must not |
|---|---|---|
| Route | Middleware, Controller | Contain logic |
| Controller | Service, validators | Touch the DB, hold business rules |
| Service | Repositories, other services, engine | Use `req`/`res` |
| Repository | DB only | Contain business rules |
| Engine | Nothing outside itself (data is passed in) | Import Express, DB, or React |

The last rule is what lets you swap the rule-based engine for an AI model later.

---

## 4. Complete Folder Tree

```
nourishnet/
├── README.md
├── PROJECT_STRUCTURE.md
├── .gitignore
├── package.json                    # root scripts (run both apps) - optional
│
├── docs/
│   ├── PROJECT_OVERVIEW.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   ├── API.md
│   ├── RECOMMENDATION_ENGINE.md
│   ├── DEMO_GUIDE.md               # demo journey + what is simulated
│   └── ROADMAP.md
│
├── database/
│   ├── migrations/
│   │   ├── 001_extensions_and_enums.sql
│   │   ├── 002_users_and_messes.sql
│   │   ├── 003_dishes_and_inventory.sql
│   │   ├── 004_meals_and_menus.sql
│   │   ├── 005_feedback_and_voting.sql
│   │   ├── 006_consumption_and_waste.sql
│   │   ├── 007_recommendations.sql
│   │   ├── 008_system_tables.sql
│   │   └── 009_indexes_and_views.sql
│   ├── seeds/
│   │   ├── 01_messes_users.sql
│   │   ├── 02_dishes_ingredients.sql
│   │   ├── 03_history_menus.sql
│   │   ├── 04_feedback_votes.sql
│   │   ├── 05_consumption_waste.sql
│   │   └── seed.ts                 # runs seeds, generates the 400 demo students deterministically
│   └── README.md
│
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/
│       ├── server.ts               # starts HTTP server
│       ├── app.ts                  # builds Express app, mounts middleware/routes
│       ├── config/
│       │   ├── env.ts
│       │   ├── db.ts
│       │   └── constants.ts
│       ├── middleware/
│       │   ├── authenticate.ts
│       │   ├── authorize.ts
│       │   ├── validate.ts
│       │   ├── rateLimiter.ts
│       │   ├── errorHandler.ts
│       │   └── notFound.ts
│       ├── routes/
│       │   ├── index.ts
│       │   ├── auth.routes.ts
│       │   ├── student.routes.ts
│       │   ├── feedback.routes.ts
│       │   ├── polls.routes.ts
│       │   ├── menu.routes.ts
│       │   ├── inventory.routes.ts
│       │   ├── consumption.routes.ts
│       │   ├── recommendation.routes.ts
│       │   ├── analytics.routes.ts
│       │   ├── reports.routes.ts
│       │   ├── announcement.routes.ts
│       │   ├── notification.routes.ts
│       │   └── admin.routes.ts     # super admin: users, messes, settings
│       ├── controllers/            # one per route file, same base name
│       ├── services/               # one per domain (see §5)
│       ├── repositories/           # one per table group
│       ├── validators/             # Zod schemas per domain
│       ├── engine/                 # recommendation engine (framework-free)
│       │   ├── index.ts
│       │   ├── types.ts
│       │   ├── config.ts
│       │   ├── feedbackAnalyzer.ts
│       │   ├── weatherAnalyzer.ts
│       │   ├── inventoryChecker.ts
│       │   ├── historyAnalyzer.ts
│       │   ├── demandEstimator.ts
│       │   ├── quantityEstimator.ts
│       │   ├── scorer.ts
│       │   ├── menuComposer.ts
│       │   ├── confidence.ts
│       │   └── explainer.ts
│       ├── integrations/
│       │   └── weather/
│       │       ├── weatherProvider.ts   # interface
│       │       ├── openWeatherProvider.ts
│       │       └── mockWeatherProvider.ts
│       ├── types/
│       │   ├── express.d.ts        # req.user typing
│       │   └── domain.types.ts
│       └── utils/
│           ├── AppError.ts
│           ├── asyncHandler.ts
│           ├── dates.ts
│           ├── units.ts
│           └── pagination.ts
│
└── frontend/
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.ts
    ├── tsconfig.json
    ├── index.html
    ├── .env.example
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── routes/
        │   ├── index.tsx
        │   ├── ProtectedRoute.tsx
        │   ├── RoleRoute.tsx
        │   ├── studentRoutes.tsx
        │   ├── adminRoutes.tsx
        │   └── superRoutes.tsx
        ├── layouts/
        │   ├── PublicLayout.tsx
        │   ├── StudentLayout.tsx
        │   ├── AdminLayout.tsx
        │   ├── SuperAdminLayout.tsx
        │   └── AuthLayout.tsx
        ├── app/
        │   ├── providers.tsx       # Query client, Auth, Toast
        │   ├── AuthContext.tsx
        │   └── ToastContext.tsx
        ├── api/
        │   ├── client.ts           # fetch wrapper
        │   └── endpoints.ts
        ├── components/
        │   ├── ui/                 # Button, Card, Input, Select, Modal, Badge, Tabs, Table, Skeleton, EmptyState, ErrorState, Toast, ConfirmDialog
        │   ├── forms/              # FormField, RatingInput, QuantityInput, DishPicker
        │   ├── charts/             # ChartCard, TrendLineChart, ComparisonBarChart, ScatterPlot, DonutChart
        │   ├── navigation/         # Sidebar, Topbar, MobileNav, NavConfig.ts
        │   └── shared/             # StatCard, PageHeader, DemoDataBadge, MealCard, DishChip
        ├── features/
        │   ├── public/             # landing, about, how-it-works, login, register
        │   ├── student/
        │   │   ├── home/
        │   │   ├── mess-pulse/
        │   │   ├── menu-explorer/
        │   │   ├── weekly-menu/
        │   │   ├── food-feedback/
        │   │   ├── preferences/
        │   │   ├── activity/
        │   │   └── profile/
        │   ├── admin/
        │   │   ├── overview/
        │   │   ├── menu-management/
        │   │   ├── recommendations/
        │   │   ├── inventory/
        │   │   ├── wastage/
        │   │   ├── student-feedback/
        │   │   ├── analytics/
        │   │   ├── reports/
        │   │   └── settings/
        │   └── super-admin/
        │       ├── system-overview/
        │       ├── user-management/
        │       ├── mess-management/
        │       ├── global-analytics/
        │       └── system-settings/
        ├── hooks/
        ├── types/
        ├── utils/
        ├── constants/
        ├── assets/
        └── styles/
            ├── index.css
            └── tokens.css
```

Each `features/<role>/<module>/` folder follows the same internal pattern:

```
<module>/
├── pages/        <Module>Page.tsx
├── components/   module-only components
├── hooks/        useXxx.ts (wraps queries/mutations)
├── services/     xxxService.ts (calls api/client)
└── types/        xxx.types.ts
```

Create sub-folders only when a module actually has more than one file for them.

---

## 5. File-by-File Responsibilities

Legend: **Used by** = who consumes it. **Depends on** = what it imports.

### 5.1 Root and documentation

| File | Purpose |
|---|---|
| `README.md` | Setup, run commands, demo accounts, what is simulated |
| `docs/DEMO_GUIDE.md` | The 12-step demo journey, with demo credentials and expected results |
| `docs/API.md` | Mirror of §9, updated as endpoints are built |
| `docs/DATABASE.md` | Mirror of §8 plus ER diagram |
| `docs/RECOMMENDATION_ENGINE.md` | Weights, formulas, assumptions, limitations |
| `docs/ROADMAP.md` | Phase checklist with tick-offs |

### 5.2 Backend: config, middleware, utils

| File | Purpose / functionality | Used by | Depends on |
|---|---|---|---|
| `server.ts` | Loads env, starts listening | Node entry | `app.ts`, `config/env.ts` |
| `app.ts` | Creates Express app; mounts helmet, cors, JSON parser, cookie parser, `/api` router, `notFound`, `errorHandler` | `server.ts`, tests | middleware, `routes/index.ts` |
| `config/env.ts` | Reads and validates environment variables with Zod; fails fast if missing | everywhere | zod |
| `config/db.ts` | Creates the `pg` Pool, exports `query()` and `withTransaction()` | repositories, services needing transactions | `env.ts` |
| `config/constants.ts` | Roles, meal types, unit lists, status enums | all backend layers | none |
| `middleware/authenticate.ts` | Reads JWT from cookie, verifies, attaches `req.user` | protected routes | `env.ts`, `userRepository` |
| `middleware/authorize.ts` | `authorize('mess_admin', 'super_admin')`; also checks mess scope | routes | `authenticate.ts` |
| `middleware/validate.ts` | Runs a Zod schema over `body/query/params` | routes | `validators/*` |
| `middleware/rateLimiter.ts` | Stricter limits on `/auth/*` | `app.ts`, auth routes | express-rate-limit |
| `middleware/errorHandler.ts` | Converts `AppError`/Zod/DB errors to the standard error shape | `app.ts` | `AppError.ts` |
| `utils/AppError.ts` | Error with `statusCode`, `code`, `details` | services, middleware | none |
| `utils/asyncHandler.ts` | Wraps async controllers so errors reach `errorHandler` | controllers | none |
| `utils/dates.ts` | Date-only handling, week ranges, "today" in the mess timezone | services, engine inputs | none |
| `utils/units.ts` | Unit conversion (g/kg, ml/l, plate/portion) | inventory, quantity estimator | constants |
| `utils/pagination.ts` | Parse `page`/`limit`, build meta | list endpoints | none |

### 5.3 Backend: domain layers

One row per domain. Each domain has a route, controller, service, repository, and validator with the same base name.

| Domain | Service responsibility | Repository tables | Key cross-service calls |
|---|---|---|---|
| `auth` | Register, login, logout, current user, password hashing | `users` | none |
| `student` | Profile, preferences CRUD, activity history | `users`, `student_preferences`, `meal_feedback`, `menu_votes`, `dish_suggestions` | none |
| `feedback` | Submit meal and dish ratings, list/aggregate feedback for admin, suggestions | `meal_feedback`, `dish_ratings`, `dish_suggestions` | notifies admin; marks recommendation as "stale" |
| `polls` | Create polls with options, cast votes, tally, close polls | `menu_polls`, `poll_options`, `menu_votes` | feeds engine |
| `menu` | Dish catalog, menu create/edit/schedule/publish, weekly view, history | `dishes`, `meals`, `menu_items` | `announcement`, `notification` on publish |
| `inventory` | Ingredient CRUD, stock updates, consumption, low-stock detection, requirement calculation from recipes | `inventory_items`, `inventory_transactions`, `dish_ingredients` | consumed by engine |
| `consumption` | Record prepared / consumed / remaining per menu item, compute waste, write waste records | `meal_consumption`, `food_waste_records` | inventory deduction, analytics refresh |
| `recommendation` | Gather engine input, run engine, save result and factors, handle accept/edit/reject/publish | `recommendations`, `recommendation_items`, `recommendation_factors`, `weather_snapshots` | engine, menu, inventory, weather provider |
| `analytics` | Aggregated wastage, ratings, popularity vs waste, trend series, quantity-improvement hints | views and read-only queries | none |
| `reports` | Daily/weekly/monthly report assembly; CSV export | analytics repository | analytics service |
| `announcement` / `notification` | Announcements; per-user notifications | `announcements`, `notifications` | called by menu, inventory, recommendation |
| `admin` (super) | Users, messes, settings, categories, global stats | `users`, `messes`, `system_settings`, `dish_categories`, `audit_logs` | analytics |

### 5.4 Backend: recommendation engine files

Details in §10.

| File | Purpose |
|---|---|
| `engine/index.ts` | Public entry: `generateRecommendation(input, config) -> output` |
| `engine/types.ts` | `EngineInput`, `EngineOutput`, `DishCandidate`, `Factor` |
| `engine/config.ts` | Default weights, thresholds, safety buffers (overridable from system settings) |
| `engine/feedbackAnalyzer.ts` | Per-dish sentiment from ratings, votes, suggestions, preferences |
| `engine/weatherAnalyzer.ts` | Per-dish weather suitability modifier (soft) |
| `engine/inventoryChecker.ts` | Can the dish be made? Shortfall list |
| `engine/historyAnalyzer.ts` | Past popularity, consumption ratio, waste ratio, repetition penalty |
| `engine/demandEstimator.ts` | Expected attendance and per-dish uptake share |
| `engine/quantityEstimator.ts` | Preparation quantity and ingredient requirements |
| `engine/scorer.ts` | Combines sub-scores into a dish score |
| `engine/menuComposer.ts` | Picks a balanced set of dishes per meal (category slots) |
| `engine/confidence.ts` | Confidence from data volume and consistency |
| `engine/explainer.ts` | Builds factor list and plain-language "Why This Menu" text |
| `integrations/weather/*` | Interface plus real and mock providers; service picks one by env |

### 5.5 Frontend: shared infrastructure

| File | Purpose | Used by | Depends on |
|---|---|---|---|
| `main.tsx` | Mounts React, imports styles | Vite | `App.tsx` |
| `App.tsx` | Wraps `Providers` and the router | `main.tsx` | `routes`, `app/providers` |
| `app/providers.tsx` | QueryClient, AuthProvider, ToastProvider | `App.tsx` | contexts |
| `app/AuthContext.tsx` | Current user, `login`, `logout`, `register`, bootstrap via `/auth/me`, role helpers | guards, layouts, all features | `api/client`, auth service |
| `app/ToastContext.tsx` | Success/error notifications | everywhere | none |
| `api/client.ts` | Single fetch wrapper: base URL, credentials, JSON, error normalization, 401 handling | all feature services | env |
| `api/endpoints.ts` | Path constants, so URLs are not scattered | feature services | none |
| `routes/index.tsx` | Root route table | `App.tsx` | role route files |
| `routes/ProtectedRoute.tsx` | Redirect to login if unauthenticated; loading while bootstrapping | route tree | `AuthContext` |
| `routes/RoleRoute.tsx` | Redirect to the user's own portal if role mismatches | route tree | `AuthContext` |
| `routes/*Routes.tsx` | Route definitions per portal, lazy-loaded pages | `routes/index.tsx` | feature pages |
| `layouts/*Layout.tsx` | Shell per portal: Sidebar + Topbar + `<Outlet/>`; mobile drawer | route tree | navigation components |
| `components/navigation/NavConfig.ts` | Single source of truth for the menu items per role | layouts | route paths |
| `components/ui/*` | Design-system primitives (see tree) | all features | Tailwind tokens |
| `components/forms/*` | Reusable inputs: star rating, quantity with unit, dish multi-select | features | ui |
| `components/charts/*` | Recharts wrappers with consistent colors, empty/loading states | analytics, wastage, overview | Recharts |
| `components/shared/DemoDataBadge.tsx` | "Demo data" / "Rule-based" labels | dashboards, recommendations | none |
| `components/shared/StatCard.tsx` | KPI tile with trend indicator | overview pages | ui |
| `hooks/` | `useDebounce`, `useMediaQuery`, `useDisclosure` | features | none |
| `types/` | Shared API/domain types mirrored from backend | services | none |
| `constants/` | Meal types, roles, unit lists, route paths | features | none |
| `styles/tokens.css` | CSS variables: forest green, fresh green, lime, warm off-white, warning, danger | Tailwind config | none |

### 5.6 Frontend: feature modules

Each page has a service file (`<name>Service.ts`) and a hook file where needed.

**Public (`features/public/`)**

| Page | Purpose |
|---|---|
| `LandingPage.tsx` | Hero, problem, approach, workflow, features, demo impact metrics (labeled), final CTA |
| `AboutPage.tsx` | Vision and approach |
| `HowItWorksPage.tsx` | 8-step workflow visual |
| `LoginPage.tsx` / `RegisterPage.tsx` | Forms; redirect by role after login; demo-account quick fill |

**Student (`features/student/`)**

| Module | Page | Key components | Service calls |
|---|---|---|---|
| home | `StudentHomePage` | TodayMeals, WeeklyPreview, AnnouncementList, QuickFeedback | menu, announcements |
| mess-pulse | `MessPulsePage` | RatingCard, DishPreferenceForm, SuggestDishForm, PollCard | feedback, polls |
| menu-explorer | `MenuExplorerPage` | MealTabs, DishGrid, HistoryList | menu |
| weekly-menu | `WeeklyMenuPage` | WeekGrid | menu |
| food-feedback | `FoodFeedbackPage` | MealFeedbackForm (satisfaction, taste, portion, comment) | feedback |
| preferences | `PreferencesPage` | LikedDishes, DislikedDishes, DietaryNotes | student |
| activity | `MyActivityPage` | RatingsHistory, SuggestionsHistory, VotesHistory | student |
| profile | `ProfilePage` | ProfileForm, PasswordForm | auth/student |

**Mess admin (`features/admin/`)**

| Module | Page | Key components | Service calls |
|---|---|---|---|
| overview | `AdminOverviewPage` | KPIs, TodayMeals, LowStockAlerts, PendingRecommendations, RecentWaste | analytics, inventory, recommendation |
| menu-management | `MenuManagementPage`, `MenuEditorPage` | DishCatalogTable, MealScheduler, PublishDialog | menu |
| recommendations | `RecommendationsPage`, `RecommendationDetailPage` | GenerateForm (date, meal, expected students, weather), RecommendedDishList, QuantityEditor, **WhyThisMenuPanel**, ConfidenceMeter, ApprovalBar | recommendation |
| inventory | `InventoryPage` | IngredientTable, StockUpdateModal, ConsumptionForm, RequirementsView | inventory |
| wastage | `WastagePage` | RecordMealOutcomeForm, WasteTable, WasteSummary | consumption |
| student-feedback | `StudentFeedbackPage` | RatingsSummary, PopularUnpopular, SuggestionsList, Trends | feedback |
| analytics | `AnalyticsPage` | TrendChart, MealComparison, PopularityVsWaste, QuantityHints | analytics |
| reports | `ReportsPage` | PeriodPicker, ReportView, ExportButton | reports |
| settings | `AdminSettingsPage` | MessProfile, MealTimings, ThresholdSettings | admin/settings |

**Super admin (`features/super-admin/`)**: `SystemOverviewPage`, `UserManagementPage` (students and mess admins, activate/deactivate), `MessManagementPage`, `GlobalAnalyticsPage`, `SystemSettingsPage` (categories, engine weights, feedback windows).

---

## 6. Frontend Architecture

### 6.1 Routing hierarchy

```mermaid
flowchart TB
  R["/"] --> PL[PublicLayout]
  PL --> L1["/ landing"]
  PL --> L2["/about"]
  PL --> L3["/how-it-works"]
  R --> AL[AuthLayout]
  AL --> LG["/login"]
  AL --> RG["/register"]
  R --> PR[ProtectedRoute]
  PR --> RS[RoleRoute: student] --> SL[StudentLayout] --> S["/student/*"]
  PR --> RA[RoleRoute: mess_admin] --> AD[AdminLayout] --> A["/admin/*"]
  PR --> RU[RoleRoute: super_admin] --> SA[SuperAdminLayout] --> U["/super/*"]
```

| Portal | Paths |
|---|---|
| Student | `/student`, `/student/mess-pulse`, `/student/menu`, `/student/weekly`, `/student/feedback`, `/student/preferences`, `/student/activity`, `/student/profile` |
| Mess admin | `/admin`, `/admin/menus`, `/admin/recommendations`, `/admin/recommendations/:id`, `/admin/inventory`, `/admin/wastage`, `/admin/feedback`, `/admin/analytics`, `/admin/reports`, `/admin/settings` |
| Super admin | `/super`, `/super/users`, `/super/messes`, `/super/analytics`, `/super/settings` |

### 6.2 Role-based layouts and navigation
- Each layout renders the sidebar from `NavConfig.ts` using its role key. Add a page once there, and it appears in the nav.
- Mobile: sidebar collapses into a drawer plus a bottom tab bar for the student portal (4–5 main items).
- Guards are UX only. Real protection is on the backend.

### 6.3 State management
| State type | Where |
|---|---|
| Auth/user | `AuthContext` |
| Server data (menus, inventory, feedback…) | TanStack Query, keyed by domain (`['inventory', messId]`) |
| Notifications/toasts | `ToastContext` |
| Local form state | React Hook Form |
| UI state (modals, tabs) | component `useState` |

No Redux needed.

### 6.4 API access
Pages → hooks (`useInventory`) → feature service (`inventoryService.ts`) → `api/client.ts`. Components never call `fetch`. After a mutation, invalidate related query keys (e.g. updating inventory invalidates `inventory` and `recommendations`).

### 6.5 Loading, error, empty states
Every data-driven component renders one of: `Skeleton` (loading), `ErrorState` with retry (error), `EmptyState` with a call to action (no data), or content. These are standard UI components, so all pages behave consistently.

### 6.6 Mock-data fallback (optional, for demo without a database)
Keep a `mockApi` adapter behind the same service signatures, selected by `VITE_USE_MOCK=true`, persisted in `localStorage`. Because pages only talk to services, swapping is invisible to them. Build this only if you need a no-backend demo.

---

## 7. Backend Architecture

### 7.1 Request pipeline

```
Request → helmet/cors → JSON/cookie parser → rateLimiter (auth) → route
        → authenticate → authorize(role) → validate(schema)
        → controller → service → repository → PostgreSQL
        → response  (errors → errorHandler)
```

### 7.2 Conventions
- **Success shape:** `{ "data": ..., "meta": { "page", "limit", "total" } }` (`meta` only for lists)
- **Error shape:** `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }`
- **Status codes:** 200, 201, 400 validation, 401 unauthenticated, 403 forbidden, 404, 409 conflict, 422 business-rule violation, 500.
- **Mess scoping:** all queries for `student` and `mess_admin` are filtered by `req.user.messId`. Super admin can pass `messId`.
- **Transactions:** required for publishing a menu, recording consumption (consumption + waste + inventory deduction), and accepting a recommendation.
- **Dates:** `date` fields are `YYYY-MM-DD`; timestamps are ISO 8601 UTC.

### 7.3 Validation
Zod schemas in `validators/`. Types are inferred from schemas and reused in services. Business rules (e.g. "consumed cannot exceed prepared") are checked in services and return `422`.

---

## 8. Database Architecture

PostgreSQL. UUID primary keys (`gen_random_uuid()`), `created_at`/`updated_at` timestamps on every table (omitted below for brevity).

### 8.1 Entity relationship overview

```mermaid
erDiagram
  messes ||--o{ users : has
  users ||--o| student_preferences : has
  users ||--o{ meal_feedback : writes
  users ||--o{ menu_votes : casts
  messes ||--o{ meals : schedules
  meals ||--o{ menu_items : contains
  dishes ||--o{ menu_items : used_in
  dishes ||--o{ dish_ingredients : needs
  inventory_items ||--o{ dish_ingredients : used_by
  inventory_items ||--o{ inventory_transactions : logs
  meals ||--o{ meal_feedback : receives
  meal_feedback ||--o{ dish_ratings : includes
  menu_polls ||--o{ poll_options : offers
  poll_options ||--o{ menu_votes : receives
  menu_items ||--o| meal_consumption : measured_by
  menu_items ||--o| food_waste_records : wastes
  messes ||--o{ recommendations : receives
  recommendations ||--o{ recommendation_items : proposes
  recommendations ||--o{ recommendation_factors : explained_by
  messes ||--o{ announcements : posts
  users ||--o{ notifications : gets
```

### 8.2 Tables

**Enums:** `user_role(student, mess_admin, super_admin)`, `meal_type(breakfast, lunch, dinner)`, `meal_status(draft, scheduled, published, completed, cancelled)`, `stock_status(in_stock, low, out)`, `txn_type(purchase, consumption, adjustment, wastage)`, `rec_status(pending, accepted, modified, rejected, published)`, `poll_status(open, closed)`, `diet_type(veg, non_veg, egg, vegan)`.

#### `messes`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| name | text NOT NULL | |
| location | text | |
| capacity | int CHECK > 0 | |
| timezone | text DEFAULT 'Asia/Kolkata' | |
| meal_timings | jsonb | `{breakfast:{start,end},...}` |
| is_active | boolean DEFAULT true | |

#### `users`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| mess_id | uuid FK → messes | NULL for super_admin |
| role | user_role NOT NULL | |
| full_name | text NOT NULL | |
| email | citext UNIQUE NOT NULL | |
| password_hash | text NOT NULL | |
| student_code | text | roll/enrollment number; UNIQUE per mess (partial index) |
| hostel, year_of_study | text, int | optional |
| is_active | boolean DEFAULT true | |
| is_demo | boolean DEFAULT false | marks generated demo users |
| last_login_at | timestamptz | |

Constraint: `CHECK (role = 'super_admin' OR mess_id IS NOT NULL)`.

#### `student_preferences` (1:1 with student)
| Column | Type | Notes |
|---|---|---|
| user_id | uuid PK, FK → users ON DELETE CASCADE | |
| diet | diet_type | |
| liked_dish_ids | — | **not stored here**; see `student_dish_preferences` |
| allergies | text[] | |
| notes | text | |

#### `student_dish_preferences` (many-to-many with a polarity)
| Column | Type | Notes |
|---|---|---|
| user_id | uuid FK | |
| dish_id | uuid FK | |
| preference | smallint CHECK IN (1, -1) | 1 = like, -1 = dislike |
| PK | (user_id, dish_id) | |

#### `dish_categories`
`id`, `name` UNIQUE (e.g. Main, Bread, Rice, Dal, Sabzi, Dessert, Beverage), `slot_order` int. Managed by super admin.

#### `dishes` (catalog; reusable across menus)
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| mess_id | uuid FK | |
| name | text NOT NULL | UNIQUE (mess_id, name) |
| category_id | uuid FK → dish_categories | |
| diet | diet_type | |
| meal_types | meal_type[] | which meals it suits |
| serving_unit | text | e.g. `kg`, `portion`, `litre` |
| grams_per_portion | numeric | for converting demand to quantity |
| weather_tags | text[] | `hot`, `cold`, `rainy`, `light`, `warm`, `heavy` |
| is_active | boolean | |

#### `inventory_items` (ingredients)
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| mess_id | uuid FK | |
| name | text | UNIQUE (mess_id, name) |
| unit | text NOT NULL | canonical unit (kg, l, pcs) |
| quantity_available | numeric CHECK >= 0 | current stock |
| reorder_level | numeric | low-stock threshold |
| stock_status | stock_status | maintained by service |
| avg_daily_consumption | numeric | optional, updated from transactions |

#### `dish_ingredients` (recipe)
| Column | Type | Notes |
|---|---|---|
| dish_id | uuid FK | |
| inventory_item_id | uuid FK | |
| qty_per_portion | numeric CHECK > 0 | in item's unit |
| PK | (dish_id, inventory_item_id) | |

#### `inventory_transactions`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| inventory_item_id | uuid FK | |
| type | txn_type | |
| quantity | numeric | positive; direction implied by `type` |
| meal_id | uuid FK NULL | linked meal for consumption |
| performed_by | uuid FK → users | |
| note | text | |

Stock is the running result of this log. Update `quantity_available` in the same transaction as the insert.

#### `meals` (a scheduled meal instance)
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| mess_id | uuid FK | |
| meal_date | date | |
| meal_type | meal_type | |
| status | meal_status | |
| expected_students | int | |
| published_at | timestamptz | |
| created_by | uuid FK | |
| UNIQUE | (mess_id, meal_date, meal_type) | |

#### `menu_items` (dishes within a meal)
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| meal_id | uuid FK ON DELETE CASCADE | |
| dish_id | uuid FK | |
| planned_quantity | numeric | in dish `serving_unit` |
| source_recommendation_item_id | uuid FK NULL | traceability |
| UNIQUE | (meal_id, dish_id) | |

#### `meal_feedback` (one per student per meal)
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| meal_id | uuid FK | |
| student_id | uuid FK | |
| overall_rating | smallint 1–5 | |
| taste_rating | smallint 1–5 | |
| portion_rating | smallint 1–5 | |
| comment | text | |
| UNIQUE | (meal_id, student_id) | |

#### `dish_ratings` (optional per-dish detail of a feedback)
`feedback_id` FK, `dish_id` FK, `rating` 1–5, PK `(feedback_id, dish_id)`. This is what lets the engine learn per dish.

#### `dish_suggestions`
`id`, `mess_id`, `student_id`, `dish_name`, `dish_id NULL` (linked if it matches the catalog), `note`, `status (new, reviewed, adopted)`.

#### `menu_polls`, `poll_options`, `menu_votes`
| Table | Columns |
|---|---|
| `menu_polls` | id, mess_id, title, meal_type, target_date, status, closes_at, created_by |
| `poll_options` | id, poll_id FK, dish_id FK NULL, label |
| `menu_votes` | id, poll_id FK, option_id FK, student_id FK, UNIQUE (poll_id, student_id) |

One vote per student per poll is enforced by the unique constraint.

#### `meal_consumption` (actuals, per menu item)
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| menu_item_id | uuid FK UNIQUE | one record per served item |
| actual_attendance | int | meal-level value repeated or kept on `meals` (see note) |
| prepared_quantity | numeric CHECK >= 0 | |
| consumed_quantity | numeric CHECK >= 0 | |
| remaining_quantity | numeric | |
| recorded_by | uuid FK | |
| CHECK | `consumed_quantity <= prepared_quantity` | |

Note: store `actual_attendance` once on `meals` (`meals.actual_attendance`) to avoid repeating it per item.

#### `food_waste_records` (waste detail)
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| menu_item_id | uuid FK UNIQUE | |
| waste_quantity | numeric CHECK >= 0 | = prepared − consumed, computed by service at write time |
| waste_percentage | numeric | = waste / prepared × 100 |
| reason | text | over-prepared, low turnout, quality, other |
| disposal | text | discarded, reused, donated |

To avoid inconsistency, `consumption.service` writes `meal_consumption` and `food_waste_records` in one transaction, and analytics always reads from the view `v_item_outcomes` that recomputes from prepared/consumed. Stored waste figures are for the audit trail only.

#### `weather_snapshots`
`id`, `mess_id`, `snapshot_date`, `temperature_c`, `condition` (clear, cloudy, rain…), `humidity`, `source` (`api` | `mock` | `manual`). UNIQUE `(mess_id, snapshot_date)`.

#### `recommendations`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| mess_id | uuid FK | |
| meal_date, meal_type | date, meal_type | |
| expected_students | int | input used |
| weather_snapshot_id | uuid FK NULL | |
| status | rec_status | |
| confidence_score | numeric 0–1 | |
| engine_version | text | e.g. `rule-based-v1` |
| explanation | text | generated summary |
| input_snapshot | jsonb | engine inputs at generation time (audit and replay) |
| resulting_meal_id | uuid FK NULL | set when published |
| decided_by, decided_at | uuid, timestamptz | |

#### `recommendation_items`
`id`, `recommendation_id` FK, `dish_id` FK, `score` numeric, `suggested_quantity` numeric, `final_quantity` numeric NULL (admin edit), `estimated_demand` numeric, `expected_waste_pct` numeric, `inventory_ok` boolean, `shortfalls` jsonb, `included` boolean (admin can remove).

#### `recommendation_factors`
`id`, `recommendation_id` FK, `recommendation_item_id` FK NULL (NULL = overall factor), `factor_type` (feedback, weather, inventory, history, demand, waste, repetition), `label`, `impact` numeric (-1..1), `weight` numeric, `detail` text. This table powers the "Why This Menu?" panel.

#### Support tables
| Table | Columns |
|---|---|
| `announcements` | id, mess_id, title, body, audience, created_by, expires_at |
| `notifications` | id, user_id FK, type, title, body, link, read_at |
| `system_settings` | key PK, value jsonb, scope (`global`/mess_id) — engine weights, feedback windows |
| `audit_logs` | id, actor_id, action, entity, entity_id, metadata jsonb |

### 8.3 Views (read-optimized, avoid duplicate stored data)
| View | Purpose |
|---|---|
| `v_item_outcomes` | menu_item + dish + meal + prepared/consumed/waste/waste% |
| `v_dish_stats` | per dish: avg rating, rating count, avg consumption ratio, avg waste %, times served, last served |
| `v_meal_summary` | per meal: attendance, total prepared/consumed/waste, avg rating |
| `v_daily_waste` | per day and meal type totals for trend charts |

### 8.4 Indexes
| Index | Reason |
|---|---|
| `users(mess_id, role)` | user lists |
| `meals(mess_id, meal_date)` | weekly/today queries |
| `menu_items(meal_id)`, `(dish_id)` | joins, history per dish |
| `meal_feedback(meal_id)`, `(student_id)` | aggregates, student activity |
| `dish_ratings(dish_id)` | dish averages |
| `menu_votes(poll_id, option_id)` | tallies |
| `inventory_items(mess_id, stock_status)` | alerts |
| `inventory_transactions(inventory_item_id, created_at)` | history |
| `recommendations(mess_id, status, meal_date)` | pending list |
| `notifications(user_id, read_at)` | unread badge |

### 8.5 Seed data (labelled demo)
- 1–2 demo messes, 1 mess admin each, 1 super admin, **400 demo students** (`is_demo = true`, generated deterministically from a seeded RNG so numbers are identical on every run).
- ~40 dishes with recipes, ~30 ingredients with realistic stock.
- 8 weeks of past meals with feedback, consumption, and waste, internally consistent (consumed ≤ prepared; attendance ≤ student count).
- One open poll and a few suggestions.

---

## 9. API Endpoint Map

Base path: `/api`. Auth = cookie session. Roles: **S** student, **M** mess admin, **A** super admin. `*` means any authenticated user.

### 9.1 `/api/auth`
| Method | Endpoint | Purpose | Role | Request | Response |
|---|---|---|---|---|---|
| POST | `/auth/register` | Student self-registration | public | `{fullName,email,password,studentCode,messId}` | `{user}` 201 |
| POST | `/auth/login` | Login, set cookie | public | `{email,password}` | `{user}` |
| POST | `/auth/logout` | Clear cookie | * | — | 204 |
| GET | `/auth/me` | Current user | * | — | `{user}` |
| PATCH | `/auth/password` | Change password | * | `{currentPassword,newPassword}` | 204 |

### 9.2 `/api/students`
| Method | Endpoint | Purpose | Role | Request | Response |
|---|---|---|---|---|---|
| GET | `/students/me/profile` | Own profile | S | — | `{profile}` |
| PATCH | `/students/me/profile` | Update profile | S | `{fullName,hostel,...}` | `{profile}` |
| GET | `/students/me/preferences` | Preferences | S | — | `{diet,allergies,likes[],dislikes[]}` |
| PUT | `/students/me/preferences` | Save preferences | S | same | `{preferences}` |
| GET | `/students/me/activity` | Ratings, suggestions, votes history | S | `?page` | `{ratings[],suggestions[],votes[]}` |
| GET | `/students` | List/search students | M, A | `?q,page,limit` | `{data[],meta}` |

### 9.3 `/api/feedback`
| Method | Endpoint | Purpose | Role | Request | Response |
|---|---|---|---|---|---|
| POST | `/feedback/meals/:mealId` | Submit meal feedback (+dish ratings) | S | `{overall,taste,portion,comment,dishRatings[{dishId,rating}]}` | `{feedback}` 201; 409 if duplicate |
| GET | `/feedback/meals/:mealId/mine` | Own feedback for a meal | S | — | `{feedback|null}` |
| POST | `/feedback/suggestions` | Suggest a dish | S | `{dishName,note}` | `{suggestion}` |
| GET | `/feedback/suggestions` | List suggestions | M | `?status` | `{data[],meta}` |
| PATCH | `/feedback/suggestions/:id` | Mark reviewed/adopted | M | `{status}` | `{suggestion}` |
| GET | `/feedback/summary` | Averages, popular/unpopular dishes | M | `?from,to,mealType` | `{avgRatings,popular[],unpopular[],trend[]}` |
| GET | `/feedback` | Raw feedback list | M | `?mealId,dishId,page` | `{data[],meta}` |

### 9.4 `/api/polls`
| Method | Endpoint | Purpose | Role | Request | Response |
|---|---|---|---|---|---|
| GET | `/polls` | Open/closed polls | S, M | `?status` | `{data[]}` (students see own vote) |
| POST | `/polls` | Create poll | M | `{title,mealType,targetDate,options[],closesAt}` | `{poll}` |
| POST | `/polls/:id/vote` | Vote | S | `{optionId}` | `{poll tally}`; 409 if already voted |
| PATCH | `/polls/:id/close` | Close poll | M | — | `{poll}` |
| GET | `/polls/:id/results` | Tally | M | — | `{options[{label,votes}]}` |

### 9.5 `/api/menus`
| Method | Endpoint | Purpose | Role | Request | Response |
|---|---|---|---|---|---|
| GET | `/menus/today` | Today's published meals | S, M | — | `{meals[]}` |
| GET | `/menus/week` | Weekly menu | S, M | `?start` | `{days[]}` |
| GET | `/menus/history` | Past menus | S, M | `?from,to,page` | `{data[],meta}` |
| GET | `/menus/meals/:id` | Meal with items | S, M | — | `{meal,items[]}` |
| POST | `/menus/meals` | Create meal (draft) | M | `{date,mealType,expectedStudents,items[{dishId,plannedQuantity}]}` | `{meal}` |
| PUT | `/menus/meals/:id` | Edit meal and items | M | same | `{meal}` |
| POST | `/menus/meals/:id/publish` | Publish; notifies students | M | — | `{meal}` |
| DELETE | `/menus/meals/:id` | Delete draft | M | — | 204 |
| GET | `/menus/dishes` | Dish catalog | S, M | `?q,category,diet` | `{data[]}` |
| POST | `/menus/dishes` | Add dish (+recipe) | M | `{name,categoryId,diet,ingredients[]}` | `{dish}` |
| PUT | `/menus/dishes/:id` | Edit dish | M | same | `{dish}` |
| GET | `/menus/categories` | Dish categories | * | — | `{data[]}` |

### 9.6 `/api/inventory`
| Method | Endpoint | Purpose | Role | Request | Response |
|---|---|---|---|---|---|
| GET | `/inventory` | List items | M | `?q,status` | `{data[]}` |
| POST | `/inventory` | Add ingredient | M | `{name,unit,quantity,reorderLevel}` | `{item}` |
| PATCH | `/inventory/:id` | Edit item | M | partial | `{item}` |
| POST | `/inventory/:id/transactions` | Purchase/consumption/adjustment | M | `{type,quantity,mealId?,note}` | `{item,transaction}`; 422 if stock would go below 0 |
| GET | `/inventory/:id/transactions` | History | M | `?page` | `{data[],meta}` |
| GET | `/inventory/alerts` | Low/out of stock | M | — | `{data[]}` |
| GET | `/inventory/requirements` | Ingredient needs for a planned meal | M | `?mealId` | `{items[{name,required,available,shortfall}]}` |

### 9.7 `/api/consumption`
| Method | Endpoint | Purpose | Role | Request | Response |
|---|---|---|---|---|---|
| POST | `/consumption/meals/:mealId` | Record actual outcome | M | `{actualAttendance,items[{menuItemId,prepared,consumed,reason?,disposal?}]}` | `{summary,items[with wastePct]}`; 422 if consumed > prepared |
| GET | `/consumption/meals/:mealId` | View recorded outcome | M | — | same |
| GET | `/consumption/pending` | Completed meals missing outcomes | M | — | `{data[]}` |

### 9.8 `/api/recommendations`
| Method | Endpoint | Purpose | Role | Request | Response |
|---|---|---|---|---|---|
| POST | `/recommendations/generate` | Run engine | M | `{date,mealType,expectedStudents?,weatherOverride?}` | `{recommendation{id,items[],factors[],confidence,explanation,engineVersion,isSimulated:true}}` |
| GET | `/recommendations` | List | M | `?status` | `{data[],meta}` |
| GET | `/recommendations/:id` | Detail with factors | M | — | full recommendation |
| PATCH | `/recommendations/:id/items/:itemId` | Edit quantity / include flag | M | `{finalQuantity?,included?}` | `{item}` |
| POST | `/recommendations/:id/accept` | Accept as-is or with edits | M | — | `{recommendation,draftMeal}` |
| POST | `/recommendations/:id/reject` | Reject | M | `{reason?}` | `{recommendation}` |
| POST | `/recommendations/:id/publish` | Create/publish meal from it | M | — | `{meal}` |
| GET | `/recommendations/weather` | Current weather input | M | `?date` | `{snapshot}` |

### 9.9 `/api/analytics`
| Method | Endpoint | Purpose | Role | Response |
|---|---|---|---|---|
| GET | `/analytics/overview` | KPIs for admin dashboard | M | `{expectedStudents,todayMeals,satisfaction,recentWastePct,pendingRecs,lowStock}` |
| GET | `/analytics/waste/trend` | Waste over time (`?from,to,granularity`) | M | `{series[]}` |
| GET | `/analytics/waste/by-meal` | Meal-wise comparison | M | `{data[]}` |
| GET | `/analytics/waste/by-dish` | Dish-wise waste | M | `{data[]}` |
| GET | `/analytics/popularity-vs-waste` | Scatter data | M | `{points[{dish,avgRating,wastePct}]}` |
| GET | `/analytics/quantity-hints` | Over/under-preparation suggestions | M | `{hints[]}` |
| GET | `/analytics/participation` | Feedback participation | M, A | `{rate,series[]}` |
| GET | `/analytics/global` | Cross-mess stats | A | `{messes[],totals}` |

### 9.10 `/api/reports`
| Method | Endpoint | Purpose | Role | Response |
|---|---|---|---|---|
| GET | `/reports/daily` | `?date` | M | `{summary,meals[]}` |
| GET | `/reports/weekly` | `?weekStart` | M | `{summary,days[]}` |
| GET | `/reports/monthly` | `?month` | M | `{summary,weeks[]}` |
| GET | `/reports/export` | CSV (`?type,period`) | M | `text/csv` |

### 9.11 `/api/announcements` and `/api/notifications`
| Method | Endpoint | Purpose | Role |
|---|---|---|---|
| GET | `/announcements` | Active announcements | S, M |
| POST | `/announcements` | Create | M |
| DELETE | `/announcements/:id` | Remove | M |
| GET | `/notifications` | Own notifications | * |
| PATCH | `/notifications/:id/read` | Mark read | * |
| POST | `/notifications/read-all` | Mark all read | * |

### 9.12 `/api/admin` (super admin)
| Method | Endpoint | Purpose | Role |
|---|---|---|---|
| GET | `/admin/overview` | Platform stats | A |
| GET / POST | `/admin/users` | List, create (incl. mess admins) | A |
| PATCH | `/admin/users/:id` | Edit, activate/deactivate, change role | A |
| GET / POST | `/admin/messes` | List, create | A |
| PATCH | `/admin/messes/:id` | Edit/deactivate | A |
| GET / PUT | `/admin/settings` | System and engine settings | A |
| GET / POST / PATCH | `/admin/categories` | Dish categories | A |
| GET | `/admin/audit-logs` | Activity log | A |

Mess-level settings for mess admins use `GET/PUT /api/messes/me/settings` (role M).

---

## 10. Recommendation Engine Architecture

### 10.1 Principles
- **Pure TypeScript module** in `backend/src/engine/`. Input and output are plain objects. No DB, no HTTP.
- **Deterministic and explainable.** Same input gives same output. Every number can be traced to a factor.
- **Versioned.** Outputs carry `engineVersion` (`rule-based-v1`) and `isSimulated: true`.
- **Replaceable.** `index.ts` exposes one function signature. An AI-backed version implements the same signature.

```ts
// contract only (not implementation)
generateRecommendation(input: EngineInput, config: EngineConfig): EngineOutput
```

### 10.2 Input and output

| `EngineInput` | Source (gathered by `recommendation.service`) |
|---|---|
| Mess, date, meal type | request |
| Expected students | request or default from history |
| Dish candidates (with recipes, categories, tags) | `dishes`, `dish_ingredients` |
| Dish stats | `v_dish_stats` |
| Per-dish ratings, votes, suggestions, preferences | feedback, polls, student preferences |
| Inventory | `inventory_items` |
| Recent meals (repetition) | `meals` + `menu_items` (last N days) |
| Past outcomes | `v_item_outcomes` |
| Weather | `weather_snapshots` or provider |

| `EngineOutput` | Stored in |
|---|---|
| Menu items with `score`, `suggestedQuantity`, `estimatedDemand`, `expectedWastePct`, `inventoryOk`, `shortfalls` | `recommendation_items` |
| Ingredient requirements | computed on read from recipes |
| `confidence` (0–1) and label | `recommendations` |
| Factors (overall and per dish) | `recommendation_factors` |
| Plain-language explanation | `recommendations.explanation` |

### 10.3 Components

```mermaid
flowchart LR
  IN[EngineInput] --> FA[Feedback Analyzer]
  IN --> WA[Weather Analyzer]
  IN --> IC[Inventory Checker]
  IN --> HA[History Analyzer]
  IN --> DE[Demand Estimator]
  FA & WA & IC & HA --> SC[Scorer]
  DE --> QE[Quantity Estimator]
  SC --> MC[Menu Composer]
  MC --> QE
  QE --> CF[Confidence]
  SC & QE & CF --> EX[Explainer]
  EX --> OUT[EngineOutput]
```

| # | Component | Question it answers | Output | Notes |
|---|---|---|---|---|
| 1 | **Feedback Analyzer** | How much do students like this dish? | score 0–1, sample size | Blends average dish rating, poll votes, likes/dislikes from preferences, suggestion mentions. Uses a Bayesian-style average so dishes with few ratings are pulled toward the global mean. |
| 2 | **Weather Analyzer** | Does the weather favor this dish? | modifier, e.g. 0.9–1.1 | Matches `weather_tags` against temperature/condition. **Capped modifier**, never a hard rule. |
| 3 | **Inventory Checker** | Can we cook it for the expected demand? | `ok` flag, shortfalls, coverage ratio | Compares recipe × planned quantity against stock. Dishes with severe shortfall are excluded; minor shortfalls are flagged. |
| 4 | **History Analyzer** | How has it performed and how recently was it served? | popularity, consumption ratio, waste ratio, repetition penalty | Uses `v_dish_stats` and recent meals. |
| 5 | **Demand Estimator** | How many people will come, and what share takes each dish? | expected attendance, per-dish uptake | Expected students (input) × historical attendance ratio for that meal type; uptake from past consumed ÷ attendance. |
| 6 | **Quantity Estimator** | How much to prepare? | quantity, expected waste %, ingredient totals | demand × portion size × (1 + safety buffer), adjusted down if the dish historically wastes a lot. |
| 7 | **Scorer** | Which dishes rank best? | final score per dish | Weighted sum of sub-scores (weights from `config.ts` / `system_settings`). |
| 8 | **Menu Composer** | What is a balanced menu? | selected dishes by category slot | Picks the top dishes per category slot (e.g. 1 dal, 1 sabzi, 1 rice/bread), enforces diet mix and no recent repeats. |
| 9 | **Confidence** | How reliable is this? | 0–1 and Low/Medium/High | Based on the amount of feedback and history available, and consistency of ratings. Low data means low confidence, shown openly. |
| 10 | **Explainer** | Why this menu? | factors list and text | Turns top contributing sub-scores into readable sentences. |

**Scoring sketch (to be tuned, documented in `docs/RECOMMENDATION_ENGINE.md`):**

```
dishScore = w_feedback·feedback + w_history·history + w_inventory·inventoryFit
            + w_waste·(1 − wasteRatio) − w_repeat·repetitionPenalty
dishScore *= weatherModifier        // bounded, e.g. 0.9–1.1
```

Default weights are placeholders to be tuned against demo data. They are configuration, not facts.

### 10.4 Orchestration (`recommendation.service`)
1. Load inputs from repositories (and weather via provider).
2. Build `EngineInput`.
3. Call `generateRecommendation`.
4. Save `recommendations`, `recommendation_items`, `recommendation_factors` and the `input_snapshot` in one transaction.
5. Return the saved recommendation. Admin decisions (accept/edit/reject/publish) change `status`, never the engine output.

### 10.5 Continuous learning (honest version)
"Learning" in v1 means the engine's inputs change as data arrives: new ratings shift dish scores, recorded consumption shifts demand and quantities, waste shifts buffers. Nothing is trained. Admin overrides (`final_quantity` vs `suggested_quantity`) are stored so a future model could learn from them.

### 10.6 Replacing it with AI later
- Add `engine/aiEngine.ts` implementing the same function (or an async variant) and choose via `system_settings.engine_mode`.
- Keep the rule-based engine as fallback and baseline for comparison.
- `input_snapshot` gives you ready-made training/evaluation records.

### 10.7 UI labelling
Recommendation screens always show: engine version, a "Rule-based prototype" badge, and a "Demo data" badge when `is_demo` data is in use.

---

## 11. Authentication and Authorization

### 11.1 Authentication
| Aspect | Decision |
|---|---|
| Passwords | bcrypt (cost 10–12), min length validated by Zod |
| Session | Signed JWT (e.g. 1h access) in an `httpOnly`, `SameSite=Lax`, `Secure` (in production) cookie; optional refresh token cookie later |
| Registration | Students only, tied to a mess. Mess admins and super admins are created by a super admin (or seeded) |
| Bootstrap | Frontend calls `GET /auth/me` on load to restore the session |
| CSRF | `SameSite` cookie plus CORS allow-list; add CSRF token if cross-site hosting is needed |
| Brute force | Rate limit on `/auth/login` and `/auth/register` |
| Secrets | JWT secret, DB URL, weather key only in backend `.env` |

### 11.2 Authorization matrix
| Resource | Student | Mess Admin | Super Admin |
|---|---|---|---|
| Own profile/preferences/activity | RW | RW (own) | RW (own) |
| Submit feedback / vote / suggest | ✅ | — | — |
| View published menus | ✅ | ✅ | ✅ |
| Create/edit/publish menus | — | ✅ (own mess) | ✅ (any) |
| Inventory | — | ✅ (own mess) | ✅ (read) |
| Recommendations | — | ✅ (own mess) | ✅ (read) |
| Consumption and waste | — | ✅ (own mess) | ✅ (read) |
| Analytics and reports | — | ✅ (own mess) | ✅ (global) |
| Manage users/messes/settings | — | — | ✅ |

### 11.3 Enforcement layers
1. **Route:** `authenticate` then `authorize(roles)`.
2. **Service:** mess scoping (`messId` from `req.user`, never from the request body for non-super roles) and ownership checks (a student can only read their own feedback).
3. **Database:** foreign keys and constraints. If using Supabase, add Row Level Security as a second line of defence.
4. **Frontend:** `ProtectedRoute`/`RoleRoute` for UX only.

---

## 12. Data Flow Diagrams

### 12.1 Student feedback → recommendation
```mermaid
sequenceDiagram
  participant S as Student UI (FeedbackForm)
  participant API as POST /feedback/meals/:id
  participant C as feedback.controller
  participant V as feedback.service
  participant DB as PostgreSQL
  participant N as notification.service
  S->>API: ratings + comment
  API->>C: authenticate, authorize(S), validate
  C->>V: submitFeedback()
  V->>DB: insert meal_feedback, dish_ratings (unique per student+meal)
  V->>N: flag affected pending recommendations as stale
  V-->>S: 201 + toast
  Note over DB: v_dish_stats now includes this rating
  Note over V: Next "generate" call reads updated stats
```
Admin's feedback page and overview read the same tables through `/feedback/summary`.

### 12.2 Student voting
Vote UI → `POST /polls/:id/vote` → `polls.service` (checks poll open, option belongs to poll) → insert `menu_votes` (unique per student per poll; duplicate → 409) → tally returned. Admin sees `/polls/:id/results`; votes also feed the Feedback Analyzer for the matching dishes.

### 12.3 Inventory update → recommendation
Admin stock form → `POST /inventory/:id/transactions` → `inventory.service` (transaction: insert log, update `quantity_available`, recompute `stock_status`) → low-stock notification if crossing the reorder level → query keys `inventory` and `recommendations` invalidated on the frontend → next generation uses the new stock through the Inventory Checker.

### 12.4 Recommendation generation → publish
```mermaid
flowchart TD
  A[Admin: Generate] --> B[POST /recommendations/generate]
  B --> C[recommendation.service gathers data]
  C --> D[(feedback, history, inventory, weather)]
  D --> E[Engine: score, compose, quantify, explain]
  E --> F[(Save recommendation + items + factors)]
  F --> G[Admin reviews Why This Menu]
  G --> H{Decision}
  H -->|edit quantities| I[PATCH items]
  I --> G
  H -->|reject| J[status = rejected]
  H -->|accept| K[POST accept: create draft meal + menu_items]
  K --> L[POST publish]
  L --> M[Meal published, announcement + notifications to students]
```

### 12.5 Menu publishing
`POST /menus/meals/:id/publish` → validate non-empty items → status `published`, `published_at` set → create announcement/notifications → students' `/menus/today` and `/menus/week` return it. If it came from a recommendation, `recommendations.resulting_meal_id` and status `published` are set in the same transaction.

### 12.6 Meal consumption → wastage → analytics
```mermaid
flowchart LR
  A[Admin: Record outcome form] --> B[POST /consumption/meals/:id]
  B --> C[consumption.service transaction]
  C --> D[meal_consumption rows]
  C --> E[food_waste_records: waste = prepared - consumed, waste% = waste/prepared x 100]
  C --> F[inventory.service: deduct ingredient usage]
  C --> G[meals.status = completed, actual_attendance]
  D & E --> H[(v_item_outcomes, v_daily_waste)]
  H --> I[analytics.service]
  I --> J[Charts, Reports, Quantity hints]
  H --> K[Engine inputs for future recommendations]
```

### 12.7 Analytics updates
There is no separate analytics store. Analytics reads views over the source tables, so numbers update as soon as new records exist. If performance becomes an issue, convert views to materialized views refreshed after consumption recording.

---

## 13. Development Roadmap

Build in this order. Each phase should run end to end before the next begins.

| Phase | Name | Key files | Depends on | Output | Done when |
|---|---|---|---|---|---|
| 1 | **Project Foundation** | Repo, `README`, `docs/`, `.gitignore`, folder skeleton, `.env.example` files | — | Empty but organized workspace, git initialised | Frontend and backend folders exist; both `npm install` succeed |
| 2 | **Frontend Foundation** | Vite+TS+Tailwind config, `tokens.css`, `components/ui/*`, layouts, `routes/*`, `NavConfig.ts`, Landing/About/How-it-works pages | 1 | Public site and empty portal shells with navigation | All routes render; responsive nav works; landing page complete |
| 3 | **Backend Foundation** | `server.ts`, `app.ts`, `config/*`, middleware, `AppError`, `/api/health` | 1 | Running API with error handling | Health route and a deliberate error both return correct shapes |
| 4 | **Database and Authentication** | `database/migrations 001–002, 008`, `db.ts`, `auth.*`, `user` repository, frontend `AuthContext`, Login/Register, route guards | 2, 3 | Real login with roles | Each role logs in and lands in its portal; wrong role is redirected; unauthenticated is blocked |
| 5 | **Student Portal** | migrations 003–005, menu read endpoints, feedback, polls, student profile/preferences, student pages | 4 | Student can view menus, rate, vote, set preferences | Submitted feedback visible in DB and student's activity page; duplicates rejected |
| 6 | **Admin Portal** | Admin layout/pages, overview, feedback summary, announcements, notifications | 5 | Admin sees student input | Student feedback and votes appear on admin pages |
| 7 | **Inventory and Menu Management** | inventory and menu services/pages, dish catalog and recipes, migration 003/004, publish flow, consumption and waste recording (migration 006) | 6 | Full operational loop for admin | Published menu appears for students; stock updates and alerts work; outcome recording calculates correct waste % |
| 8 | **Recommendation Engine** | migration 007, `engine/*`, weather providers, `recommendation.*`, admin recommendation pages incl. Why This Menu, confidence | 7 | Generate, explain, edit, accept, publish | Changing inventory or feedback visibly changes output; engine has unit tests; labelled as rule-based |
| 9 | **Analytics and Reports** | migration 009 views, `analytics.*`, `reports.*`, chart components, Analytics/Reports/Wastage pages, super admin global pages | 7, 8 | Charts and reports | All figures reconcile with raw records; formulas match the spec |
| 10 | **Integration and Testing** | `seed.ts`, demo accounts, `DEMO_GUIDE.md`, API tests, error/empty/loading states audit, responsive pass | all | Demo-ready product | The 12-step demo journey runs without manual DB edits |

**Recommended habit:** finish one vertical slice at a time (migration → repository → service → controller → route → frontend service → page), rather than all backend first.

---

## 14. Dependency Map

### 14.1 Module dependencies

```mermaid
flowchart TD
  auth --> student
  auth --> feedback
  auth --> polls
  auth --> menu
  auth --> inventory
  menu --> inventory
  menu --> notification
  feedback --> notification
  inventory --> notification
  consumption --> menu
  consumption --> inventory
  recommendation --> engine
  recommendation --> menu
  recommendation --> inventory
  recommendation --> feedback
  recommendation --> polls
  recommendation --> consumption
  recommendation --> weather[weather provider]
  analytics --> consumption
  analytics --> feedback
  reports --> analytics
  admin --> analytics
```

### 14.2 Build-order dependencies (what must exist first)
| To build… | You first need… |
|---|---|
| Any protected page | `AuthContext`, route guards, `/auth/*` |
| Student feedback | `meals`, `menu_items`, `dishes` (to rate something) |
| Menu publishing | `dishes`, `meals`, `menu_items`, notifications |
| Consumption recording | published meals, `menu_items` |
| Inventory deduction | `dish_ingredients` (recipes) |
| Recommendations | dishes + recipes, inventory, at least some feedback and consumption history (seed data) |
| Analytics | consumption and waste records (seed data) |

### 14.3 Cross-cutting dependencies
| Concern | Used by |
|---|---|
| `AppError` + `errorHandler` | every backend service and controller |
| `validate` + Zod schemas | every write endpoint |
| `api/client.ts` | every frontend service |
| `components/ui` | every page |
| `NavConfig.ts` | all three layouts |
| Shared types (`frontend/src/types`) | mirror of backend response shapes; keep in sync manually (or later generate from a shared package) |

---

## 15. Future Scalability Considerations

| Area | Now | Later |
|---|---|---|
| Multi-mess | `mess_id` on all tenant tables, super admin role | Row Level Security per mess; per-mess engine settings |
| Engine | Rule-based, synchronous | AI/ML model behind the same interface; background job queue for heavy generation; A/B compare vs baseline using stored `input_snapshot` |
| Analytics | Views | Materialized views, then a reporting schema or warehouse |
| Weather | Provider interface with mock | Real API with caching and a fallback |
| Auth | Cookie JWT | Refresh tokens, SSO with the college (OAuth/SAML), email verification, password reset |
| Notifications | In-app | Email/push/WhatsApp through a notification adapter |
| Files | None | Dish photos in object storage |
| Real-time | Polling/refetch | WebSockets or Supabase Realtime for live polls and alerts |
| Mobile | Responsive web | PWA, then a native client reusing the same REST API |
| Inventory | Manual updates | Supplier integration, barcode scanning, purchase-order suggestions from engine requirements |
| Observability | Basic logs | Structured logs, error tracking, request tracing |
| Testing/CI | Manual and unit tests | CI pipeline running lint, type-check, unit and API tests on every push |
| Data privacy | Basic | Data retention policy, anonymised analytics, audit logs, export/delete on request |
| Deployment | Local | Frontend on a static host, backend on a container host, managed Postgres, environment-based config |

### Known simplifications to revisit
1. Quantities use a single unit per dish; mixed-unit recipes need conversion rules in `utils/units.ts`.
2. Demand uses attendance ratios, not individual-level prediction.
3. Weather is a soft modifier with hand-set tags.
4. Engine weights are untuned placeholders until tested against real mess data.
5. Demo data is synthetic. Any displayed totals must be labelled as demo data and never used as evidence of real impact.
