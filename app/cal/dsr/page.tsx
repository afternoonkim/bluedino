import { officialPolicyLinks } from "@/lib/finance/policyReviews";
import Script from "next/script";
import type { Metadata } from "next";
import CalculatorLandingSection from "../components/CalculatorLandingSection";
import CalculatorResultSeoNote from "../components/CalculatorResultSeoNote";
import CalculatorMetaSections from "../components/CalculatorMetaSections";
import PageTrustFooter from "@/components/trust/PageTrustFooter";
import { buildCalculatorFaqSchema, getCalculatorLandingData } from "../components/calculatorLandingData";
import DsrCalculatorClient from "./DsrCalculatorClient";

const dsrPolicyReviewedOn = "2026-12-25";
const dsrPolicyReviewedLabel = "2026년 12월 25일";
const dsrH1NoticeUrl = "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156793168";
const dsrH1DraftUrl = "https://better.fsc.go.kr/fsc_new/status/adminMap/PrvntcDetail.do?muNo=144&postNo=5563&stNo=11";
const incomeDraftUrl = "https://ombudsman.kotra.or.kr/ob-kr/ob/i-2620/lgsltn/front/gv-detail.do?tmatt_no=0000084755";

export const metadata: Metadata = {
  title: "DSR 계산기 | 총부채원리금상환비율 계산 | BlueDino",
  description:
    "연 소득과 기존 대출 원리금, 신규 대출 조건으로 예상 DSR과 비교 비율별 대출 원금을 추정하세요. 스트레스 DSR과 실제 심사 한도는 별도 확인이 필요합니다.",
  keywords: ["DSR 계산기", "총부채원리금상환비율", "대출 한도 계산", "대출 가능 금액", "주담대 DSR", "BlueDino"],
  alternates: { canonical: "/cal/dsr" },
  openGraph: {
    title: "DSR 계산기 | 총부채원리금상환비율 계산 | BlueDino",
    description:
      "연 소득과 기존 대출 원리금, 신규 대출 조건으로 예상 DSR과 비교 비율별 대출 원금을 추정하세요. 스트레스 DSR과 실제 심사 한도는 별도 확인이 필요합니다.",
    url: "https://bluedino.kr/cal/dsr",
    siteName: "BlueDino",
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DSR 계산기 | 총부채원리금상환비율 계산 | BlueDino",
    description:
      "연 소득과 기존 대출 원리금, 신규 대출 조건으로 예상 DSR과 비교 비율별 대출 원금을 추정하세요. 스트레스 DSR과 실제 심사 한도는 별도 확인이 필요합니다.",
  },
};

const landingData = getCalculatorLandingData("dsr");
const faqStructuredData = buildCalculatorFaqSchema("dsr");

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "DSR 계산기",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  description:
    "연 소득과 기존 대출 원리금, 신규 대출 조건으로 예상 DSR과 비교 비율별 대출 원금을 추정하세요. 스트레스 DSR과 실제 심사 한도는 별도 확인이 필요합니다.",
  url: "https://bluedino.kr/cal/dsr",
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "BlueDino", item: "https://bluedino.kr" },
    { "@type": "ListItem", position: 2, name: "계산기", item: "https://bluedino.kr/cal" },
    { "@type": "ListItem", position: 3, name: "DSR 계산기", item: "https://bluedino.kr/cal/dsr" },
  ],
};

export default function Page() {
  return (
    <>
      {faqStructuredData ? (
        <Script
          id="dsr-faq-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
        />
      ) : null}
      <Script
        id="dsr-계산기-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Script
        id="dsr-breadcrumb-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <DsrCalculatorClient />
      <CalculatorMetaSections
        accuracyLevel="참고 시뮬레이션"
        basisLabel={`공식 안내 확인: ${dsrPolicyReviewedLabel} · 계산은 입력한 금리 기준`}
        officialSources={[{ label: "금융위원회 2027년 상반기 스트레스 DSR 발표(2026년 12월 10일)", href: dsrH1NoticeUrl }, { label: "금융위원회 12월 18일 행정지도 변경 예고(공고 제2026-848호)", href: dsrH1DraftUrl }, { label: "금융감독원 12월 11일 은행업감독업무시행세칙 개정 사전예고", href: incomeDraftUrl }, { label: "금융위원회 2026년 스트레스 DSR 안내", href: officialPolicyLinks.dsr }, { label: "금융위원회 신용대출 DSR 산정만기 안내", href: "https://fsc.go.kr/no010101/76740" }, { label: "금융위원회 전세대출 DSR 적용 문답", href: "https://www.fsc.go.kr/po020201/85518" }, { label: "금융감독원 금융소비자 정보", href: "https://www.fss.or.kr" }, { label: "취급 금융회사 대출 심사 기준", href: "https://portal.kfb.or.kr" }]}
        relatedCalculators={[{ label: "LTV 계산기", href: "/cal/ltv", description: "담보가치 기준 대출 가능 금액을 함께 확인할 수 있습니다." }, { label: "주담대 계산기", href: "/cal/mortgage", description: "월 상환액과 DSR 부담을 함께 볼 수 있습니다." }, { label: "대출이자 계산기", href: "/cal/loan-interest", description: "대출 조건별 상환액을 상세히 확인할 수 있습니다." }]}
        caution="2026년 12월 31일까지 수도권·규제지역 밖 주택담보대출에는 2단계 스트레스 DSR이 적용됩니다. 금융위원회는 2027년 상반기에도 이 기준을 유지하는 행정지도 변경안을 12월 18일 예고했습니다(의견 제출 12월 28일까지, 시행 2027년 1월 1일 예정). 2027년 상반기 산정에 쓰는 스트레스 금리는 2026년 12월 말 은행연합회 고시 예정입니다. 스트레스 금리는 대출 한도 심사에만 쓰이며 실제 약정금리에 더해지지 않습니다. 이 계산기는 지역·금리 유형별 스트레스 금리나 금융회사별 심사 기준을 자동 반영하지 않습니다."
      />
      <div className="bd-container-narrow bd-section">
        <section className="bd-card-soft bd-card-padding">
          <h2 className="bd-title-md">소득이 크게 늘었다면 대출 심사 전 확인할 점</h2>
          <p className="bd-text-main mt-3">금융감독원은 2026년 12월 11일 DSR 소득 산정 기준 개정안을 사전예고했습니다. 최근 소득이 크게 변한 차주는 여러 해의 평균을 사용하도록 하는 내용입니다. 2개년 소득 차이가 20%를 넘으면 2개년 평균, 30%를 넘으면 2개년·3개년 평균 중 낮은 값을 사용하며 휴·복직자는 보금자리론 소득 기준을 준용하는 안입니다.</p>
          <p className="bd-text-main mt-3">12월 31일까지 의견수렴 중인 예고안으로 현재 이 계산기에 자동 반영하지 않습니다. 대출 신청 전 금융회사에서 실제 인정 소득과 최종 시행 기준을 확인하세요.</p>
        </section>
      </div>
      <CalculatorResultSeoNote calculator="dsr" />
      {landingData ? <CalculatorLandingSection data={landingData} /> : null}
      <PageTrustFooter pageKind="계산기" updatedAt={dsrPolicyReviewedOn} />
    </>
  );
}