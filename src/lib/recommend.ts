import { SERVICES, type CityService } from "@/data/services";

export interface Recommendation {
  service: CityService;
  relevance: number; // 0–100
  reason: string;
  matchedTerms: string[];
}

/**
 * Lightweight, explainable mock "AI" recommendation engine.
 *
 * How it works:
 * 1. The query is tokenized and stop-words removed.
 * 2. Each service is scored by keyword overlap (phrase > whole-word > partial),
 *    with bonus weight for category/department matches.
 * 3. Top results are returned with a human-readable explanation and a
 *    normalized relevance percentage.
 *
 * To connect a real LLM later: replace `getRecommendations()` with a call to
 * your backend (see README) — the `Recommendation` shape is the contract the
 * UI depends on, so nothing else needs to change.
 */

const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "but", "if", "of", "at", "by", "for", "with",
  "about", "into", "to", "from", "in", "on", "is", "are", "was", "were", "be",
  "been", "am", "i", "me", "my", "we", "our", "you", "your", "he", "she", "it",
  "its", "they", "them", "their", "this", "that", "these", "those", "there",
  "here", "do", "does", "did", "have", "has", "had", "can", "could", "should",
  "would", "will", "shall", "may", "might", "must", "need", "needs", "want",
  "wanted", "get", "got", "please", "help", "how", "what", "when", "where",
  "which", "who", "whom", "why", "not", "no", "yes", "so", "very", "just",
  "some", "any", "near", "nearby", "my", "mine", "also", "again",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

interface ScoredService {
  service: CityService;
  score: number;
  matched: string[];
}

function scoreService(service: CityService, tokens: string[], rawQuery: string): ScoredService {
  const queryLower = rawQuery.toLowerCase();
  let score = 0;
  const matched: string[] = [];

  for (const keyword of service.keywords) {
    const kw = keyword.toLowerCase();

    // 1. Full phrase match in the raw query — strongest signal
    if (kw.includes(" ") && queryLower.includes(kw)) {
      score += 12;
      matched.push(keyword);
      continue;
    }

    // 2. Whole-token match (handles singular/plural and simple suffixes)
    const kwTokens = tokenize(kw);
    let tokenHit = false;
    for (const kt of kwTokens) {
      for (const t of tokens) {
        if (t === kt) {
          score += 6;
          tokenHit = true;
        } else if (t.length > 3 && (t.startsWith(kt) || kt.startsWith(t))) {
          // prefix match, e.g. "potholes" ~ "pothole"
          score += 3;
          tokenHit = true;
        }
      }
    }
    if (tokenHit) matched.push(keyword);
  }

  // 3. Service name and category partial matches
  const nameLower = service.name.toLowerCase();
  for (const t of tokens) {
    if (nameLower.includes(t)) score += 4;
  }
  const catLower = service.category.toLowerCase();
  for (const t of tokens) {
    if (t.length > 3 && catLower.includes(t)) score += 2;
  }

  // 4. Description word overlap (weaker signal)
  const descLower = service.description.toLowerCase();
  for (const t of tokens) {
    if (t.length > 4 && descLower.includes(t)) score += 1;
  }

  // De-duplicate matched terms
  const uniqueMatched = Array.from(new Set(matched)).slice(0, 4);
  return { service, score, matched: uniqueMatched };
}

function buildReason(service: CityService, matched: string[], query: string): string {
  const q = query.trim().replace(/\s+/g, " ");
  const short = q.length > 90 ? `${q.slice(0, 90)}…` : q;
  if (matched.length > 0) {
    const terms = matched.slice(0, 3).map((m) => `"${m}"`).join(", ");
    return `Your request mentions ${terms}, which matches ${service.name} offered by ${service.department}.`;
  }
  return `Based on your description ("${short}"), this service is the closest match for what you need.`;
}

export function getRecommendations(
  query: string,
  options: { city?: string; userType?: string } = {},
  limit = 3,
): Recommendation[] {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const tokens = tokenize(trimmed);
  if (tokens.length === 0) return [];

  const scored = SERVICES.map((s) => scoreService(s, tokens, trimmed))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);

  // If nothing matched meaningfully, fall back to the general grievance service
  if (scored.length === 0 || scored[0].score < 4) {
    const general = SERVICES.find((s) => s.id === "grievance-lodge");
    if (general) {
      return [
        {
          service: general,
          relevance: 42,
          matchedTerms: [],
          reason:
            "We couldn't find an exact match, but the Public Grievance Cell accepts any civic request and routes it to the right department.",
        },
      ];
    }
  }

  const top = scored.slice(0, limit);
  const maxScore = top[0].score;

  return top.map(({ service, score, matched }) => {
    // Normalize to a believable 55–97% band, keeping relative ordering
    const ratio = score / maxScore;
    const relevance = Math.round(55 + ratio * 42 - (1 - ratio) * 6);
    return {
      service,
      relevance: Math.max(40, Math.min(98, relevance)),
      reason: buildReason(service, matched, trimmed),
      matchedTerms: matched,
    };
  });
}

export const ANALYSIS_STAGES = [
  "Understanding your request…",
  "Extracting intent and entities…",
  "Finding relevant services…",
  "Matching departments…",
  "Preparing your recommendations…",
] as const;
