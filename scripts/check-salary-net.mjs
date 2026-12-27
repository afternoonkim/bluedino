import assert from "node:assert/strict";
import { calculateSalaryNet, calcEarnedIncomeDeduction, calcTaxCredit } from "../lib/finance/salaryNet.ts";

const defaults = {
  annualSalaryManwon: 5000, annualBonusManwon: 0, monthlyNonTaxableWon: 200000,
  dependentCount: 1, childCount: 0, withholdingRate: 100, excludeEmploymentInsurance: false,
};
const moneyClose = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.001, `${actual} != ${expected}`);

// 소득세법 제47조: 총급여에서 근로소득공제, 공제액 최대 2천만원.
assert.equal(calcEarnedIncomeDeduction(0), 0);
assert.equal(calcEarnedIncomeDeduction(5_000_000), 3_500_000);
assert.equal(calcEarnedIncomeDeduction(15_000_000), 7_500_000);
assert.equal(calcEarnedIncomeDeduction(45_000_000), 12_000_000);
assert.equal(calcEarnedIncomeDeduction(47_600_000), 12_130_000);
assert.equal(calcEarnedIncomeDeduction(100_000_000), 14_750_000);
assert.equal(calcEarnedIncomeDeduction(400_000_000), 20_000_000);

// 소득세법 제59조: 7천만원 및 1억2천만원 초과구간의 한도 감소율은 1/2.
assert.equal(calcTaxCredit(10_000_000, 70_000_000), 660_000);
assert.equal(calcTaxCredit(10_000_000, 70_100_000), 610_000);
assert.equal(calcTaxCredit(10_000_000, 70_320_000), 500_000);
assert.equal(calcTaxCredit(10_000_000, 120_000_000), 500_000);
assert.equal(calcTaxCredit(10_000_000, 120_100_000), 450_000);
assert.equal(calcTaxCredit(10_000_000, 120_600_000), 200_000);

const result = calculateSalaryNet(defaults);
moneyClose(result.monthlyTaxable, 47_600_000 / 12);
moneyClose(result.incomeTax, 206806.57115);
moneyClose(result.monthlyNet, 3553723.2460683333);
const invalidChild = calculateSalaryNet({...defaults, childCount: 2});
assert.equal(invalidChild.incomeTax, result.incomeTax);
const family = calculateSalaryNet({...defaults, dependentCount: 3, childCount: 2});
assert.ok(family.incomeTax < result.incomeTax);
const noPay = calculateSalaryNet({...defaults, annualSalaryManwon: 0});
assert.equal(noPay.monthlyTaxable, 0);
assert.equal(noPay.totalMonthlyDeduction, 0);
assert.equal(noPay.monthlyNet, 0);
assert.equal(calculateSalaryNet({...defaults, monthlyNonTaxableWon: 100_000_000}).monthlyTaxable, 0);
assert.equal(calculateSalaryNet({...defaults, monthlyNonTaxableWon: -1}).monthlyTaxable, 50_000_000 / 12);
console.log("Salary-net: 2026 taxable salary, deduction and tax-credit boundaries, family count, and edge inputs passed.");
