import type { Metadata } from "next";
import Script from "next/script";
import { officialPolicyLinks } from "@/lib/finance/policyReviews";
import IsaTaxSavingsClient from "./IsaTaxSavingsClient";
import PageTrustFooter from "@/components/trust/PageTrustFooter";
import CalculatorReferenceBox, { RelatedCalculatorLinks } from "../components/CalculatorReferenceBox";

const canonicalPath = "/cal/isa-tax-savings";
const pageUrl = `https://bluedino.kr${canonicalPath}`;
const pageTitle = "ISA 절세 효과 계산기 | 과세 대상 순이익·비과세 한도 비교 | BlueDino";
const pageDescription = "ISA 과세 대상 순이익을 입력해 일반형 200만 원·서민형 400만 원 비과세와 초과분 9.9% 분리과세를 비교하세요. 일반 계좌에서도 비과세인 국내 상장주식 매매차익은 제외합니다.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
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

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "ISA 절세 효과 계산기",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  description: pageDescription,
  url: pageUrl,
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "BlueDino", item: "https://bluedino.kr" },
    { "@type": "ListItem", position: 2, name: "금융 계산기", item: "https://bluedino.kr/cal" },
    { "@type": "ListItem", position: 3, name: "ISA 절세 효과 계산기", item: pageUrl },
  ],
};

export default function Page() {
  return (
    <>
      <Script id="isa-tax-savings-jsonld" type="application/ld+json" dangerouslySetInnerHTML={ { __html: JSON.stringify(structuredData) } } />
      <Script id="isa-tax-savings-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={ { __html: JSON.stringify(breadcrumbSchema) } } />
      <IsaTaxSavingsClient />
      <div className="bd-container-narrow bd-section">
        <section className="bd-card bd-card-padding">
          <h2 className="bd-title-md">ISA에 지금 적용되는 기준</h2>
          <p className="bd-text-sub mt-2">현행 법령 확인: 2026년 12월 23일</p>
          <p className="bd-text-main mt-3">일반형 200만 원, 요건을 충족한 서민형·농어민형 400만 원까지 비과세예요. 초과분은 지방소득세 포함 9.9%를 적용해 비교합니다. 발표나 법안에 나온 다른 한도는 시행 법령에 반영되기 전엔 이 계산기에 적용하지 않아요.</p>
          <p className="bd-text-main mt-3">2026년 12월 2일 국회에서 생산적금융 ISA 신설안이 의결됐습니다. 이는 일반 ISA와 구별되는 제도입니다. 공포·시행 법령 및 실제 상품 출시·가입 안내를 확인하기 전에는 현재 일반 ISA 계산에 적용하지 않습니다.</p>
        </section>
        <CalculatorReferenceBox sources={[{ label: "국가법령정보센터 조세특례제한법 제91조의18", href: officialPolicyLinks.isa }, { label: "국회예산정책처 2026년 개정세법 심의 결과", href: "https://nabo.go.kr/ko/report/analysisView.do?idx=9610&key=2509090001" }, { label: "KB증권 ISA 과세·상품별 세금 안내", href: "https://www.kbsec.com/go.able?linkcd=m05080009" }, { label: "신한투자증권 ISA 손익통산·가입 조건", href: "https://open.shinhansec.com/mobilealpha/html/FP/SB5491T01.html" }]} />
        <RelatedCalculatorLinks links={[{ label: "청년도약계좌 계산기", href: "/cal/youth-leap-account" }, { label: "청년미래적금 계산기", href: "/cal/youth-future-savings" }, { label: "연금저축 세액공제 계산기", href: "/cal/pension-tax-credit" }, { label: "IRP 세액공제 계산기", href: "/cal/irp-tax-credit" }]} />
        <PageTrustFooter pageKind="ISA 절세 효과 계산기" updatedAt="2026-12-23" />
      </div>
    </>
  );
}
