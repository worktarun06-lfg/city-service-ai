import { strict as assert } from "node:assert/strict";
import { describe, it } from "node:test";

import { SERVICES, getServiceById } from "@/data/services";
import {
  ANALYSIS_STAGES,
  getRecommendations,
  type Recommendation,
} from "@/lib/recommend";

/** Look up a recommendation's service by its service id. */
function idOf(rec: Recommendation): string {
  return rec.service.id;
}

describe("recommendation engine", () => {
  it("ranks a broken street light report first as Street Light Complaint", () => {
    const recs = getRecommendations("The street light near my house is broken");
    assert.ok(recs.length > 0);
    assert.equal(idOf(recs[0]!), "street-light");
    assert.ok(recs[0]!.relevance >= 55, "top hit should carry a high relevance");
    assert.ok(
      recs[0]!.matchedTerms.some((t) => /light/i.test(t)),
      "should report the matched keyword",
    );
    assert.ok(
      recs[0]!.reason.includes("Street Light Complaint"),
      "reason should name the service",
    );
  });

  it("ranks a house-tax payment request first as Property Tax Payment", () => {
    const recs = getRecommendations("I need to pay my house tax");
    assert.ok(recs.length > 0);
    assert.equal(idOf(recs[0]!), "property-tax");
  });

  it("ranks a garbage collection complaint first as Waste Collection Complaint", () => {
    const recs = getRecommendations(
      "My garbage has not been collected for three days",
    );
    assert.ok(recs.length > 0);
    assert.equal(idOf(recs[0]!), "waste-complaint");
  });

  it("matches a birth certificate request", () => {
    const recs = getRecommendations("I want to apply for a birth certificate");
    assert.ok(recs.length > 0);
    assert.equal(idOf(recs[0]!), "birth-certificate");
  });

  it("returns at most three recommendations by default, best first", () => {
    const recs = getRecommendations(
      "I want to renew my driving licence and pay property tax",
    );
    assert.ok(recs.length > 0 && recs.length <= 3);
    for (let i = 1; i < recs.length; i++) {
      assert.ok(
        recs[i - 1]!.relevance >= recs[i]!.relevance,
        "relevance must be sorted descending",
      );
    }
  });

  it("respects an explicitly requested limit (chatbot asks for 1-2)", () => {
    const one = getRecommendations(
      "licence tax certificate water electricity",
      {},
      1,
    );
    assert.equal(one.length, 1);
    const two = getRecommendations(
      "licence tax certificate water electricity",
      {},
      2,
    );
    assert.equal(two.length, 2);
    // and stays within three by default (the /recommend page's contract)
    assert.ok(
      getRecommendations("licence tax certificate water electricity").length <= 3,
    );
  });

  it("keeps relevance percentages inside a believable 40-98 band", () => {
    const recs = getRecommendations(
      "broken street light, pothole on my road, garbage not collected",
    );
    for (const rec of recs) {
      assert.ok(rec.relevance >= 40 && rec.relevance <= 98);
    }
  });

  it("falls back to the general grievance service for gibberish", () => {
    const recs = getRecommendations("xyzzy qwerty zzzz blah");
    assert.equal(recs.length, 1);
    assert.equal(idOf(recs[0]!), "grievance-lodge");
  });

  it("returns no recommendations for empty or stop-word-only queries", () => {
    assert.deepEqual(getRecommendations(""), []);
    assert.deepEqual(getRecommendations("   "), []);
    assert.deepEqual(getRecommendations("I need help with my it the and of"), []);
  });

  it("is case-insensitive and ignores punctuation", () => {
    const lower = getRecommendations("street light is broken");
    const shouting = getRecommendations("STREET LIGHT IS BROKEN!!!");
    assert.equal(idOf(shouting[0]!), idOf(lower[0]!));
  });

  it("respects the city hint without changing the core ranking for a clear query", () => {
    const plain = getRecommendations("my street light is broken");
    const withCity = getRecommendations("my street light is broken", {
      city: "Pune",
    });
    assert.equal(idOf(withCity[0]!), idOf(plain[0]!));
  });

  it("explains itself with a non-empty reason and at most 4 matched terms", () => {
    const recs = getRecommendations(
      "there is a pothole on my road and the street light is broken",
    );
    assert.ok(recs.length > 0);
    for (const rec of recs) {
      assert.ok(rec.reason.length > 0);
      assert.ok(rec.matchedTerms.length <= 4);
    }
  });
});

describe("dataset integrity (services backing the engine)", () => {
  it("contains at least 20 realistic services, each with complete fields", () => {
    assert.ok(SERVICES.length >= 20);
    const seen = new Set<string>();
    for (const s of SERVICES) {
      assert.ok(s.id && !seen.has(s.id), `duplicate id: ${s.id}`);
      seen.add(s.id);
      assert.ok(s.name.length > 0);
      assert.ok(s.department.length > 0);
      assert.ok(s.keywords.length >= 4, `${s.id} needs keywords`);
      assert.ok(s.documents.length > 0, `${s.id} needs documents`);
      assert.ok(s.steps.length > 0, `${s.id} needs steps`);
      assert.ok(s.eligibility.length > 0);
      assert.ok(s.fees.length > 0);
      assert.ok(s.processingTime.length > 0);
    }
  });

  it("exposes lookup helpers that agree with the list", () => {
    assert.equal(getServiceById("property-tax")?.id, "property-tax");
    assert.equal(getServiceById("does-not-exist"), undefined);
    assert.ok(getServiceById("grievance-lodge"), "fallback service must exist");
  });
});

describe("analysis stage copy", () => {
  it("declares the staged progress messages used by the UI", () => {
    assert.ok(ANALYSIS_STAGES.length >= 3);
    for (const stage of ANALYSIS_STAGES) {
      assert.ok(stage.length > 0);
    }
  });
});
