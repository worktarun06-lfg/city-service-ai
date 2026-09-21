# CITYServ

**Assistance in choosing the right government service.**

CITYServ is a service concierge: describe what you need in plain language and it identifies the correct government service, the office that handles it, and every step from application to completion — including appointment booking, secure fee payment, and live tracking of anything you report.

---

## What Customers Can Do

| Area | What it does |
| --- | --- |
| **AI Service Finder** (`/recommend`) | Describe your need in plain language → top-3 matched services with relevance %, department, required documents, steps, and a "why was this recommended?" explanation. |
| **Services Catalog** (`/services`) | 30+ services across 12 categories with search, category filters, and a location filter. |
| **Service Details** (`/services/:id`) | Overview, documents, process, fees, availability — plus Book Appointment, Pay Fee, Save, and Ask AI actions, and customer reviews. |
| **Appointments** (`/appointments`) | Reserve a slot at a service centre: pick service, date, centre, and time (booked slots are struck through), with confirmation and reference lookup. |
| **Checkout** (`/checkout`) | Order summary with fee breakdown and UPI / card / net-banking payment (simulated), ending in a printable receipt. |
| **Issue Reporting** (`/grievances`) | Validated report form with photo upload, complaint ID, and a Submitted → Assigned → In Progress → Resolved tracking timeline. |
| **Reviews** (on service pages) | Star-rating reviews with moderation (removal) in the admin console. |
| **My CITYServ** (`/dashboard`, sign-in required) | Upcoming appointments, payment history with totals, active reports, saved services, and personalized recommendations. |
| **Preferences** (`/profile`) | City, language, service interests, and notification settings that feed recommendations. |
| **Admin Console** (`/admin`) | Customers, requests, open/resolved reports, AI stats, four charts, bookings management (status changes), reviews moderation, and the payments ledger. |

Sign-in is one tap with email OTP, or use "Continue as Guest."

---

## Tech Stack

- **React 19 + TypeScript + Vite** with `react-router`
- **Tailwind CSS v4** design tokens in `src/index.css`
- **shadcn/ui** primitives, **Lucide** icons, **Framer Motion**, **Recharts**
- **Convex Auth** (template) protects `/dashboard` and `/profile`
- **localStorage** stores preferences, saved services, bookings, payments, reviews, and reports — no backend setup needed

## Run the Project

```bash
bun install        # or npm install
bun run dev        # or npm run dev
```

Open `http://localhost:5173`. Everything works immediately on mock data.

## Project Structure

```
src/
├── components/
│   ├── chat/Chatbot.tsx               # floating concierge assistant
│   ├── grievances/{GrievanceForm,StatusTimeline}.tsx
│   ├── layout/{Navbar,Footer,SiteLayout}.tsx
│   └── services/{ServiceCard,RecommendationCard}.tsx
├── data/services.ts                   # 30+ service dataset
├── lib/
│   ├── recommend.ts                   # explainable mock matching engine
│   └── storage.ts                     # typed localStorage store + hooks
└── pages/
    ├── Landing  Recommend  Services  ServiceDetails
    ├── Appointments  Checkout  Grievances
    ├── Dashboard  Profile  Admin  About
```

## How the Matching Engine Works

`src/lib/recommend.ts` scores every service against the customer's words: phrase matches in keywords weigh most, then whole-word and prefix matches, then name/category/description overlap. The top results are normalized into a relevance percentage with a plain-language reason, so every recommendation is explainable. Swap-in point for a real model, below.

## Connecting a Real AI Backend

The UI depends only on the `Recommendation` shape in `src/lib/recommend.ts`:

1. **Add a Convex action** (`src/convex/ai.ts`, `"use node"`) that sends the query plus the service dataset to an LLM and returns `{ serviceIds, reasons }`. Read the API key from `process.env` (set it in the project's Keys tab) — it never reaches the browser.
2. **Replace `getRecommendations()`** in `src/lib/recommend.ts` with a call to that action, mapping the response into the same shape.
3. For the chatbot, replace `mockChatResponse()` in `src/components/chat/Chatbot.tsx` the same way.

No component changes are required — cards, suggestions, and explanations render whatever the engine returns.

## UX Guarantees

- Every button does something real: navigation, search, filters, booking, payment, saving, reporting, tracking
- Validation on all forms; loading, empty, and error states throughout
- Fully responsive (mobile nav drawer, stacked layouts), keyboard-accessible controls, aria labels on icon actions
- No placeholder copy — all text is realistic service content
