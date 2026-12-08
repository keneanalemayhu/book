import { test } from "node:test";
import assert from "node:assert/strict";
import { toEthiopian, fromEthiopian } from "./ethiopian";
import { parseBirr, formatBirr } from "./money";

const g = (s: string) => new Date(`${s}T00:00:00Z`);

test("known dates", () => {
  assert.deepEqual(toEthiopian(g("2026-09-11")), { year: 2019, month: 1, day: 1 });
  assert.deepEqual(toEthiopian(g("2024-09-11")), { year: 2017, month: 1, day: 1 });
  assert.deepEqual(toEthiopian(g("2023-09-12")), { year: 2016, month: 1, day: 1 });
  assert.deepEqual(toEthiopian(g("2025-01-07")), { year: 2017, month: 4, day: 29 }); // Genna
  assert.deepEqual(toEthiopian(g("2026-12-09")), { year: 2019, month: 3, day: 30 });
  assert.deepEqual(toEthiopian(g("2027-09-10")), { year: 2019, month: 13, day: 5 });
});

test("round trip over ten years", () => {
  for (let t = Date.UTC(2020, 0, 1); t < Date.UTC(2030, 0, 1); t += 86400000) {
    const d = new Date(t);
    assert.equal(fromEthiopian(toEthiopian(d)).getTime(), t);
  }
});

test("money", () => {
  assert.equal(parseBirr("100"), 10000);
  assert.equal(parseBirr("1,250.5"), 125050);
  assert.equal(parseBirr("0.05"), 5);
  assert.equal(parseBirr("abc"), null);
  assert.equal(parseBirr("-3"), null);
  assert.equal(formatBirr(125050), "1,250.50");
});
