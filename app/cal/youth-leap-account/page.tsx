import type { Metadata } from "next";
import Script from "next/script";
import YouthLeapClient from "./YouthLeapClient";
import Link from "next/link";
import { officialPolicyLinks, policyReviewedLabel, policyReviewedOn } from "@/lib/finance/policyReviews";
import CalculatorPageLayout from "../components/CalculatorPageLayout";
import PageTrustFooter from "@/components/trust/PageTrustFooter";

const canonicalPath = "/cal/youth-leap-account";
const pageUrl = `https://bluedino.kr${canonicalPath}`;
const pageTitle = "청년도약계좌 예상금액 계산기 | 만기수령액·정부기여금 확인 | BlueDino";
const pageDescription = "청년도약계좌 예상금액 계산기입니다. 월 납입액, 소득 구간, 약정 금리, 정부기여금을 넣어 5년 만기수령액을 바로 확인하세요.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  keywords: ["청년도약계좌 예상금액 계산기", "청년도약계좌 계산기", "청년도약계좌 만기수령액", "청년도약계좌 만기", "정부기여금 계산", "청년 적금 계산"],
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: pageUrl,
    siteName: "BlueDino",
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
  },
};

const webAppSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "청년도약계좌 예상금액 계산기",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  description: pageDescription,
  url: pageUrl,
};

const faqs = [
  { question: "청년도약계좌는 지금 신규 가입할 수 있나요?", answer: "신규 가입은 2025년 12월 31일 종료됐어요. 기존 가입자는 유지 조건을 충족하면 만기까지 혜택을 받을 수 있고, 이 계산기로 만기 예상액을 확인할 수 있어요." },
  { question: "5년 만기 전에 해지하면 어떻게 되나요?", answer: "특별중도해지와 일반중도해지는 적용 기준이 달라요. 일반중도해지도 3년 이상 유지 등 적용 요건을 충족하면 비과세와 정부기여금 일부(60%)가 적용될 수 있어요. 해지 전에 가입 은행에서 본인 지급액과 사유별 요건을 확인하세요." },
  { question: "총급여 6,000만 원을 넘으면 기여금은 얼마인가요?", answer: "총급여 6,000만 원 초과 7,500만 원 이하 가입 구간은 정부기여금 없이 비과세 혜택이 적용돼요. 실제 기여금은 가입 이후 개인소득 유지심사로 달라질 수 있어요." },
  { question: "청년미래적금으로 바꾸려면 먼저 해지해야 하나요?", answer: "지난 2차 전환 기간에는 새 계좌를 먼저 개설하고 기존 계좌 특별중도해지를 신청하는 순서였어요. 2차는 종료됐고 다음 전환 가능 여부는 해당 모집의 공식 조건을 확인해야 해요. 기존 계좌를 먼저 해지하지 마세요." },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "BlueDino", item: "https://bluedino.kr" },
    { "@type": "ListItem", position: 2, name: "투자 계산기", item: "https://bluedino.kr/cal/calculator" },
    { "@type": "ListItem", position: 3, name: "청년도약계좌 예상금액 계산기", item: pageUrl },
  ],
};

