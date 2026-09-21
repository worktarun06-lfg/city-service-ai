# CityAssist AI

**AI-powered recommendations for city / government services.**

Citizens describe their problem in natural language, and CityAssist AI recommends the right municipal service, the responsible department, required documents, step-by-step procedure, eligibility, fees, and timelines — plus a grievance system with live tracking.

---

## Features (Version 1)

| Area | What it does |
| --- | --- |
| **AI Service Finder** (`/recommend`) | Describe a problem in plain language → top-3 matched services with relevance %, department, documents, steps, and a "why was this recommended?" explanation. Includes a realistic AI analysis animation. |
| **Services Directory** (`/services`) | 30+ realistic city services across 12 categories with search, category filters, and a location filter. |
| **Service Details** (`/services/:id`) | Overview, department, required documents, application process, eligibility, fees, processing time, availability, and Start/Save/Ask-AI actions. |
| **AI Chatbot** (floating, all pages) | Mock conversational assistant with typing animation, suggested questions, service cards, document answers, and clear-chat. |
| **Grievances** (`/grievances`) | Validated complaint form (9 categories, optional photo), mock complaint ID (`GRV-2026-10482` format), and ID tracking with a Submitted → Assigned → In Progress → Resolved timeline. |
| **Citizen Dashboard** (`/dashboard`, protected) | Stats, recent activity, personalized recommendations, active grievances, and saved services — all driven from localStorage. |
| **Preferences** (`/profile`, protected) | City, preferred language, service interests, and notification settings that feed personalized recommendations. |
| **Admin Console** (`/admin`) | Citizens, requests, grievance counts, AI stats, charts (monthly requests, grievances by category, service usage share, department load) and recent-activity tables. |
| **About** (`/about`) | Project story, technology concepts (AI, NLP, recommendation algorithms, ML, chatbots), How-It-Works, and SDG 4 + SDG 11 alignment. |

---

## Tech Stack

- **React 19 + TypeScript + Vite** — app shell and routing (`react-router`)
- **Tailwind CSS v4** — modern design tokens in `src/index.css`
- **shadcn/ui** — accessible component primitives
- **Lucide icons** + **Framer Motion** (animations) + **Recharts** (admin charts)
- **Convex Auth** (template) — email-OTP sign-in protects `/dashboard` and `/profile`
- **localStorage** — user preferences, saved services, recent searches, activity, mock grievances

## Run the Project

```bash
bun install        # or npm install
bun run dev        # or npm run dev
```

The app runs at `http://localhost:5173`. No backend setup is needed — the service dataset, recommendation engine, and chatbot are fully local/mock, so everything works immediately.

> The dashboard/profile routes require sign-in (email OTP, or "Continue as Guest" for instant access). This is wired through the template's Convex Auth and works out of the box.

---

## Project Structure

```
src/
├── components/
│   ├── chat/Chatbot.tsx              # floating AI chatbot
│   ├── grievances/GrievanceForm.tsx  # validated complaint form
│   ├── grievances/StatusTimeline.tsx # status timeline + badge
│   ├── layout/{Navbar,Footer,SiteLayout}.tsx
│   └── services/{ServiceCard,RecommendationCard}.tsx
├── data/services.ts                  # 30+ service dataset (categories, departments, docs, steps)
├── lib/
│   ├── recommend.ts                  # mock AI recommendation engine
│   └── storage.ts                    # localStorage store + hooks
└── pages/
    ├── Landing.tsx  Recommend.tsx  Services.tsx  ServiceDetails.tsx
    ├── Grievances.tsx  Dashboard.tsx  Profile.tsx  Admin.tsx  About.tsx
```

## How the Mock AI Works

`src/lib/recommend.ts` implements an explainable, three-stage matcher:

1. **Tokenize & clean** — lowercase, strip punctuation, remove ~50 stop-words.
2. **Score** — for every service: phrase matches in keywords (+12), whole-token matches (+6), prefix matches (+3), name/category/description overlaps (+4/+2/+1).
3. **Explain** — top results are normalized to a 55–98% relevance band with a human-readable reason and the matched keyword chips.

Example: `"street light near my house is broken"` → **Street Light Complaint**; `"I need to pay house tax"` → **Property Tax Payment**; `"I need a birth certificate"` → **Birth Certificate Application**.

---

## Connecting a Real AI API Later

The UI depends only on the shapes in `src/lib/recommend.ts` — swap the engine without touching any component:

**1. Backend (recommended: Convex action)**

```ts
// src/convex/ai.ts
"use node";
import { action } from "./_generated/server";
import { v } from "convex/values";

export const recommend = action({
  args: { query: v.string(), city: v.optional(v.string()), language: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You match citizen requests to services from this dataset. Reply with JSON: {serviceIds: string[], reasons: Record<string,string>}." },
          { role: "user", content: JSON.stringify({ query: args.query, city: args.city, dataset: "…inject src/data/services.ts…" }) },
        ],
      }),
    });
    return (await res.json()) as { serviceIds: string[]; reasons: Record<string, string> };
  },
});
```

**2. Frontend change (single function)**

```ts
// src/lib/recommend.ts
export async function getRecommendationsRemote(query: string, opts: { city?: string }) {
  const data = await useAction(api.ai.recommend).call(query, opts);
  return data.serviceIds.map((id) => ({
    service: getServiceById(id)!,
    relevance: 90,
    reason: data.reasons[id] ?? "AI match",
    matchedTerms: [],
  }));
}
```

Then call it from `Recommend.tsx` / `Chatbot.tsx` where `getRecommendations()` is used today. Add your API key in the project's **Keys / API keys** tab (e.g. `OPENAI_API_KEY`) — it is read server-side via `process.env` inside the Convex action, never exposed to the browser.

The chatbot follows the same pattern: replace `mockChatResponse()` in `src/components/chat/Chatbot.tsx` with an action call; the message cards and suggestion chips already render whatever service IDs the AI returns.

---

## UX Guarantees

- All navigation, search, filters, save/bookmark, grievance submission, and tracking work with real state (no dead buttons)
- Validation on every form, loading states on submit/analyze, empty states on dashboard/lists, error states for bad input and tracking misses
- Fully responsive (mobile nav drawer, stacked cards), keyboard-accessible buttons, aria labels on icon actions
- No lorem ipsum — every string is realistic citizen-services copy
