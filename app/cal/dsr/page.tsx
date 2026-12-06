import { officialPolicyLinks, policyReviewedLabel, policyReviewedOn } from "@/lib/finance/policyReviews";
import Script from "next/script";
import type { Metadata } from "next";
import CalculatorLandingSection from "../components/CalculatorLandingSection";
import CalculatorResultSeoNote from "../components/CalculatorResultSeoNote";
import CalculatorMetaSections from "../components/CalculatorMetaSections";
import PageTrustFooter from "@/components/trust/PageTrustFooter";
import { buildCalculatorFaqSchema, getCalculatorLandingData } from "../components/calculatorLandingData";
import DsrCalculatorClient from "./DsrCalculatorClient";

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
        basisLabel={`공식 안내 확인: ${policyReviewedLabel} · 계산은 입력한 금리 기준`}
        officialSources={[{ label: "금융위원회 2026년 스트레스 DSR 안내", href: officialPolicyLinks.dsr }, { label: "금융위원회 신용대출 DSR 산정만기 안내", href: "https://fsc.go.kr/no010101/76740" }, { label: "금융위원회 전세대출 DSR 적용 문답", href: "https://www.fsc.go.kr/po020201/85518" }, { label: "금융감독원 금융소비자 정보", href: "https://www.fss.or.kr" }, { label: "취급 금융회사 대출 심사 기준", href: "https://portal.kfb.or.kr" }]}
        relatedCalculators={[{ label: "LTV 계산기", href: "/cal/ltv", description: "담보가치 기준 대출 가능 금액을 함께 확인할 수 있습니다." }, { label: "주담대 계산기", href: "/cal/mortgage", description: "월 상환액과 DSR 부담을 함께 볼 수 있습니다." }, { label: "대출이자 계산기", href: "/cal/loan-interest", description: "대출 조건별 상환액을 상세히 확인할 수 있습니다." }]}
        caution="금융위원회 안내상 2026년 12월 31일까지 수도권·규제지역 밖의 주택담보대출에는 2단계 적용 비율을 유지합니다. 이후 신청이라면 새 적용 기준을 확인하세요. 스트레스 금리는 한도 심사용으로 실제 약정 이자에 붙는 금리가 아니며, 이 계산기는 지역·금리 유형별 스트레스 금리나 은행 심사 조건을 자동 적용하지 않습니다."
      />
      <CalculatorResultSeoNote calculator="dsr" />
      {landingData ? <CalculatorLandingSection data={landingData} /> : null}
      <PageTrustFooter pageKind="계산기" updatedAt={policyReviewedOn} />
    </>
  );
}