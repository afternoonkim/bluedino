import type { Metadata } from "next";
import Script from "next/script";
import JeonseLoanInterestClient from "./JeonseLoanInterestClient";
import PageTrustFooter from "@/components/trust/PageTrustFooter";
import CalculatorReferenceBox from "../components/CalculatorReferenceBox";

const canonicalPath = "/cal/jeonse-loan-interest";
const pageUrl = `https://bluedino.kr${canonicalPath}`;
const pageTitle = "전세대출 이자 계산기 | BlueDino";
const pageDescription = "전세 보증금·예상 대출금·금리·기간을 입력해 월 이자와 총 이자 부담을 계산";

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
  name: "전세대출 이자 계산기",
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
    { "@type": "ListItem", position: 2, name: "투자 계산기", item: "https://bluedino.kr/cal/calculator" },
    { "@type": "ListItem", position: 3, name: "전세대출 이자 계산기", item: pageUrl },
  ],
};

export default function Page() {
  return (
    <>
      <Script id="jeonse-loan-interest-jsonld" type="application/ld+json" dangerouslySetInnerHTML={ { __html: JSON.stringify(structuredData) } } />
      <Script id="jeonse-loan-interest-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={ { __html: JSON.stringify(breadcrumbSchema) } } />
      <JeonseLoanInterestClient />
      <div className="bd-container-narrow bd-section">
        <section className="bd-card-soft bd-card-padding">
          <h2 className="bd-title-md">2027년 전세대출보증 변경 안내</h2>
          <p className="bd-text-main mt-3">주택도시보증공사(HUG)는 12월 18일 보증 제한 대상 확대를 안내했습니다. 2027년 1월 1일 이후 체결한 전월세 계약으로 보증을 신청할 때 다음 세 조건을 모두 충족하면 제한 대상입니다.</p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-300">
            <li>배우자를 포함해 수도권 또는 규제지역에 아파트 한 채를 보유한 경우</li>
            <li>보유 아파트를 임대 중인 경우(본인·배우자의 직계존비속에게 임대한 경우 제외)</li>
            <li>본인과 배우자 모두 그 아파트에서 실거주한 적이 없는 경우</li>
          </ul>
          <p className="bd-text-main mt-3">법적 의무 등에 따른 실거주 예정 또는 금융회사 심사위원회가 인정한 사유에 따라 예외가 있을 수 있습니다. 1주택자 모두가 일률적으로 대출을 받을 수 없게 되는 것은 아닙니다. 이 계산기는 입력한 대출액의 이자만 계산하고 보증 승인·한도·보증료는 산정하지 않으므로 계약 전에 해당 기관과 은행에 확인하세요.</p>
        </section>
        <CalculatorReferenceBox sources={[
          { label: "HUG 12월 18일 전세대출보증 관련 조치 공지", href: "https://www.khug.or.kr/khmb/m/cc/nn/ccnn000002.jsp?idx=38832&tabIdx=1" },
          { label: "주택도시기금 청년전용 버팀목 전세자금 안내", href: "https://nhuf.molit.go.kr/FP/FP05/FP0502/FP05020301.jsp" },
          { label: "주택도시기금 일반 버팀목 전세자금 안내", href: "https://nhuf.molit.go.kr/FP/FP05/FP0502/FP05020101.jsp" },
        ]} />
        <PageTrustFooter pageKind="전세대출 이자 계산기" updatedAt="2026-12-25" />
      </div>
    </>
  );
}
