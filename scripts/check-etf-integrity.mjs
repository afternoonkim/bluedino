import assert from "node:assert/strict";
import { test } from "node:test";
import { decodeSource, etfScore, finiteNumber, formatDividendDate, rankEtfRows, upcomingWindow, validDateOnly, validEtfSymbol } from "../lib/etf/integrity.ts";

test("source errors, corrupt arrays, partial results and a verified empty result are distinct", () => {
  assert.deepEqual(decodeSource({ error: "rate limited" }, finiteNumber), { state: "unavailable", data: [] });
  assert.deepEqual(decodeSource([null], finiteNumber), { state: "unavailable", data: [] });
  assert.deepEqual(decodeSource([0, null], finiteNumber), { state: "partial", data: [0] });
  assert.deepEqual(decodeSource([], finiteNumber), { state: "available", data: [] });
});

test("missing or invalid metrics are never ranked, while explicit zero remains valid", () => {
  const score = etfScore(0, 1_000_000_000, 0);
  assert.equal(score, 1);
  assert.equal(etfScore(null, 1_000_000_000, 0), null);
  assert.equal(etfScore(0, null, 0), null);
  assert.equal(etfScore(0, 1_000_000_000, -1), null);
  assert.equal(etfScore(0, Infinity, 0), null);
  assert.deepEqual(rankEtfRows([{ score: null }, { score: null }]).map((row) => row.rank), [null, null]);
  assert.deepEqual(rankEtfRows([{ score: null }, { score: 0 }, { score: 0 }, { score: -1 }]).map((row) => row.rank), [1, 1, 3, null]);
});

test("calendar does not silently roll invalid days or skip the current NY date", () => {
  assert.equal(validDateOnly("2027-02-29"), undefined);
  assert.equal(validDateOnly("2028-02-29"), "2028-02-29");
  assert.equal(formatDividendDate("2028-02-29"), "2028년 2월 29일");
  assert.deepEqual(upcomingWindow(new Date("2026-12-06T01:00:00Z")), { start: "2026-12-05", end: "2027-03-05" });
});
test("compare preserves safe ticker options and rejects repeated or invalid params", () => {
  assert.equal(validEtfSymbol(" spy "), "SPY");
  assert.equal(validEtfSymbol(["SPY", "QQQ"]), undefined);
  assert.equal(validEtfSymbol("SPY&symbol=QQQ"), undefined);
});