export default function Page() {
  return (
    <>
      <Script id="youth-leap-account-app-jsonld" type="application/ld+json" dangerouslySetInnerHTML={ { __html: JSON.stringify(webAppSchema) } } />
      <Script id="youth-leap-account-faq-jsonld" type="application/ld+json" dangerouslySetInnerHTML={ { __html: JSON.stringify(faqSchema) } } />
      <Script id="youth-leap-account-breadcrumb-jsonld" type="application/ld+json" dangerouslySetInnerHTML={ { __html: JSON.stringify(breadcrumbSchema) } } />
      <CalculatorPageLayout
        title={`청년도약계좌 예상금액 계산기 - 5년 만기수령액 확인`}
        hero="2025년 12월 31일 신규 가입이 종료됐어요. 기존 가입자는 월 납입액, 최근 적용된 총급여 구간과 금리로 만기 예상액을 확인하세요."
        calcChildren={<YouthLeapClient />}
        whenToUse={[
            "기존 청년도약계좌 가입자가 만기 예상 금액을 미리 확인하고 싶을 때",
            "유지심사에서 적용된 총급여 구간으로 예상 기여금을 확인하고 싶을 때",
            "일반 적금 대비 청년도약계좌가 얼마나 유리한지 비교하고 싶을 때",
            "월 30·50·70만 원 등 납입 금액별 결과를 비교해 본인 가계에 맞춰 선택할 때",
        ]}
        formula={ {
          title: "청년도약계좌 계산 기준",
          body: [
              "총 납입원금 = 월 납입액 × 60개월 (최대 70만 × 60 = 4,200만 원)",
              "정부기여금 = 기존 매칭 한도 구간 × 소득별 매칭률 + 확대 구간 × 3.0%. 예: 총급여 2,400만 원 이하 월 70만 원 납입 시 40만 원 × 6% + 30만 원 × 3% = 월 33,000원",
              "비과세 이자 = 본인 납입원금 × 약정 금리 × (평균 적립 기간 / 12)를 기본값으로 계산합니다. 정부기여금 이자 반영 여부는 은행별 처리 방식에 따라 달라질 수 있어 계산기에서 선택할 수 있습니다.",
              "5년 만기 평가금액 = 납입원금 + 매칭금 + 비과세 이자 (이자·매칭 모두 비과세)",
          ],
        } }
        examples={[
          { title: "예시 1: 총급여 4,000만 원, 월 70만 원 납입", body: "월 기여금은 60만 원 × 3.7%와 나머지 10만 원 × 3%를 합친 25,200원입니다. 같은 조건을 60개월 유지한다고 가정하면 기여금은 151만 2,000원입니다." },
          { title: "예시 2: 총급여 2,300만 원, 월 50만 원 납입", body: "월 기여금은 40만 원 × 6%와 나머지 10만 원 × 3%를 합친 27,000원입니다. 같은 조건을 60개월 유지한다고 가정하면 기여금은 162만 원입니다." },
        ]}
        faqs={faqs}
        relatedCalculators={[
            { label: "청년미래적금 계산기", href: "/cal/youth-future-savings" },
            { label: "예금 이자 계산기", href: "/cal/deposit-interest" },
            { label: "적금 이자 계산기", href: "/cal/installment-savings" },
            { label: "ISA 절세 효과 계산기", href: "/cal/isa-tax-savings" },
        ]}
        accuracyLevel="제도 기준 반영"
        basisLabel={`공식 안내 확인: ${policyReviewedLabel} · 2025년 1월 납입분부터 적용된 확대 기여금 기준`}
        officialSources={[{ label: "서민금융진흥원 청년도약계좌 안내", href: officialPolicyLinks.leap }, { label: "신규 가입 종료 및 기존 가입자 안내", href: officialPolicyLinks.leapClosure }, { label: "금융위원회 기여금·중도해지 안내", href: officialPolicyLinks.leapContribution }, { label: "금융위원회 총급여 구간별 안내", href: officialPolicyLinks.leapIncome }]}
        caution={`청년도약계좌는 신규 가입이 종료된 상품입니다. 기존 가입자의 실제 기여금, 우대금리, 중도해지 처리, 가구소득 요건은 가입 당시 조건과 은행 안내에 따라 달라질 수 있습니다.`}
      />
      <div className="bd-container-narrow bd-section">
        <Link href="/cal/youth-future-savings" className="bd-button-secondary">청년미래적금 다음 모집 공식 안내 보기</Link>
        <PageTrustFooter pageKind="청년도약계좌 만기 시뮬레이션 계산기" updatedAt={policyReviewedOn} />
      </div>
    </>
  );
}
