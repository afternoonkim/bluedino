import { policyReviewedOn } from "@/lib/finance/policyReviews";
import { youthFutureSavingsUpdate } from "@/lib/finance/youthFutureSavings";
import { calculatorLandingData } from "@/app/cal/components/calculatorLandingData";
import { spotlightCompanies } from "@/lib/company-analysis/spotlightCompanies";
import { financeCategories } from "@/lib/finance/config";
import { getIndexableFinanceRoutes } from "@/lib/finance/indexing";
import { getFinanceEntry } from "@/lib/finance/content";
import type { FinanceCategoryKey } from "@/lib/finance/types";
import { guideArticles } from "@/lib/info/guideArticles";
import { strategyArticles } from "@/lib/info/strategyArticles";
import { industryHubs } from "@/lib/industry/config";
import {
  companyAnalysisMarkets,
  getCompanyArticle,
  getSitemapCompanyAnalysisRoutes,
} from "@/lib/company-analysis/data";
import type { CompanyAnalysisMarket } from "@/lib/company-analysis/types";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://bluedino.kr";
const DEFAULT_UPDATED_AT = "2026-05-17";
const CALCULATOR_UPDATED_AT: Record<string, string> = {
  "youth-future-savings": youthFutureSavingsUpdate.verifiedAt,
  "calculator": "2026-10-28",
  "capital-gains": "2026-10-27",
  "dsr": policyReviewedOn,
  "isa-tax-savings": policyReviewedOn,
  "youth-leap-account": policyReviewedOn,
  "ltv": "2026-11-02",
  "cma-interest": "2026-10-22",
  "deposit-interest": "2026-10-24",
  "salary-net": "2026-10-25",
  "retirement-tax": "2026-10-26",
  "parking-account": "2026-11-03",
  "installment-savings": "2026-10-22",
};
const FEED_TITLE = "BlueDino 금융 계산기와 투자 가이드";
const FEED_DESCRIPTION =
  "배당·복리·대출·연금 계산기, 절세계좌 가이드, ETF 투자전략, 산업·기업분석을 실제 금융 결정을 앞두고 필요한 기준을 정리한 BlueDino 최신 콘텐츠입니다.";

export type RssFeedItem = {
  title: string;
  description: string;
  path: string;
  updatedAt?: string;
};

