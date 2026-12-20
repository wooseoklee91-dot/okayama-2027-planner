import { Copy, Phone, CreditCard } from 'lucide-react';
import { BOOKINGS } from '../data/tripData';

function fmt(num) {
  return Math.round(Number(num) || 0).toLocaleString('ko-KR');
}

export function BookingBudgetTab({ onCopy }) {
  const prepaidKrw = 1620700;
  const apaJpy = 145500;
  const ryokanJpy = 69650;
  const familyBathJpy = 2750;
  const rentalJpy = 12174;
  const etcCardJpy = 330;
  const confirmedLocalJpy = apaJpy + ryokanJpy + familyBathJpy + rentalJpy + etcCardJpy;

  return (
    <div className="space-y-5">
      {/* Confirmed Bookings Section */}
      <section className="space-y-3">
        <h2 className="text-[17px] font-extrabold text-slate-900 px-1">확정 예약 & 필수 연락처</h2>

        {BOOKINGS.map((bk) => (
          <div
            key={bk.id}
            className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200/70 space-y-3"
          >
            <div>
              <span
                className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-[12px] font-bold mb-1.5 ${bk.badgeColor}`}
              >
                {bk.badge}
              </span>
              <h3 className="text-[17px] font-bold text-slate-900 leading-snug">{bk.title}</h3>
              {bk.jpName && (
                <p className="text-[13px] font-medium text-slate-500 mt-0.5 break-all">🇯🇵 {bk.jpName}</p>
              )}
              <p className="text-[14px] text-slate-600 mt-1 leading-[1.5]">{bk.subtitle}</p>
            </div>

            {bk.codes.length > 0 && (
              <div className="space-y-2">
                {bk.codes.map((c) => (
                  <div
                    key={c.value}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5 border border-slate-200/70"
                  >
                    <div className="min-w-0">
                      <div className="text-[11.5px] font-semibold text-slate-500">{c.label}</div>
                      <div className="text-[15px] font-mono font-bold text-slate-900 break-all">
                        {c.value}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCopy(c.value)}
                      className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-white border border-slate-200 px-3 py-2 text-[13px] font-bold text-slate-800 hover:bg-slate-100 active:scale-[0.98] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      복사
                    </button>
                  </div>
                ))}
              </div>
            )}

            {bk.phone && (
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${bk.phone}`}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2.5 text-[14px] font-bold text-white hover:bg-rose-700 active:scale-[0.98] transition"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>{bk.phone} 전화</span>
                </a>
                <button
                  type="button"
                  onClick={() => onCopy(bk.phone)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2.5 text-[14px] font-bold text-slate-800 hover:bg-slate-200 active:scale-[0.98] transition cursor-pointer"
                >
                  <Copy className="w-4 h-4 shrink-0" />
                  <span>번호 복사</span>
                </button>
              </div>
            )}

            <ul className="space-y-1.5 text-[14px] text-slate-700 leading-[1.55]">
              {bk.details.map((d, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-blue-600 font-bold shrink-0">•</span>
                  <span className="break-words">{d}</span>
                </li>
              ))}
            </ul>

            {/* Staff-Facing Japanese Request Card for Hotel Front Desk */}
            {bk.frontDeskGuide && (
              <div className="rounded-xl bg-indigo-50/80 border-2 border-indigo-200 p-3.5 space-y-2.5">
                <div>
                  <div className="text-[14px] font-extrabold text-indigo-950">
                    {bk.frontDeskGuide.title}
                  </div>
                  <p className="text-[12.5px] text-indigo-800 mt-0.5 leading-[1.45]">
                    {bk.frontDeskGuide.subtitle}
                  </p>
                </div>

                <div
                  lang="ja"
                  className="rounded-xl bg-white border border-indigo-200/80 p-3.5 space-y-2 text-[13.5px] text-slate-900 leading-[1.6]"
                >
                  <div className="font-extrabold text-indigo-900 text-[14px]">
                    {bk.frontDeskGuide.jpHeader}
                  </div>
                  <p className="text-[13px] text-slate-700">{bk.frontDeskGuide.jpIntro}</p>
                  <div className="space-y-1.5 pt-1 border-t border-slate-100">
                    {bk.frontDeskGuide.fields.map((f, idx) => (
                      <div key={idx} className="text-[13px]">
                        <span className="font-bold text-slate-500">・{f.label}：</span>
                        <span className="font-extrabold text-slate-900 break-words">{f.value}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[13px] text-slate-700 pt-1 border-t border-slate-100">
                    {bk.frontDeskGuide.jpOutro}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onCopy(bk.frontDeskGuide.copyText)}
                  className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-[13.5px] font-bold text-white hover:bg-indigo-700 active:scale-[0.98] transition cursor-pointer"
                >
                  <Copy className="w-4 h-4 shrink-0" />
                  <span>일본어 프런트 요청문 전체 복사</span>
                </button>
              </div>
            )}
          </div>
        ))}

        {/* 2026.11 Japan New Tax-Free System Alert */}
        <div className="rounded-2xl bg-amber-50 p-4 border border-amber-200/80 shadow-xs space-y-1.5">
          <h3 className="text-[15px] font-extrabold text-amber-950">
            🧾 2026년 11월 시행 일본 신면세제도(리펀드) 주의보
          </h3>
          <p className="text-[13.5px] text-amber-950/90 leading-[1.55]">
            매장에서 세금 포함 정가 결제 → 면세 대행사 앱에 환급 카드 등록 → <strong>2/16 출국 시 위탁 수하물 부치기 전 공항 세관 키오스크(KIOSK) 여권 스캔 필수!</strong> 7인 대가족 소액 쇼핑은 면세 생략을 권장하며, 고액 면세 시 공항 이동을 앞당겨 주세요.
          </p>
        </div>
      </section>

      {/* Confirmed Payment Totals Only */}
      <section className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200/70 space-y-4">
        <div className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-blue-600" />
          <h2 className="text-[17px] font-extrabold text-slate-900">지금까지 확정된 결제 금액</h2>
        </div>

        {/* Summary Banner */}
        <div className="rounded-2xl bg-slate-900 p-4 text-white space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[13.5px] font-bold text-slate-300">사전 결제 완료 (원화)</span>
            <span className="text-[20px] font-extrabold text-white tracking-tight">
              {fmt(prepaidKrw)}원
            </span>
          </div>
          <div className="pt-2 border-t border-slate-700 flex items-baseline justify-between gap-2">
            <span className="text-[13.5px] font-bold text-slate-300">현지 결제 확정 (엔화)</span>
            <span className="text-[20px] font-extrabold text-amber-300 tracking-tight">
              {fmt(confirmedLocalJpy)}엔
            </span>
          </div>
        </div>

        {/* Confirmed Breakdown */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-3 rounded-xl bg-emerald-50/70 p-3 border border-emerald-200/70">
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-slate-900">대한항공 인천–오카야마 직항 7인</div>
              <div className="text-[12px] text-emerald-800 mt-0.5">NOL 결제 완료 (아베스트 12/20 무상 취소 서면 승인 · 여기어때 환불 신청 대기)</div>
            </div>
            <span className="shrink-0 text-[14.5px] font-extrabold text-emerald-900">{fmt(prepaidKrw)}원</span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 border border-slate-200/70">
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-slate-900">APA 신칸센구치 5박 3더블 (2/10–14 · 2/15)</div>
              <div className="text-[12px] text-slate-500 mt-0.5">4박 118,500 + 1박 27,000 · 현지 결제 · 추가요금 0원</div>
            </div>
            <span className="shrink-0 text-[14.5px] font-extrabold text-slate-900">{fmt(apaJpy)}엔</span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 border border-slate-200/70">
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-slate-900">유노고 온천 치쿠테이 1박 2식 (2/14)</div>
              <div className="text-[12px] text-slate-500 mt-0.5">현지 결제 · 입탕세 소액 별도</div>
            </div>
            <span className="shrink-0 text-[14.5px] font-extrabold text-slate-900">{fmt(ryokanJpy)}엔</span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 border border-slate-200/70">
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-slate-900">치쿠테이 전세 가족탕 45분 (20:00 확정)</div>
              <div className="text-[12px] text-slate-500 mt-0.5">현지 결제 확정</div>
            </div>
            <span className="shrink-0 text-[14.5px] font-extrabold text-slate-900">{fmt(familyBathJpy)}엔</span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 border border-slate-200/70">
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-slate-900">닛폰 렌트카 7인승 YL + ETC 카드 (2/13)</div>
              <div className="text-[12px] text-slate-500 mt-0.5">12,174 + ETC 330엔 확정 · 20:30 반납 무료 연장 완료</div>
            </div>
            <span className="shrink-0 text-[14.5px] font-extrabold text-slate-900">{fmt(rentalJpy + etcCardJpy)}엔</span>
          </div>
        </div>
      </section>
    </div>
  );
}
