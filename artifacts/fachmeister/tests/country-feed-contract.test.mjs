import assert from "node:assert/strict";
import test from "node:test";
import {
  projectSafeCountryListing,
  validateCountryFeedPayload,
} from "../src/hooks/useCountryPublicFeed.ts";

test("accepts the actual uppercase empty AT and DE feed envelopes", () => {
  for (const [country, countryCode] of [["at", "AT"], ["de", "DE"]]) {
    for (const type of ["masters", "jobs", "workers"]) {
      const response = validateCountryFeedPayload({
        country: countryCode,
        type,
        items: [],
        total: 0,
        submissionsPaused: true,
      }, country, type);
      assert.equal(response.country, country);
      assert.deepEqual(response.items, []);
      assert.equal(response.total, 0);
      assert.equal(response.submissionsPaused, true);
    }
  }
});

test("accepts and projects an approved safe listing without private fields", () => {
  for (const [country, countryCode] of [["at", "AT"], ["de", "DE"]]) {
    const response = validateCountryFeedPayload({
      country: countryCode,
      type: "masters",
      items: [{
        id: "1842",
        title: "Dachdeckerei Huber",
        category: "Dachdecker",
        subcategory: "Dachreparatur",
        city: "Passau",
        county: "Niederbayern",
        shortDescription: "Reparatur und Neueindeckung.",
        imageUrl: "/images/dachdecker.webp",
        skills: ["Ziegeldeckung"],
        workType: "full",
        workerStatus: "student",
        privateEmail: "not-for-public@example.invalid",
      }],
      total: 1,
      submissionsPaused: true,
    }, country, "masters");

    assert.equal(response.items.length, 1);
    assert.deepEqual(projectSafeCountryListing(response.items[0]), {
      id: "1842",
      title: "Dachdeckerei Huber",
      category: "Dachdecker",
      subcategory: "Dachreparatur",
      city: "Passau",
      county: "Niederbayern",
      summary: "Reparatur und Neueindeckung.",
      skills: ["Ziegeldeckung"],
      imageUrl: "/images/dachdecker.webp",
      workType: "full",
      workerStatus: "student",
    });
  }
});

test("enforces the positive public ID format accepted by the detail endpoint", () => {
  for (const id of ["0", "1234567890123456789", 42]) {
    assert.throws(() => validateCountryFeedPayload({
      country: "AT",
      type: "jobs",
      items: [{ id, title: "Dachreparatur" }],
      total: 1,
      submissionsPaused: true,
    }, "at", "jobs"));
  }
});