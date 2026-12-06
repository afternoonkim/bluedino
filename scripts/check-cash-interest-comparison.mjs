import assert from "node:assert/strict";
import { compareCashInterest, defaultCashInterestInput as input } from "../lib/growth/cash-interest-comparison.ts";

assert.deepEqual(compareCashInterest(input), {
  cma: { gross: 24658, net: 20860 },
  parking: { gross: 14795, net: 12516 },
  withinLimit: 5000000, aboveLimit: 5000000, difference: 8344,
});
const atLimit = compareCashInterest({ ...input, principal: 5_000_000, parkingRate: 3 });
assert.equal(atLimit.difference, 0);
assert.equal(atLimit.aboveLimit, 0);
const noLimitPart = compareCashInterest({ ...input, parkingLimit: 0, excessRate: 4 });
assert.equal(noLimitPart.withinLimit, 0);
assert.ok(noLimitPart.difference < 0);
assert.equal(compareCashInterest({ ...input, cmaRate: 0 }).cma.net, 0);
assert.equal(compareCashInterest({ ...input, days: 0 }), null);
assert.equal(compareCashInterest({ ...input, days: 0.5 }), null);
assert.equal(compareCashInterest({ ...input, parkingRate: 101 }), null);
assert.equal(compareCashInterest({ ...input, parkingLimit: NaN }), null);
console.log("Cash comparison: defaults, tie, all-excess rate, zero interest, and invalid inputs passed.");
