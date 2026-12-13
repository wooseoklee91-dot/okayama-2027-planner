import { useEffect, useState } from 'react';
import { Copy, Phone, Calculator, RotateCcw } from 'lucide-react';
import { BOOKINGS } from '../data/tripData';

const BUDGET_STORAGE_KEY = 'okayama_2027_budget_v1';

const DEFAULT_BUDGET = {
  ratePer100: 930,
  prepaidKrw: 2866337,
  ryokanJpy: 69650,
  includeFamilyBath: true,
  familyBathJpy: 2750,
  rentalGasJpy: 17500,
  marineLinerJpy: 14940,
  foodJpy: 45000,
  localTransitEtcJpy: 15000,
};

function fmt(num) {
  return Math.round(Number(num) || 0).toLocaleString('ko-KR');
}

export function BookingBudgetTab({ onCopy }) {
  const [budget, setBudget] = useState(() => {
    try {
      const saved = localStorage.getItem(BUDGET_STORAGE_KEY);
      if (saved) return { ...DEFAULT_BUDGET, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return DEFAULT_BUDGET;
  });

  useEffect(() => {
    try {
      localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budget));
    } catch {
      // ignore storage errors
    }
  }, [budget]);

  const updateNum = (key, raw) => {
    const val = Math.max(0, Number(raw.replace(/[^0-9]/g, '')) || 0);
    setBudget((prev) => ({ ...prev, [key]: val }));
  };

  const totalLocalJpy =
    budget.ryokanJpy +
    (budget.includeFamilyBath ? budget.familyBathJpy : 0) +
    budget.rentalGasJpy +
    budget.marineLinerJpy +
    budget.foodJpy +
    budget.localTransitEtcJpy;

  const totalLocalKrw = Math.round((totalLocalJpy / 100) * budget.ratePer100);
  const grandTotalKrw = budget.prepaidKrw + totalLocalKrw;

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

      {/* Real-time JPY/KRW Budget Calculator */}
      <section className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200/70 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-blue-600" />
            <h2 className="text-[17px] font-extrabold text-slate-900">실시간 엔화·원화 예산 계산기</h2>
          </div>
          <button
            type="button"
            onClick={() => setBudget(DEFAULT_BUDGET)}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[12.5px] font-semibold text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            초기화
          </button>
        </div>

        {/* Summary Banner */}
        <div className="rounded-2xl bg-slate-900 p-4 text-white space-y-2">
          <div className="flex items-center justify-between text-[13.5px] text-slate-300">
            <span>지불 완료 (항공 + 호텔 5박)</span>
            <span className="font-semibold text-white">{fmt(budget.prepaidKrw)}원</span>
          </div>
          <div className="flex items-center justify-between text-[13.5px] text-slate-300">
            <span>현지 예상 지출 ({fmt(totalLocalJpy)}엔)</span>
            <span className="font-semibold text-amber-300">{fmt(totalLocalKrw)}원</span>
          </div>
          <div className="pt-2 border-t border-slate-700 flex items-baseline justify-between">
            <span className="text-[14.5px] font-bold text-slate-200">7인 총 여행 경비</span>
            <span className="text-[22px] font-extrabold text-white tracking-tight">
              {fmt(grandTotalKrw)}원
            </span>
          </div>
          <div className="text-right text-[12px] text-slate-400">
            1인당 평균 약 {fmt(grandTotalKrw / 7)}원 (적용 환율 {fmt(budget.ratePer100)}원 / 100엔)
          </div>
        </div>

        {/* Exchange Rate */}
        <div className="rounded-xl bg-blue-50/70 p-3.5 border border-blue-100 flex items-center justify-between gap-3">
          <div>
            <div className="text-[14px] font-bold text-slate-900">적용 환율 (100엔당 원화)</div>
            <div className="text-[12px] text-slate-500">실시간으로 전체 원화 환산 반영</div>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              inputMode="numeric"
              value={budget.ratePer100}
              onChange={(e) => updateNum('ratePer100', e.target.value)}
              className="w-20 rounded-lg bg-white border border-blue-200 px-2.5 py-2 text-right text-[15px] font-bold text-slate-900"
            />
            <span className="text-[13.5px] font-bold text-slate-700">원</span>
          </div>
        </div>

        {/* Editable JPY Items */}
        <div className="space-y-3">
          <BudgetRow
            label="치쿠테이 료칸 1박 2식 (현지 결제)"
            sub="입탕세 소액 별도"
            value={budget.ryokanJpy}
            rate={budget.ratePer100}
            onChange={(v) => updateNum('ryokanJpy', v)}
          />

          {/* Family Bath Toggle */}
          <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 border border-slate-200/70">
            <label className="flex items-center gap-2.5 cursor-pointer min-w-0">
              <input
                type="checkbox"
                checked={budget.includeFamilyBath}
                onChange={(e) =>
                  setBudget((prev) => ({ ...prev, includeFamilyBath: e.target.checked }))
                }
                className="w-5 h-5 rounded accent-blue-600 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[14.5px] font-bold text-slate-900">치쿠테이 전세 가족탕 (45분)</div>
                <div className="text-[12.5px] text-slate-500">
                  {fmt(budget.familyBathJpy)}엔 (약 {fmt((budget.familyBathJpy / 100) * budget.ratePer100)}원)
                </div>
              </div>
            </label>
            <span
              className={`shrink-0 rounded-lg px-2.5 py-1 text-[12px] font-bold ${
                budget.includeFamilyBath ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-500'
              }`}
            >
              {budget.includeFamilyBath ? '포함' : '제외'}
            </span>
          </div>

          <BudgetRow
            label="2/13(토) 1일 렌트카 · 고속도로 · 주유비"
            sub="닛폰 7인승 12,174엔 + ETC 카드 330엔·주말할인 2,320엔(일반 대비 650엔 절약) + 주유 약 2,000엔"
            value={budget.rentalGasJpy}
            rate={budget.ratePer100}
            onChange={(v) => updateNum('rentalGasJpy', v)}
          />

          <BudgetRow
            label="다카마쓰 마린라이너 7인 왕복"
            sub="어른 3 + 초등 3 반값 + 만 5세 무료"
            value={budget.marineLinerJpy}
            rate={budget.ratePer100}
            onChange={(v) => updateNum('marineLinerJpy', v)}
          />

          <BudgetRow
            label="식비 · 장보기 · 간식 (6박 7일)"
            sub="점심 외식 + 데파치카/이온/드럭스토어"
            value={budget.foodJpy}
            rate={budget.ratePer100}
            onChange={(v) => updateNum('foodJpy', v)}
          />

          <BudgetRow
            label="기타 교통비 · 입장료 · 잡비"
            sub="공항 리무진·구라시키·노면전차·입장료"
            value={budget.localTransitEtcJpy}
            rate={budget.ratePer100}
            onChange={(v) => updateNum('localTransitEtcJpy', v)}
          />
        </div>
      </section>
    </div>
  );
}

function BudgetRow({ label, sub, value, rate, onChange }) {
  const krw = Math.round((value / 100) * rate);
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 border border-slate-200/70">
      <div className="min-w-0">
        <div className="text-[14.5px] font-bold text-slate-900 leading-snug">{label}</div>
        <div className="text-[12px] text-slate-500 mt-0.5">
          {sub} · 약 {fmt(krw)}원
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <input
          type="text"
          inputMode="numeric"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-24 rounded-lg bg-white border border-slate-200 px-2.5 py-2 text-right text-[14.5px] font-bold text-slate-900"
        />
        <span className="text-[13px] font-bold text-slate-600">엔</span>
      </div>
    </div>
  );
}
