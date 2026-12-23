import type { Metadata } from "next";
import Script from "next/script";
import IrpTaxCreditClient from "./IrpTaxCreditClient";
import PageTrustFooter from "@/components/trust/PageTrustFooter";
import CalculatorReferenceBox, { RelatedCalculatorLinks } from "../components/CalculatorReferenceBox";

const canonicalPath = "/cal/irp-tax-credit";
const pageUrl = `https://bluedino.kr${canonicalPath}`;
const pageTitle = "IRP 세액공제 계산기 | BlueDino";
const pageDescription = "IRP·연금저축 합산 900만 원 한도에서 근로소득·종합소득 기준을 구분해 예상 세액공제액을 계산합니다. 실제 환급액은 납부세액에 따라 달라집니다.";

export const metadata: Metadata = {
  title: pageTitle,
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
  name: "IRP 세액공제 계산기",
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
    { "@type": "ListItem", position: 2, name: "계산기", item: "https://bluedino.kr/cal" },
    { "@type": "ListItem", position: 3, name: "IRP 세액공제 계산기", item: pageUrl },
  ],
};

export default function Page() {
  return (
    <>
      <Script id="irp-tax-credit-jsonld" type="application/ld+json" dangerouslySetInnerHTML={ { __html: JSON.stringify(structuredData) } } />
      <Script id="irp-tax-credit-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={ { __html: JSON.stringify(breadcrumbSchema) } } />
      <IrpTaxCreditClient />
      <div className="bd-container-narrow bd-section">
        <section className="bd-card bd-card-padding">
          <h2 className="bd-title-md">2027년 개정안과 현재 계산 기준</h2>
          <p className="bd-text-main mt-3">국회예산정책처 2026년 12월 18일 보고서는 청년 퇴직연금계좌 세액공제율 확대 개정안의 국회 의결 내용을 안내합니다. 이 계산기는 2026년 현행 기준이며 개정안은 공포·시행 법령과 세부 적용 요건을 확인하기 전까지 반영하지 않습니다.</p>
        </section>
        <CalculatorReferenceBox sources={[{ label: "국세청 연금계좌 세액공제 안내", href: "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7875&mi=6449" }, { label: "국회예산정책처 2026년 개정세법 심의 결과", href: "https://nabo.go.kr/ko/report/analysisView.do?idx=9610&key=2509090001" }, { label: "금융감독원 통합연금포털", href: "https://100lifeplan.fss.or.kr" }, { label: "근로복지공단 퇴직연금 안내", href: "https://www.comwel.or.kr" }]} />
        <RelatedCalculatorLinks links={[{ label: "연금저축 세액공제 계산기", href: "/cal/pension-tax-credit" }, { label: "연금 수령액 계산기", href: "/cal/pension-payout" }, { label: "연봉 실수령액 간이 계산기", href: "/cal/salary-net" }, { label: "ISA 절세 계산기", href: "/cal/isa-tax-savings" }]} />
        <PageTrustFooter pageKind="IRP 세액공제 계산기" updatedAt="2026-12-23" />
      </div>
    </>
  );
}
