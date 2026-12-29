import type { Metadata } from "next";
import Script from "next/script";
import YouthFutureSavingsClient from "./YouthFutureSavingsClient";
import PageTrustFooter from "@/components/trust/PageTrustFooter";
import { youthFutureSavingsUpdate as update } from "@/lib/finance/youthFutureSavings";

const canonicalPath = "/cal/youth-future-savings";
const pageUrl = `https://bluedino.kr${canonicalPath}`;
const pageTitle = "청년미래적금 계산기 | 2차 모집 종료·3차 일정·3년 예상액 | BlueDino";
const pageDescription = "2026년 청년미래적금 2차 신청과 계좌개설은 끝났습니다. 금융위원회가 안내한 3차 모집 예정 시기와 2026년 조건 기준 3년 만기 예상액을 확인하세요.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  keywords: ["청년미래적금 계산기", "청년미래적금", "2026 청년 적금", "청년미래적금 일반형 우대형"],
  alternates: { canonical: canonicalPath },
  openGraph: { title: pageTitle, description: pageDescription, url: pageUrl, siteName: "BlueDino", locale: "ko_KR", type: "website" },
  twitter: { card: "summary_large_image", title: pageTitle, description: pageDescription },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "청년미래적금 계산기",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  description: pageDescription,
  url: pageUrl,
};

export default function Page() {
  return (
    <>
      <Script id="youth-future-savings-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <main className="bd-page">
        <div className="bd-container-narrow bd-section">
          <section className="bd-card bd-card-padding">
            <span className="bd-badge">청년미래적금</span>
            <h1 className="bd-title-lg mt-4">청년미래적금 계산기</h1>
            <p className="bd-text-main mt-4">2026년 2차 가입신청과 계좌개설은 모두 종료됐습니다. 금융위원회는 3차 모집을 {update.nextRound.expectedPeriod} 중 진행할 예정이라고 발표했으며, 구체적인 접수 날짜는 아직 공개하지 않았습니다.</p>
          </section>
          <YouthFutureSavingsClient />
          <section className="bd-card-soft bd-card-padding">
            <h2 className="bd-title-md">청년미래적금 계산 기준</h2>
            <div className="mt-4 space-y-3 text-sm leading-7 text-slate-300">
              <p>이 계산기는 2026년 2차 조건을 기준으로 일반형 6%, 우대형 12%의 정부기여금을 적용합니다. 기여금에 붙는 이자는 기본금리로 추정합니다. 2027년 개편 및 소급 지급분은 계산에 포함하지 않습니다.</p>
              <p>2026년 2차에서 비과세만 적용된 유형은 정부기여금 없이 계산합니다.</p>
              <p>금리는 기본금리와 우대금리를 나눠 입력할 수 있으며, 기본 예시는 5% + 3%p = 연 8%입니다. 실제 우대금리와 가입 조건은 취급 금융사 안내를 확인해야 합니다.</p>
            </div>
          </section>
          <section className="bd-card-soft bd-card-padding">
            <h2 className="bd-title-md">2차 모집 종료, 3차는 {update.nextRound.expectedPeriod} 예정</h2>
            <dl className="mt-3 space-y-2 text-sm leading-7 text-slate-300">
              <div><dt className="inline font-semibold text-slate-100">지난 2차 신청:</dt><dd className="ml-2 inline">{update.roundTwo.applicationPeriod} ({update.roundTwo.closingTime} 마감)</dd></div>
              <div><dt className="inline font-semibold text-slate-100">지난 2차 계좌개설:</dt><dd className="ml-2 inline">{update.roundTwo.openingPeriod} (심사 통과자 대상, 종료)</dd></div>
              <div><dt className="inline font-semibold text-slate-100">다음 3차 모집:</dt><dd className="ml-2 inline">{update.nextRound.expectedPeriod} 예정. 정확한 신청일은 아직 공개되지 않았습니다.</dd></div>
            </dl>
            <p className="bd-text-main mt-4">금융위원회는 국회가 확정한 2027년 예산에 일반형의 개인·가구소득 요건 폐지와 우대형 기여금 인상(12%에서 15%, 지방 중소기업 재직자 우대 대상 25%)을 반영했다고 밝혔습니다. 기존 가입자의 상향분도 2027년 1분기 중 소급 지급할 계획입니다. 실제 적용 대상과 시기는 공식 안내에서 확인하세요.</p>
            <p className="mt-3 text-sm leading-7 text-slate-300">2026년 12월 22일 개정된 조세특례제한법 제91조의25는 2027년 1월 1일부터 시행되며, 청년미래적금 이자소득 비과세 조문의 종전 소득요건을 삭제했습니다. 다만 비과세 법률 개정과 정부기여금 지급 기준은 구분해야 합니다. 실제 3차 가입 자격, 기여금 지급·소급 절차와 적용일은 시행령 및 금융위원회·취급기관의 새 모집 안내를 확인하세요. 현재 계산기는 2026년 조건을 유지합니다.</p>
            <p className="mt-3 text-sm leading-7 text-slate-300">청년도약계좌에서 갈아타려는 경우, 2차에서는 청년미래적금 계좌를 먼저 개설한 뒤 특별중도해지를 하는 순서였습니다. 다음 모집에서 같은 방식으로 진행되는지는 새 공지에서 확인하고 기존 계좌를 먼저 해지하지 마세요.</p>
            <div className="mt-4 grid gap-3 md:grid-cols-2 text-sm font-semibold text-slate-200">
              <a href={update.roundTwo.resultsUrl} target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 transition hover:border-cyan-400/50 hover:text-cyan-200">금융위원회 12월 3일 2차 결과·3차 계획 ↗</a>
              <a href={update.governmentBudgetUrl} target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 transition hover:border-cyan-400/50 hover:text-cyan-200">금융위원회 2027년 예산 확정 안내 ↗</a>
              <a href={update.enactedTaxLawUrl} target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 transition hover:border-cyan-400/50 hover:text-cyan-200">조세특례제한법 제91조의25 (2027.1.1. 시행) ↗</a>
              <a href={update.officialProductUrl} target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 transition hover:border-cyan-400/50 hover:text-cyan-200">서민금융진흥원 청년미래적금 안내 ↗</a>
              <a href="https://portal.kfb.or.kr" target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 transition hover:border-cyan-400/50 hover:text-cyan-200">취급 금융회사 상품 설명서 ↗</a>
            </div>
          </section>
          <section className="bd-card-soft bd-card-padding">
            <h2 className="bd-title-md">함께 보면 좋은 계산기</h2>
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="bd-button-secondary" href="/cal/youth-leap-account">청년도약계좌 계산기</a>
              <a className="bd-button-secondary" href="/cal/deposit-interest">예금 이자 계산기</a>
              <a className="bd-button-secondary" href="/cal/installment-savings">적금 이자 계산기</a>
              <a className="bd-button-secondary" href="/cal/isa-tax-savings">ISA 절세 계산기</a>
            </div>
          </section>
        </div>
      </main>
      <div className="bd-container-narrow bd-section"><PageTrustFooter pageKind="청년미래적금 계산기" updatedAt={update.verifiedAt} /></div>
    </>
  );
}