function stripHtml(value: string) {
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function escapeXml(value: string) {
  return stripHtml(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toAbsoluteUrl(path: string) {
  const normalizedBaseUrl = SITE_URL.replace(/\/$/, "");
  return `${normalizedBaseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

function toRssDate(value?: string) {
  const date = new Date(value ?? DEFAULT_UPDATED_AT);
  if (Number.isNaN(date.getTime())) {
    return new Date(DEFAULT_UPDATED_AT).toUTCString();
  }
  return date.toUTCString();
}

function buildStaticFeedItems(): RssFeedItem[] {
  return [
    {
      title: "BlueDino 금융 계산기와 투자 가이드",
      description:
        "배당 계산기, 복리 계산기, 대출이자 계산기, DSR 계산기, LTV 계산기와 ISA·IRP·연금저축·ETF 투자 가이드를 계산기와 가이드로 함께 살펴볼 수 있습니다.",
      path: "/",
      updatedAt: "2026-10-18",
    },
    {
      title: "금융 계산기 모음 | 배당·복리·대출·연금 계산",
      description:
        "투자와 대출, 연금 계획에 자주 필요한 계산기를 목적별로 모아 사용 흐름과 함께 비교할 수 있게 구성했습니다.",
      path: "/cal",
      updatedAt: "2026-10-18",
    },
    {
      title: "대출 갈아타기 절감액 계산기 | 원리금균등상환 비교",
      description: "기존·신규 대출의 전체 이자 차이와 중도상환수수료, 부대비용을 비교하고 비용 회수 시점을 확인하세요.",
      path: "/cal/loan-refinance-saving",
      updatedAt: "2026-10-29",
    },
    {
      title: "금융 질문 가이드 | ISA·IRP·연금저축·대출 기초 정리",
      description:
        "처음 금융상품을 비교할 때 헷갈리는 조건, 세금, 한도, 상환 구조를 질문별로 차근차근 살펴볼 수 있습니다.",
      path: "/finance",
      updatedAt: DEFAULT_UPDATED_AT,
    },
    {
      title: "투자 기초 가이드 | ETF·배당·복리·포트폴리오 이해",
      description:
        "주식과 ETF 투자를 시작하기 전 알아두면 좋은 기본 개념을 사용자 상황 중심으로 비교할 수 있게 구성했습니다.",
      path: "/info/guide",
      updatedAt: DEFAULT_UPDATED_AT,
    },
    {
      title: "투자전략 가이드 | 자산배분·배당·하락장 대응",
      description:
        "투자 목적과 기간에 따라 참고할 수 있는 자산배분, 배당, 은퇴, 하락장 전략을 비교할 수 있게 구성했습니다.",
      path: "/info/strategy",
      updatedAt: DEFAULT_UPDATED_AT,
    },
    {
      title: "기업분석 모음 | 국내기업·해외기업 투자 체크포인트",
      description:
        "국내외 주요 기업의 사업 구조, 실적 변수, 리스크와 투자 체크포인트를 한눈에 비교할 수 있습니다.",
      path: "/company-analysis",
      updatedAt: DEFAULT_UPDATED_AT,
    },
    {
      title: "산업·테마 가이드 | 반도체·2차전지·AI 관련주 비교",
      description:
        "반도체·AI·2차전지 등 주요 산업의 사업 구조와 투자 위험을 비교하고, 관련 기업분석까지 확인해 보세요.",
      path: "/industry",
      updatedAt: DEFAULT_UPDATED_AT,
    },
  ];
}

function buildCalculatorFeedItems(): RssFeedItem[] {
  return Object.values(calculatorLandingData).map((calculator) => ({
    title: `${calculator.title} | 사용법과 결과 해석`,
    description: calculator.description || calculator.intro,
    path: `/cal/${calculator.slug}`,
    updatedAt: CALCULATOR_UPDATED_AT[calculator.slug] ?? DEFAULT_UPDATED_AT,
  }));
}

function buildFinanceFeedItems(): RssFeedItem[] {
  const categoryItems = financeCategories.map((category) => ({
    title: `${category.shortTitle} 가이드 | 핵심 질문과 활용 기준`,
    description: category.description,
    path: category.basePath,
    updatedAt: DEFAULT_UPDATED_AT,
  }));

  const questionItems = getIndexableFinanceRoutes().map(({ category, slug }) => {
    const entry = getFinanceEntry(category as FinanceCategoryKey, slug);
    return {
      title: entry?.title ?? `${category} 금융 질문`,
      description:
        entry?.quickAnswer ??
        entry?.summary ??
        "금융상품을 선택하기 전에 확인해야 할 조건, 비용, 세금, 현금흐름을 비교할 수 있게 구성했습니다.",
      path: `/finance/${category}/${slug}`,
      updatedAt: entry?.updatedAt ?? DEFAULT_UPDATED_AT,
    };
  });

  return [...categoryItems, ...questionItems];
}

function getContentUpdatedAt(article: unknown) {
  if (!article || typeof article !== "object") return DEFAULT_UPDATED_AT;
  const record = article as Record<string, unknown>;
  const updatedAt = typeof record.updatedAt === "string" ? record.updatedAt : undefined;
  const publishedAt = typeof record.publishedAt === "string" ? record.publishedAt : undefined;
  return updatedAt ?? publishedAt ?? DEFAULT_UPDATED_AT;
}

function buildGuideFeedItems(): RssFeedItem[] {
  return Object.values(guideArticles).map((article) => ({
    title: article.title,
    description: article.description,
    path: `/info/guide/${article.slug}`,
    updatedAt: getContentUpdatedAt(article),
  }));
}

function buildStrategyFeedItems(): RssFeedItem[] {
  return Object.values(strategyArticles).map((article) => ({
    title: article.title,
    description: article.description,
    path: `/info/strategy/${article.slug}`,
    updatedAt: getContentUpdatedAt(article),
  }));
}

function buildIndustryFeedItems(): RssFeedItem[] {
  return industryHubs.map((hub) => ({
    title: hub.title,
    description: hub.description,
    path: `/industry/${hub.slug}`,
    updatedAt: DEFAULT_UPDATED_AT,
  }));
}

function buildCompanyFeedItems(): RssFeedItem[] {
  const marketItems = companyAnalysisMarkets.map((market) => ({
    title: `${market.shortTitle} 분석 | 기업별 사업 구조와 투자 체크포인트`,
    description: market.description,
    path: market.basePath,
    updatedAt: DEFAULT_UPDATED_AT,
  }));

  const companyItems = getSitemapCompanyAnalysisRoutes()
    .map(({ market, slug }) => getCompanyArticle(market as CompanyAnalysisMarket, slug))
    .filter((article): article is NonNullable<typeof article> => Boolean(article))
    .map((article) => ({
      title: article.seoTitle,
      description: article.metaDescription,
      path: `/company-analysis/${article.market}/${article.slug}`,
      updatedAt: article.updatedAt ?? article.publishedAt ?? DEFAULT_UPDATED_AT,
    }));

  return [...marketItems, ...companyItems];
}

function buildSpotlightFeedItems(): RssFeedItem[] {
  const latestUpdatedAt = spotlightCompanies.reduce(
    (latest, company) => company.updatedAt > latest ? company.updatedAt : latest,
    DEFAULT_UPDATED_AT,
  );

  return [
    {
      title: "요즘 관심기업 분석 | AI·우주·전력·SMR",
      description: "AI 인프라, 우주, 전력기기, SMR 기업의 최근 변화와 투자 체크포인트를 비교해보세요.",
      path: "/company-analysis/spotlight",
      updatedAt: latestUpdatedAt,
    },
    ...spotlightCompanies.map((company) => ({
      title: `${company.companyNameKo}(${company.ticker}) 주가 전망과 기업분석`,
      description: company.summary,
      path: `/company-analysis/spotlight/${company.slug}`,
      updatedAt: company.updatedAt,
    })),
  ];
}

export function getRssFeedItems(): RssFeedItem[] {
  const items = [
    ...buildStaticFeedItems(),
    ...buildCalculatorFeedItems(),
    ...buildFinanceFeedItems(),
    ...buildGuideFeedItems(),
    ...buildStrategyFeedItems(),
    ...buildIndustryFeedItems(),
    ...buildCompanyFeedItems(),
    ...buildSpotlightFeedItems(),
  ];

  const uniqueItems = Array.from(new Map(items.map((item) => [item.path, item])).values());

  return uniqueItems
    .sort((a, b) => {
      const aTime = new Date(a.updatedAt ?? DEFAULT_UPDATED_AT).getTime();
      const bTime = new Date(b.updatedAt ?? DEFAULT_UPDATED_AT).getTime();
      return bTime - aTime;
    })
    .slice(0, 100);
}

export function buildRssXml() {
  const items = getRssFeedItems();
  const latestUpdatedAt = items[0]?.updatedAt ?? DEFAULT_UPDATED_AT;
  const selfUrl = toAbsoluteUrl("/rss.xml");

  const itemXml = items
    .map((item) => {
      const url = toAbsoluteUrl(item.path);
      return `
    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(item.description)}</description>
      <pubDate>${toRssDate(item.updatedAt)}</pubDate>
    </item>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(FEED_TITLE)}</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>${escapeXml(FEED_DESCRIPTION)}</description>
    <language>ko-KR</language>
    <lastBuildDate>${toRssDate(latestUpdatedAt)}</lastBuildDate>
    <atom:link href="${escapeXml(selfUrl)}" rel="self" type="application/rss+xml" />${itemXml}
  </channel>
</rss>`;
}
