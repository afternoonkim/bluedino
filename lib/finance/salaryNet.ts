// 2026년 귀속 근로소득 간이 추정: 소득세법 제20조, 제47조, 제59조, 제59조의2.
// 국세청 간이세액표 재현이 아니며 보험료는 월 과세급여로 단순 추정합니다.
export type WithholdingRate = 80 | 100 | 120;

type DeductionBreakdown = {
  monthlyGross: number;
  monthlyTaxable: number;
  nationalPension: number;
  healthInsurance: number;
  longTermCare: number;
  employmentInsurance: number;
  incomeTax: number;
  localIncomeTax: number;
  totalMonthlyDeduction: number;
  monthlyNet: number;
  annualGross: number;
  annualNet: number;
  annualDeduction: number;
  effectiveDeductionRate: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function calcEarnedIncomeDeduction(totalSalary: number) {
  if (totalSalary <= 5_000_000) return totalSalary * 0.7;
  if (totalSalary <= 15_000_000) return 3_500_000 + (totalSalary - 5_000_000) * 0.4;
  if (totalSalary <= 45_000_000) return 7_500_000 + (totalSalary - 15_000_000) * 0.15;
  if (totalSalary <= 100_000_000) return 12_000_000 + (totalSalary - 45_000_000) * 0.05;
  return Math.min(20_000_000, 14_750_000 + (totalSalary - 100_000_000) * 0.02);
}

function calcBasicTax(taxBase: number) {
  if (taxBase <= 14_000_000) return taxBase * 0.06;
  if (taxBase <= 50_000_000) return 840_000 + (taxBase - 14_000_000) * 0.15;
  if (taxBase <= 88_000_000) return 6_240_000 + (taxBase - 50_000_000) * 0.24;
  if (taxBase <= 150_000_000) return 15_360_000 + (taxBase - 88_000_000) * 0.35;
  if (taxBase <= 300_000_000) return 37_060_000 + (taxBase - 150_000_000) * 0.38;
  if (taxBase <= 500_000_000) return 94_060_000 + (taxBase - 300_000_000) * 0.4;
  if (taxBase <= 1_000_000_000) return 174_060_000 + (taxBase - 500_000_000) * 0.42;
  return 384_060_000 + (taxBase - 1_000_000_000) * 0.45;
}

export function calcTaxCredit(calculatedTax: number, totalSalary: number) {
  const baseCredit = calculatedTax <= 1_300_000
    ? calculatedTax * 0.55
    : 715_000 + (calculatedTax - 1_300_000) * 0.3;

  let limit = 740_000;
  if (totalSalary > 33_000_000 && totalSalary <= 70_000_000) {
    limit = Math.max(660_000, 740_000 - (totalSalary - 33_000_000) * 0.008);
  } else if (totalSalary > 70_000_000 && totalSalary <= 120_000_000) {
    limit = Math.max(500_000, 660_000 - (totalSalary - 70_000_000) * 0.5);
  } else if (totalSalary > 120_000_000) {
    limit = Math.max(200_000, 500_000 - (totalSalary - 120_000_000) * 0.5);
  }

  return Math.max(0, Math.min(baseCredit, limit));
}

function calcChildTaxCredit(childCount: number) {
  if (childCount <= 0) return 0;
  if (childCount === 1) return 250_000;
  if (childCount === 2) return 550_000;
  return 550_000 + (childCount - 2) * 400_000;
}

export function calculateSalaryNet(params: {
  annualSalaryManwon: number;
  annualBonusManwon: number;
  monthlyNonTaxableWon: number;
  dependentCount: number;
  childCount: number;
  withholdingRate: WithholdingRate;
  excludeEmploymentInsurance: boolean;
}): DeductionBreakdown {
  const annualSalary = Math.max(0, params.annualSalaryManwon) * 10_000;
  const annualBonus = Math.max(0, params.annualBonusManwon) * 10_000;
  const annualGross = annualSalary + annualBonus;

  const monthlyGross = annualGross / 12;
  const monthlyNonTaxable = clamp(params.monthlyNonTaxableWon, 0, monthlyGross);
  const annualTaxable = annualGross - monthlyNonTaxable * 12;
  const monthlyTaxable = annualTaxable / 12;

  // 2026.7.~2027.6. 국민연금 기준소득월액 41만~659만 원 (근로자 4.75%)
  // 급여가 없는 입력에서는 가입자 보험료를 임의로 발생시키지 않습니다.
  const pensionBase = monthlyTaxable > 0 ? clamp(monthlyTaxable, 410_000, 6_590_000) : 0;
  const nationalPension = pensionBase * 0.0475;
  const healthInsurance = monthlyTaxable * 0.03595;
  const longTermCare = healthInsurance * 0.1314;
  const employmentInsurance = params.excludeEmploymentInsurance ? 0 : monthlyTaxable * 0.009;

  const annualEarnedIncomeDeduction = calcEarnedIncomeDeduction(annualTaxable);
  const humanDeduction = Math.max(1, params.dependentCount) * 1_500_000;
  const pensionInsuranceAnnual = nationalPension * 12;
  const specialDeduction = healthInsurance * 12 + longTermCare * 12 + employmentInsurance * 12 + pensionInsuranceAnnual;

  const taxBase = Math.max(
    0,
    annualTaxable - annualEarnedIncomeDeduction - humanDeduction - specialDeduction,
  );

  const calculatedTax = calcBasicTax(taxBase);
  const taxCredit = calcTaxCredit(calculatedTax, annualTaxable);
  const childTaxCredit = calcChildTaxCredit(clamp(params.childCount, 0, Math.max(0, params.dependentCount - 1)));
  const annualIncomeTaxBeforeRate = Math.max(0, calculatedTax - taxCredit - childTaxCredit);
  const annualIncomeTax = annualIncomeTaxBeforeRate * (params.withholdingRate / 100);
  const annualLocalIncomeTax = annualIncomeTax * 0.1;

  const incomeTax = annualIncomeTax / 12;
  const localIncomeTax = annualLocalIncomeTax / 12;

  const totalMonthlyDeduction =
    nationalPension + healthInsurance + longTermCare + employmentInsurance + incomeTax + localIncomeTax;
  const monthlyNet = Math.max(0, monthlyGross - totalMonthlyDeduction);
  const annualNet = monthlyNet * 12;
  const annualDeduction = annualGross - annualNet;
  const effectiveDeductionRate = annualGross > 0 ? (annualDeduction / annualGross) * 100 : 0;

  return {
    monthlyGross,
    monthlyTaxable,
    nationalPension,
    healthInsurance,
    longTermCare,
    employmentInsurance,
    incomeTax,
    localIncomeTax,
    totalMonthlyDeduction,
    monthlyNet,
    annualGross,
    annualNet,
    annualDeduction,
    effectiveDeductionRate,
  };
}
