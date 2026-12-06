import type { Metadata } from "next";
import { getEtfCompare } from "@/lib/etf/fmp";
import { formatDividendDate, validEtfSymbol } from "@/lib/etf/integrity";
import { ETF_OPTIONS } from "@/lib/etf/universe";
import {
  EmptyState,
  formatCurrency,
  formatPercent,
  InfoNotice,
  NavPills,
  PageHero,
} from "@/components/etf/EtfUi";

export const metadata: Metadata = {
  title: "ETF 비교 | SCHD·JEPI·VYM 핵심 지표 비교",
  description: "SCHD, JEPI, VYM 같은 주요 ETF를 운용보수, AUM, 상위 보유종목, 배당 일정 기준으로 비교할 수 있는 ETF 비교 페이지입니다.",
  alternates: { canonical: "/etf/compare" },
  openGraph: {
    title: "ETF 비교 | SCHD·JEPI·VYM 핵심 지표 비교",
    description: "SCHD, JEPI, VYM 같은 주요 ETF를 운용보수, AUM, 상위 보유종목, 배당 일정 기준으로 비교할 수 있는 ETF 비교 페이지입니다.",
    url: "https://bluedino.kr/etf/compare",
    siteName: "BlueDino",
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ETF 비교 | SCHD·JEPI·VYM 핵심 지표 비교",
    description: "SCHD, JEPI, VYM 같은 주요 ETF를 운용보수, AUM, 상위 보유종목, 배당 일정 기준으로 비교할 수 있는 ETF 비교 페이지입니다.",
  },
};

export const dynamic = "force-dynamic";

