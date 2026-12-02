# NourishNet REST API Documentation

Base URL: `http://localhost:4000/api`

---

## 1. Public Student APIs (No Authentication Required)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service health check |
| `GET` | `/public/menu/today` | Today's published meals (Breakfast, Lunch, Evening Snacks, Dinner) enriched with aggregate ratings |
| `GET` | `/public/menu/weekly` | Published 7-day weekly menu |
| `GET` | `/public/dishes` | Dish catalog metadata |
| `GET` | `/public/weather` | Live Jaipur current + 7-day forecast from Open-Meteo (with 30-min cache & graceful fallback) |
| `POST` | `/public/feedback` | Submit anonymous dish or overall meal rating (`anonymousKey`, `mealId`, `dishName`, `feedbackScope`, `rating`, `quickTags`, `comments`) |
| `GET` | `/public/feedback/summary` | Public anonymized aggregate dish ratings and submission counts |

*Compatibility aliases `/menu/today`, `/menu/weekly`, `/feedback/public`, `/feedback/summary` are also active.*

---

## 2. Mess Admin Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/admin/login` (or `/auth/login`) | Authenticate Mess Admin (`email`, `password`), sets `httpOnly` JWT cookie `nourishnet_session` |
| `POST` | `/auth/admin/logout` (or `/auth/logout`) | Clear session cookie |
| `GET` | `/auth/admin/me` (or `/auth/me`) | Return current authenticated Mess Admin |

---

## 3. Protected Mess Admin APIs (`authenticate` + `authorize("mess_admin")`)

### Dashboard & Settings
- `GET /admin/analytics` — Full dashboard overview metrics, trends, liked/disliked dishes, waste & weather summary
- `GET /admin/settings` — Mess profile, meal timings, and AI engine configuration status
- `PUT /admin/settings` — Update mess profile & meal timings

### Menu & Dish Management
- `GET /admin/menu` — All scheduled meals (including `draft` and `published`)
- `POST /admin/menu` — Create/update a meal slot (`serviceDate`, `mealType`, `status`, `timing`, `dishes`)
- `PUT /admin/menu/:id` — Update meal dishes, timing, or publish status
- `DELETE /admin/menu/:id` — Delete scheduled meal
- `GET /admin/dishes` · `POST /admin/dishes` · `PUT /admin/dishes/:id` · `DELETE /admin/dishes/:id`

### AI Student Feedback Intelligence
- `GET /admin/feedback` — Filtered anonymous feedback feed (`from`, `to`, `dish`, `mealType`, `rating`)
- `GET /admin/feedback/analytics` — Rating distributions, dish-wise, meal-wise, and date trends
- `GET /admin/feedback/ai-summary` · `POST /admin/feedback/ai-summary` — Structured 8-question feedback report (`ai-generated`, `rule-based`, or `insufficient-data`)

### Weather Intelligence
- `GET /admin/weather/forecast` — 7-day Jaipur forecast (`?refresh=true` bypasses cache)
- `GET /admin/weather/insights` — Heat/rain/cool alerts and weather-based menu recommendations

### Food Waste Management
- `GET /admin/waste` — List recorded waste entries (`from`, `to`, `mealType`, `dishName`)
- `POST /admin/waste` — Record meal waste (`preparedQuantity`, `consumedQuantity`, `discardedQuantity`, `unit`, `disposalMethod`, `wastageReason`)
- `PUT /admin/waste/:id` — Update waste record with quantity validation
- `DELETE /admin/waste/:id` — Delete waste record
- `GET /admin/waste/analytics` — Totals, dish-wise, meal-wise, daily & weekly waste trends
- `GET /admin/waste/ai-analysis` — Structured 6-question waste intelligence report

### AI Menu Recommendations & Approval History
- `GET /admin/recommendations` · `POST /admin/recommendations/generate` — Combined feedback + weather + waste + inventory menu suggestions
- `GET /admin/recommendations/history` — Past recommendation & decision records
- `PATCH /admin/recommendations/:id/decision` — Record admin `accepted` | `rejected` | `modified` decision with optional `adminNote`

### Reports & Exports
- `GET /admin/reports/overview` (alias `/admin/reports/weekly`) — All 6 unified admin reports
- `GET /admin/reports/export?reportType=feedback|waste|dish-performance|recommendations` — Download real CSV report
