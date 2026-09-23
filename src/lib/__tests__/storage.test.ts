import { strict as assert } from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import {
  DEFAULT_PREFS,
  KEYS,
  addPost,
  addReview,
  addSearch,
  addViewedService,
  createBooking,
  createPayment,
  getGrievance,
  isServiceSaved,
  readStorage,
  removePost,
  removeReview,
  submitGrievance,
  toggleSavedService,
  updateBookingStatus,
  writeStorage,
} from "@/lib/storage";
import type {
  ActivityItem,
  Booking,
  CommunityPost,
  PaymentRecord,
  RecentSearch,
  Review,
} from "@/lib/storage";

/* Minimal localStorage stub — the storage layer only uses get/setItem. */
class MemoryStorage {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
  clear(): void {
    this.map.clear();
  }
}

function installStorage() {
  const stub = new MemoryStorage();
  (globalThis as Record<string, unknown>).window = { localStorage: stub };
  (globalThis as Record<string, unknown>).localStorage = stub;
  return stub;
}

describe("storage layer (localStorage domain operations)", () => {
  beforeEach(() => {
    installStorage();
  });

  it("reads fallback values when nothing is stored", () => {
    assert.deepEqual(readStorage(KEYS.prefs, DEFAULT_PREFS), DEFAULT_PREFS);
    assert.deepEqual(
      readStorage<RecentSearch[]>(KEYS.searches, []),
      [] as RecentSearch[],
    );
  });

  it("round-trips values and is resilient to corrupt JSON", () => {
    writeStorage(KEYS.saved, ["property-tax"]);
    assert.deepEqual(readStorage<string[]>(KEYS.saved, []), ["property-tax"]);

    (globalThis as unknown as { localStorage: MemoryStorage }).localStorage.setItem(
      KEYS.activity,
      "{not json",
    );
    assert.deepEqual(readStorage(KEYS.activity, []), []);
  });

  it("toggleSavedService saves and unsaves services", () => {
    assert.equal(toggleSavedService("property-tax", "Property Tax Payment"), true);
    assert.equal(isServiceSaved("property-tax"), true);
    assert.equal(toggleSavedService("property-tax", "Property Tax Payment"), false);
    assert.equal(isServiceSaved("property-tax"), false);
  });

  it("addSearch dedupes repeated queries and keeps them most-recent-first", () => {
    addSearch("street light broken", "street-light");
    addSearch("pay property tax", "property-tax");
    addSearch("street light broken", "street-light");

    const searches = readStorage<RecentSearch[]>(KEYS.searches, []);
    assert.equal(searches.length, 2);
    assert.equal(searches[0]!.query, "street light broken");
  });

  it("addSearch records the AI-search activity item with outcome", () => {
    addSearch("how to get a birth certificate", "birth-certificate");
    const activity = readStorage<ActivityItem[]>(KEYS.activity, []);
    const latest = activity[0]!;
    assert.equal(latest.kind, "search");
    assert.match(latest.label, /birth certificate/i);
    assert.equal(latest.detail, "Recommendations generated");

    addSearch("jibberish query", null);
    const latest2 = readStorage<ActivityItem[]>(KEYS.activity, [])[0]!;
    assert.equal(latest2.detail, "No match found");
  });

  it("addViewedService appends a view activity item", () => {
    addViewedService("Property Tax Payment", "property-tax");
    const latest = readStorage<ActivityItem[]>(KEYS.activity, [])[0]!;
    assert.equal(latest.kind, "view");
    assert.equal(latest.label, "Viewed Property Tax Payment");
  });

  it("submitGrievance issues a unique GRV-<year>-<5digits> id and stores it", () => {
    const g = submitGrievance({
      category: "Street lights",
      description: "Light pole down on Elm Street",
      location: "Elm Street, Sector 4",
      contact: "asha@example.com",
    });
    assert.match(g.id, /^GRV-\d{4}-\d{5}$/);
    assert.equal(g.status, "submitted");
    assert.ok(g.department.length > 0);

    const g2 = submitGrievance({
      category: "Roads",
      description: "Pothole swarm",
      location: "MG Road",
      contact: "9876543210",
    });
    assert.notEqual(g2.id, g.id, "ids must not collide");

    assert.equal(getGrievance(g.id)?.id, g.id);
    assert.equal(getGrievance(g.id.toLowerCase())?.id, g.id, "lookup is case-insensitive");
    assert.equal(getGrievance(`  ${g.id}  `)?.id, g.id, "lookup trims whitespace");
    assert.equal(getGrievance("GRV-0000-00000"), undefined);
  });

  it("createBooking stores a confirmed CITY-<6digits> booking", () => {
    const b: Booking = createBooking({
      serviceId: "property-tax",
      serviceName: "Property Tax Payment",
      department: "Municipal Revenue Department",
      location: "Civic Centre A",
      date: "2026-10-01",
      time: "10:30",
      notes: "Bring previous receipt",
      contact: "asha@example.com",
    });
    assert.match(b.id, /^CITY-\d{6}$/);
    assert.equal(b.status, "confirmed");

    const stored = readStorage<Booking[]>(KEYS.bookings, []);
    assert.equal(stored.length, 1);
    assert.equal(stored[0]!.id, b.id);
  });

  it("updateBookingStatus mutates only the targeted booking", () => {
    const a = createBooking({
      serviceId: "property-tax",
      serviceName: "Property Tax Payment",
      department: "Municipal Revenue Department",
      location: "Civic Centre A",
      date: "2026-10-01",
      time: "10:30",
      notes: "",
      contact: "a@example.com",
    });
    const other = createBooking({
      serviceId: "fire-noc",
      serviceName: "Fire Safety NOC",
      department: "Fire & Rescue Services",
      location: "Fire Station 2",
      date: "2026-10-02",
      time: "09:00",
      notes: "",
      contact: "b@example.com",
    });
    updateBookingStatus(a.id, "cancelled");

    const stored = readStorage<Booking[]>(KEYS.bookings, []);
    assert.equal(stored.find((b) => b.id === a.id)!.status, "cancelled");
    assert.equal(stored.find((b) => b.id === other.id)!.status, "confirmed");
  });

  it("createPayment records a paid transaction with a TXN reference", () => {
    const p: PaymentRecord = createPayment({
      serviceId: "property-tax",
      serviceName: "Property Tax Payment",
      category: "Taxes & Payments",
      description: "Property tax 2026-27",
      amount: 4820,
      method: "upi",
    });
    assert.equal(p.status, "paid");
    assert.match(p.reference, /^TXN/);

    const stored = readStorage<PaymentRecord[]>(KEYS.payments, []);
    assert.equal(stored.length, 1);
    assert.equal(stored[0]!.amount, 4820);
  });

  it("addReview and removeReview manage reviews", () => {
    const r: Review = addReview({
      serviceId: "property-tax",
      author: "Asha",
      rating: 5,
      text: "Paid in minutes, receipt downloaded instantly.",
    });
    assert.equal(r.rating, 5);
    assert.equal(readStorage<Review[]>(KEYS.reviews, []).length, 1);

    removeReview(r.id);
    assert.equal(readStorage<Review[]>(KEYS.reviews, []).length, 0);
  });

  it("addPost, removePost and review removal keep the store consistent", () => {
    const p: CommunityPost = addPost({
      kind: "tip",
      title: "Book slots before month-end",
      text: "Civic Centre A fills up fast near the tax deadline.",
      author: "Ravi",
    });
    assert.equal(p.kind, "tip");
    assert.equal(readStorage<CommunityPost[]>(KEYS.posts, []).length, 1);

    removePost(p.id);
    assert.equal(readStorage<CommunityPost[]>(KEYS.posts, []).length, 0);
  });

  it("domain operations append matching activity items", () => {
    const before = readStorage<ActivityItem[]>(KEYS.activity, []).length;
    submitGrievance({
      category: "Water supply",
      description: "No water since Monday",
      location: "Sector 7",
      contact: "x@example.com",
    });
    const afterGrievance = readStorage<ActivityItem[]>(KEYS.activity, []);
    assert.equal(afterGrievance.length, before + 1);
    assert.equal(afterGrievance[0]!.kind, "grievance");

    createBooking({
      serviceId: "community-hall",
      serviceName: "Community Hall Booking",
      department: "Municipal Corporation",
      location: "Hall 3",
      date: "2026-10-05",
      time: "18:00",
      notes: "",
      contact: "y@example.com",
    });
    const afterBooking = readStorage<ActivityItem[]>(KEYS.activity, []);
    assert.equal(afterBooking[0]!.kind, "booking");
  });
});