export default async function EtfComparePage({
  searchParams,
}: {
  searchParams: Promise<{ left?: string | string[]; right?: string | string[] }>;
}) {
  const resolved = await searchParams;
  const left = validEtfSymbol(resolved.left) ?? "SCHD";
  const right = validEtfSymbol(resolved.right) ?? "JEPI";
  const choices = (selected: string) => ETF_OPTIONS.some((item) => item.value === selected)
    ? ETF_OPTIONS : [...ETF_OPTIONS, { value: selected, label: selected }];

  let compareData: Awaited<ReturnType<typeof getEtfCompare>> | null = null;
  try {
    compareData = await getEtfCompare(left, right);
  } catch {
    console.error("ETF compare load failed");
  }

  const leftData = compareData?.left;
  const rightData = compareData?.right;
  const hasComparisonValues = [leftData, rightData].some((side) =>
    side && (side.topHoldings.length > 0 || side.dividendEvents.length > 0 ||
      side.quote?.price !== undefined || side.quote?.changesPercentage !== undefined ||
      side.info?.expenseRatio !== undefined || side.info?.assetsUnderManagement !== undefined ||
      side.info?.avgVolume !== undefined || side.info?.inceptionDate !== undefined ||
      side.info?.description !== undefined));

  const metrics = [
    {
      label: "현재 가격",
      left: formatCurrency(leftData?.quote?.price),
      right: formatCurrency(rightData?.quote?.price),
    },
    {
      label: "1일 등락",
      left: formatPercent(leftData?.quote?.changesPercentage),
      right: formatPercent(rightData?.quote?.changesPercentage),
    },
    {
      label: "운용보수",
      left: formatPercent(leftData?.info?.expenseRatio),
      right: formatPercent(rightData?.info?.expenseRatio),
    },
    {
      label: "AUM",
      left: formatCurrency(leftData?.info?.assetsUnderManagement, true),
      right: formatCurrency(rightData?.info?.assetsUnderManagement, true),
    },
    {
      label: "평균 거래량",
      left: leftData?.info?.avgVolume?.toLocaleString("en-US") ?? "-",
      right: rightData?.info?.avgVolume?.toLocaleString("en-US") ?? "-",
    },
    {
      label: "설정일",
      left: formatDividendDate(leftData?.info?.inceptionDate),
      right: formatDividendDate(rightData?.info?.inceptionDate),
    },
  ];

  return (
    <div className="bd-page">
      <div className="bd-container space-y-8">
        <PageHero
          badge="ETF 비교 도구"
          title="ETF 비교"
          description="대표 ETF 2개를 선택하면 가격, 운용보수, AUM, 상위 보유종목, 예정 배당 일정을 한 화면에서 비교할 수 있습니다."
          actions={<NavPills />}
        />

        <section className="bd-card-soft bd-card-padding">
          <form className="grid gap-4 md:grid-cols-[1fr_1fr_auto]">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-300">왼쪽 ETF</span>
              <select name="left" defaultValue={left} className="bd-select">
                {choices(left).map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-300">오른쪽 ETF</span>
              <select name="right" defaultValue={right} className="bd-select">
                {choices(right).map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-end">
              <button type="submit" className="bd-button-primary w-full">
                비교하기
              </button>
            </div>
          </form>
        </section>

        {!leftData || !rightData ? (
          <EmptyState
            title="비교 데이터를 확인할 수 없습니다"
            description="제공처에서 비교할 데이터를 가져오지 못했습니다. 다른 ETF를 선택하거나 잠시 후 다시 시도해 주세요."
          />
        ) : (
          <>
            <InfoNotice>{hasComparisonValues
              ? "확인된 값만 표시합니다. 지표의 ‘-’는 확인되지 않은 값이며 0을 뜻하지 않습니다."
              : "현재 비교 지표를 확인할 수 없습니다. 아래 ‘-’는 확인되지 않은 값이며 0을 뜻하지 않습니다."}</InfoNotice>
            <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <article className="bd-card-soft bd-card-padding">
                <h2 className="bd-title-md">핵심 지표 비교</h2>
                <div className="mt-5 overflow-x-auto">
                  <table className="min-w-full text-sm text-slate-200">
                    <thead className="text-left text-xs uppercase tracking-wide text-slate-400">
                      <tr>
                        <th className="py-3">항목</th>
                        <th className="py-3 text-white">{leftData.symbol}</th>
                        <th className="py-3 text-white">{rightData.symbol}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.map((metric) => (
                        <tr key={metric.label} className="border-t border-slate-800">
                          <td className="py-3 text-slate-400">{metric.label}</td>
                          <td className="py-3 font-medium">{metric.left}</td>
                          <td className="py-3 font-medium">{metric.right}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>

              <article className="bd-card-soft bd-card-padding">
                <h2 className="bd-title-md">비교 메모</h2>
                <div className="mt-5 space-y-3 text-sm leading-7 text-slate-300">
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                    <span className="font-semibold text-white">{leftData.symbol}</span>
                    <p>{leftData.info?.description || "상품 설명을 확인할 수 없습니다."}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                    <span className="font-semibold text-white">{rightData.symbol}</span>
                    <p>{rightData.info?.description || "상품 설명을 확인할 수 없습니다."}</p>
                  </div>
                  <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4 text-cyan-100">
                    두 ETF의 비용, 규모, 보유종목, 배당 일정을 나란히 비교하면
                    어떤 상품이 내 투자 목적에 더 맞는지 빠르게 점검할 수 있습니다.
                  </div>
                </div>
              </article>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              {[leftData, rightData].map((etf, side) => (
                <article key={`${side}-${etf.symbol}`} className="bd-card-soft bd-card-padding">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="bd-badge">{etf.symbol}</span>
                      <h2 className="mt-3 text-2xl font-bold text-white">{etf.displayName}</h2>
                      <p className="mt-2 text-sm leading-7 text-slate-400">
                        상위 보유종목과 예정 배당 일정을 함께 보여주는 비교 카드입니다.
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-right">
                      <div className="text-xs text-slate-400">현재 가격</div>
                      <div className="text-xl font-bold text-white">
                        {formatCurrency(etf.quote?.price)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-6 md:grid-cols-2">
                    <div>
                      <h3 className="text-base font-semibold text-white">상위 보유종목</h3>
                      {etf.holdingsState === "partial" && <p className="mt-2 text-sm text-slate-400">확인된 보유종목만 표시합니다.</p>}
                      <div className="mt-3 space-y-2">
                        {etf.topHoldings.length === 0 ? (
                          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
                            {etf.holdingsState === "available" ? "제공처에 공개된 보유종목을 찾지 못했습니다." : "보유종목을 확인할 수 없습니다."}
                          </div>
                        ) : (
                          etf.topHoldings.map((holding, index) => (
                            <div
                              key={`${etf.symbol}-${holding.asset}-${index}`}
                              className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
                            >
                              <div>
                                <div className="font-semibold text-white">
                                  {holding.asset || holding.name || "-"}
                                </div>
                                <div className="text-xs text-slate-400">{holding.name || ""}</div>
                              </div>
                              <div className="font-medium text-cyan-300">
                                {formatPercent(holding.weightPercentage)}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-white">예정 배당 일정</h3>
                      {compareData?.calendarState === "partial" && etf.dividendEvents.length > 0 && <p className="mt-2 text-sm text-slate-400">확인된 일정만 표시합니다.</p>}
                      <div className="mt-3 space-y-2">
                        {etf.dividendEvents.length === 0 ? (
                          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
                            {compareData?.calendarState === "available" ? "조회된 예정 배당 일정이 없습니다. 향후 배당이 없다는 의미는 아닙니다." : "예정 배당 일정을 확인할 수 없습니다."}
                          </div>
                        ) : (
                          etf.dividendEvents.map((event, index) => (
                            <div
                              key={`${etf.symbol}-dividend-${index}`}
                              className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <span className="font-semibold text-white">
                                  배당락일 {formatDividendDate(event.date)}
                                </span>
                                <span className="text-cyan-300">{event.frequency || "-"}</span>
                              </div>
                              <div className="mt-2 text-slate-400">
                                지급일 {formatDividendDate(event.paymentDate)} · 배당금{" "}
                                {event.dividend !== undefined ? `$${event.dividend.toFixed(3)}` : "-"}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          </>
        )}
      </div>
    </div>
  );
}