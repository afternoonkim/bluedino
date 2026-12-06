"use client";

import { useState } from "react";
import {
  cashInterestBounds, compareCashInterest, defaultCashInterestInput, type CashInterestInput,
} from "@/lib/growth/cash-interest-comparison";

type Field = keyof CashInterestInput;
const labels: Record<Field, string> = {
  principal: "예치금 (원)",
  days: "보유 기간 (일)",
  cmaRate: "CMA 연 수익률 (%)",
  parkingRate: "한도 내 연 금리 (%)",
  parkingLimit: "금리 적용 한도 (원)",
  excessRate: "한도 초과분 연 금리 (%)",
};
const fmt = new Intl.NumberFormat("ko-KR");
const won = (n: number) => `${fmt.format(n)}원`;
const example = Object.fromEntries(
  Object.entries(defaultCashInterestInput).map(([key, value]) => [key, String(value)]),
) as Record<Field, string>;

export default function CashInterestComparison() {
  const [fields, setFields] = useState(example);
  const spare = fields.principal !== "" && fields.parkingLimit !== "" &&
    Number(fields.principal) > Number(fields.parkingLimit);
  const values = Object.fromEntries(Object.keys(fields).map((k) => {
    const key = k as Field;
    return [key, key === "excessRate" && !spare ? 0 : fields[key].trim() === "" ? NaN : Number(fields[key])];
  })) as CashInterestInput;
  const result = compareCashInterest(values);

  function field(name: Field) {
    const [min, max] = cashInterestBounds[name];
    const rate = name.endsWith("Rate");
    return (
      <label className="block text-sm font-semibold text-slate-200">
        {labels[name]}
        <input
          type="number" inputMode={rate ? "decimal" : "numeric"} min={min} max={max} step={rate ? "any" : "1"}
          value={fields[name]} disabled={name === "excessRate" && !spare}
          onChange={(e) => setFields({ ...fields, [name]: e.currentTarget.value })}
          className="bd-input mt-1.5 w-full disabled:opacity-50"
        />
      </label>
    );
  }

  return (
    <section id="interest-comparison" aria-labelledby="cash-compare-heading" className="bd-card bd-card-padding space-y-5">
      <header>
        <h2 id="cash-compare-heading" className="bd-title-md">같은 금액·기간의 세후 예상 이자 비교</h2>
        <p className="bd-text-sub mt-2">기본값은 계산 예시예요. 가입하려는 상품의 연 금리와 한도를 직접 넣어 보세요.</p>
      </header>
      <div className="grid grid-cols-2 gap-3">{field("principal")}{field("days")}</div>
      <div className="grid gap-3 sm:grid-cols-2">
        <fieldset className="rounded-xl border border-slate-800 p-3">
          <legend className="px-1 font-bold text-slate-100">CMA</legend>{field("cmaRate")}
        </fieldset>
        <fieldset className="space-y-3 rounded-xl border border-slate-800 p-3">
          <legend className="px-1 font-bold text-slate-100">파킹통장</legend>
          {field("parkingLimit")}{field("parkingRate")}{field("excessRate")}
          {!spare ? <p className="text-xs text-slate-400">예치금이 한도 이하면 초과분 금리가 적용되지 않아요.</p> : null}
        </fieldset>
      </div>
      <div className="rounded-xl bg-slate-950/60 p-4" aria-live="polite">
        {result ? (
          <>
            <h3 className="font-bold text-white">보유 기간 전체 예상액</h3>
            <dl className="mt-3 grid grid-cols-2 gap-3">
              <div><dt className="text-sm text-slate-300">CMA 세후</dt><dd className="font-bold text-white">{won(result.cma.net)}</dd><dd className="text-sm text-slate-400">세전 {won(result.cma.gross)}</dd></div>
              <div><dt className="text-sm text-slate-300">파킹통장 세후</dt><dd className="font-bold text-white">{won(result.parking.net)}</dd><dd className="text-sm text-slate-400">세전 {won(result.parking.gross)}</dd></div>
            </dl>
            <p className="mt-3 text-sm font-bold text-cyan-200">
              {result.difference === 0 ? "이 조건에서 세후 예상액이 같아요." : `이 조건에서는 ${result.difference > 0 ? "CMA" : "파킹통장"}의 세후 예상액이 ${won(Math.abs(result.difference))} 더 커요.`}
            </p>
            <p className="mt-2 text-sm text-slate-300">파킹통장: 한도 내 {won(result.withinLimit)} · 한도 초과 {won(result.aboveLimit)}</p>
          </>
        ) : <p className="text-sm text-slate-200">예치금과 보유 일수를 입력하고, 금리가 0~100% 범위에 있는지 확인해 주세요.</p>}
      </div>
      <p className="bd-text-sub">두 상품 모두 365일 기준 단리와 일반과세 15.4%를 가정해 비교해요. 실제 정산액은 지급 주기·금리 변동·세금 등에 따라 달라집니다. 예금자보호와 원금손실 가능성은 상품 설명에서 따로 확인하세요.</p>
      <button type="button" className="bd-button-secondary" onClick={() => setFields(example)}>예시 값으로 초기화</button>
    </section>
  );
}
