"use client";

import { useState } from "react";
import { Copy, ExternalLink, Check } from "lucide-react";
import { track } from "@vercel/analytics";

type ReferralItem = {
  id: string;
  name: string;
  heading: string;
  code: string;
  url: string;
  officialUrl?: string;
  status: "program-verified" | "unverified";
  note: string;
};

const items: ReferralItem[] = [
  {
    id: "bithumb",
    name: "빗썸",
    heading: "빗썸 추천인 코드 및 입력 방법",
    code: "PSZCWYVMNH",
    url: "https://m.bithumb.com/react/referral/guide?referral=PSZCWYVMNH",
    officialUrl: "https://www.bithumb.com/react/referral",
    status: "program-verified",
    note: "빗썸의 공개 안내에서 생애 최초 가입자 대상 친구초대 제도를 확인했어요. 이 코드의 적용 여부와 실제 지급액·조건은 확인되지 않았어요. 보상을 받기 위해 불필요한 거래를 하지 마세요.",
  },
  {
    id: "kakaopay",
    name: "카카오페이증권",
    heading: "카카오페이증권 친구 초대",
    code: "0RXWXVC70TBD7",
    url: "https://kko.kakao.com/P_FTF_SEC_2608V1?invite_code=0RXWXVC70TBD7&sb=y",
    status: "unverified",
    note: "이 초대 코드가 아직 적용되는지와 주식 보상 조건을 확인하지 못했어요. 카카오페이 앱의 증권 → 이벤트에서 현재 행사를 확인하세요.",
  },
  {
    id: "monimo",
    name: "모니모",
    heading: "모니모 친구 초대",
    code: "OXGWCWK",
    url: "https://m.monimo.com/monimo/homepage/friend/PGIFPMCHomepageFriendInviteBridge001?mnmExcnCmpActiId=MM26072220_002_0001&frndInvtCd=OXGWCWK&invateDate=20261023&isAllJunior=false",
    status: "unverified",
    note: "이전에 안내한 추가 초대 보상의 종료 예정일(2026년 10월 31일)은 지났어요. 기본 젤리 혜택과 기존 코드의 적용 여부는 확인되지 않았어요. 모니모 앱의 현재 친구 초대 안내를 확인하세요.",
  },
  {
    id: "lapl",
    name: "라플",
    heading: "라플레이 친구 초대",
    code: "20250499410",
    url: "https://m.lifeplanet.co.kr/bridge/bm/BM07000S.dev?shareCd=20250499410",
    officialUrl: "https://www.lifeplanet.co.kr/bridge/bm/HPBM080S1.dev",
    status: "unverified",
    note: "라플레이 서비스에 친구 초대 안내는 있지만, 기존 코드 적용 여부와 포인트·추가 리워드 지급은 확인되지 않았어요. 라이프플래닛 앱에서 현재 조건을 확인하세요.",
  },
  {
    id: "kbank-alpha",
    name: "케이뱅크 알파카드",
    heading: "케이뱅크 알파카드 친구 초대",
    code: "파란담비0470",
    url: "https://s.kbanknow.com/c3xHlsq",
    officialUrl: "https://www.kbanknow.com/web/product/card/alpha-card",
    status: "unverified",
    note: "알파카드 공식 상품 안내는 있지만, 이전 추천인 혜택이나 코드의 현재 적용 여부는 확인되지 않았어요. 카드 발급 전에 케이뱅크 앱에서 현재 행사와 지급 조건을 확인하세요.",
  },
];

export default function ReferralCodeList() {
  const [copied, setCopied] = useState<string | null>(null);

  function copyCode(id: string, code: string) {
    void navigator.clipboard.writeText(code)
      .then(() => { setCopied(id); track("referral_code_copy", { app: id }); })
      .catch(() => { setCopied(null); });
  }

  return (
    <section aria-label="앱별 친구 초대 안내">
      <p className="mb-4 text-xs leading-5 text-slate-400">공개 안내 확인 기준: 2026년 12월 6일. 확인 안 됨은 행사 종료를 뜻하지 않아요.</p>
      <nav aria-label="앱별 친구 초대 안내 바로가기" className="mb-4 flex flex-wrap gap-2">
        {items.map((item) => (
          <a key={item.id} href={`#ref-${item.id}`} className="inline-flex min-h-9 items-center rounded-full border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200 hover:border-blue-400 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-400">{item.name}</a>
        ))}
      </nav>
      <div className="divide-y divide-slate-800 border-y border-slate-800">
        {items.map((item) => {
          const programVerified = item.status === "program-verified";
          return (
            <article id={`ref-${item.id}`} key={item.id} className="scroll-mt-24 space-y-3 py-5 first:pt-2">
              <div className="space-y-1">
                <h2 className="text-[17px] font-bold text-white">{item.heading}</h2>
                <p className="text-[13px] font-semibold text-blue-200">{programVerified ? "공식 초대 안내 확인 · 코드 적용 확인 전" : "현재 혜택·코드 적용 확인 안 됨"}</p>
              </div>
              <p className="text-[13px] leading-6 text-slate-300">{item.note}</p>
              {item.officialUrl ? (
                <a href={item.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-blue-200 underline underline-offset-4">
                  {item.name} 공식 안내 <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}
              {programVerified ? (
                <>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2">
                    <div className="min-w-0"><p className="text-[11px] text-slate-400">추천인 코드</p><p className="break-all text-[16px] font-bold tracking-wide text-white">{item.code}</p></div>
                    <button type="button" onClick={() => copyCode(item.id, item.code)} aria-label={item.name + " 코드 복사"} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3 text-[13px] font-semibold text-white hover:bg-[#27496f]">{copied === item.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied === item.id ? "복사됨" : "복사"}</button>
                  </div>
                  <p className="text-[11px] leading-5 text-slate-400">이 링크로 참여하면 추천인에게 보상이 제공될 수 있어요.</p>
                  <a href={item.url} target="_blank" rel="noopener noreferrer sponsored" onClick={() => track("referral_link_click", { app: item.id })} className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#27496f]">
                    {item.name} 추천 링크에서 조건 확인 <ExternalLink className="h-4 w-4" />
                  </a>
                </>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
