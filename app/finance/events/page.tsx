import type { Metadata } from "next";
import ReferralCodeList from "@/components/finance/ReferralCodeList";

export const metadata: Metadata = {
  title: "앱테크 추천인 코드 모음 | 모니모·빗썸·라플·케이뱅크",
  description: "모니모, 빗썸, 카카오페이증권, 라플, 케이뱅크 알파카드의 친구 초대 안내와 현재 혜택을 확인할 방법을 정리했습니다.",
  alternates: { canonical: "/finance/events" },
};

export default function BenefitsPage() {
  return (
    <main className="bd-page">
      <div className="bd-container mx-auto max-w-3xl space-y-4 pb-8">
        <header className="space-y-1 py-3 md:py-6">
          <h1 className="text-[22px] font-bold tracking-tight text-white md:text-3xl">앱테크 추천인 코드</h1>
          <p className="text-[13px] leading-6 text-slate-300">앱별로 공식 초대 안내와 아직 확인되지 않은 혜택을 구분했어요. 가입이나 카드 신청 전에 앱에서 본인 대상과 조건을 확인하세요.</p>
        </header>
        <ReferralCodeList />
      </div>
    </main>
  );
}
