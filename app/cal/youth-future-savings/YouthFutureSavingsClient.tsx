"use client";

import { useMemo, useState } from "react";

type AccountType = "general" | "preferred" | "taxOnly";

const MONTHLY_LIMIT = 500_000;
const YEARS = 3;
const TAX_RATE = 0.154;

function fmt(value: number) {
  return Math.round(value).toLocaleString("ko-KR");
}

function contributionRate(type: AccountType) {
  if (type === "preferred") return 0.12;
  if (type === "general") return 0.06;
  return 0;
}

export default function YouthFutureSavingsClient() {
  const [monthly, setMonthly] = useState<number>(500_000);
  const [baseRate, setBaseRate] = useState<number>(5);
  const [bonusRate, setBonusRate] = useState<number>(3);
  const [accountType, setAccountType] = useState<AccountType>("general");

  const result = useMemo(() => {
    const m = Math.min(Math.max(0, monthly), MONTHLY_LIMIT);
    const months = YEARS * 12;
    const principal = m * months;
    const avgMonths = (months + 1) / 2;
    const safeBaseRate = Math.max(0, baseRate);
    const finalRate = safeBaseRate + Math.max(0, bonusRate);
    const interest = principal * (finalRate / 100) * (avgMonths / 12);
    const govtContribution = m * contributionRate(accountType) * months;
    const contributionInterest = govtContribution * (safeBaseRate / 100) * (avgMonths / 12);
    const totalInterest = interest + contributionInterest;
    const taxSaved = totalInterest * TAX_RATE;
    const finalAmount = principal + totalInterest + govtContribution;
    const taxableFinalAmount = principal + interest * (1 - TAX_RATE);
    return { principal, interest, contributionInterest, totalInterest, govtContribution, taxSaved, finalAmount, taxableFinalAmount, diff: finalAmount - taxableFinalAmount, finalRate };
  }, [monthly, baseRate, bonusRate, accountType]);

  return (
    <section className="bd-card bd-card-padding">
      <h2 className="bd-title-md">청년미래적금 예상 수령액 계산기</h2>
      <p className="bd-text-sub mt-3">월 납입액과 가입유형을 입력하면 3년 뒤 예상 수령액을 확인할 수 있습니다. 기본금리 5%, 기관별 최대 우대금리 2~3%p, 2026년 2차의 일반형 6%·우대형 12% 기준이며, 2027년 인상분은 포함하지 않습니다.</p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-slate-300">
        <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-cyan-200">참고용 예상액</span>
        <span className="rounded-full border border-slate-700 bg-slate-950/60 px-3 py-1">2026년 2차 조건으로 계산</span>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-4">
        <label className="block"><span className="text-xs font-semibold text-slate-300">월 납입액 (원)</span><input type="number" value={monthly} onChange={(e) => setMonthly(Number(e.target.value) || 0)} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-base text-white" step={10_000} min={0} /><span className="mt-2 block text-xs text-slate-400">월 최대 50만 원까지 자유롭게 납입할 수 있습니다.</span></label>
        <label className="block"><span className="text-xs font-semibold text-slate-300">기본금리 (%)</span><input type="number" value={baseRate} onChange={(e) => setBaseRate(Number(e.target.value) || 0)} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-base text-white" step={0.1} min={0} /><span className="mt-2 block text-xs text-slate-400">공개 예시는 연 5% 기준</span></label>
        <label className="block"><span className="text-xs font-semibold text-slate-300">우대금리 (%p)</span><input type="number" value={bonusRate} onChange={(e) => setBonusRate(Number(e.target.value) || 0)} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-base text-white" step={0.1} min={0} /><span className="mt-2 block text-xs text-slate-400">기관별 2~3%p 수준 가정</span></label>
        <label className="block"><span className="text-xs font-semibold text-slate-300">가입 유형</span><select value={accountType} onChange={(e) => setAccountType(e.target.value as AccountType)} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-base text-white"><option value="general">일반형 — 정부기여금 6%</option><option value="preferred">우대형 — 정부기여금 12%</option><option value="taxOnly">2026년 비과세만 적용 (기여금 없음)</option></select></label>
      </div>

      <div className="mt-6 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-5 text-sm leading-7 text-cyan-50">
        <p className="font-semibold text-white">입력 금리: 기본 {Math.max(0, baseRate).toFixed(1)}% + 우대 {Math.max(0, bonusRate).toFixed(1)}%p = 연 {result.finalRate.toFixed(1)}%</p>
        <p className="mt-2 font-semibold text-cyan-100">정부기여금에 발생하는 이자도 기본금리 기준 단리로 추정해 합산합니다.</p>
        <p className="mt-2">월 50만 원, 3년 납입, 금리 8% 기준으로 일반형은 약 2,138만 원, 우대형은 약 2,255만 원 수준을 2026년 공식 발표 예시로 참고할 수 있습니다. 실제 만기액은 우대금리 충족 여부와 정부기여금 지급 방식에 따라 달라질 수 있습니다.</p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5"><div className="text-xs font-semibold uppercase tracking-wide text-slate-400">총 납입원금</div><div className="mt-2 text-xl font-bold text-white">{fmt(result.principal)} 원</div></div>
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5"><div className="text-xs font-semibold uppercase tracking-wide text-emerald-200">정부기여금</div><div className="mt-2 text-xl font-bold text-white">{fmt(result.govtContribution)} 원</div><div className="mt-1 text-xs text-slate-300">기여금 이자 약 {fmt(result.contributionInterest)} 원</div></div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5"><div className="text-xs font-semibold uppercase tracking-wide text-slate-400" >비과세 이자 합계</div><div className="mt-2 text-xl font-bold text-white">{fmt(result.totalInterest)} 원</div><div className="mt-1 text-xs text-slate-400">세금 절감 약 {fmt(result.taxSaved)} 원</div></div>
        <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-5"><div className="text-xs font-semibold uppercase tracking-wide text-cyan-300">3년 만기 예상액</div><div className="mt-2 text-xl font-bold text-white">{fmt(result.finalAmount)} 원</div></div>
      </div>

      <p className="mt-6 text-sm leading-7 text-slate-400">청년미래적금은 월 최대 50만 원, 3년 만기 상품입니다. 실제 적용 금리는 금융사별 우대조건 충족 여부에 따라 달라지며, 가입 자격·정부기여금·비과세 요건은 신청 시점의 공식 안내를 확인해야 합니다.</p>
    </section>
  );
}
