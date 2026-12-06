import { useMemo, useState } from 'react';
import { Search, Utensils, X } from 'lucide-react';
import { PLACES } from '../data/tripData';
import { PlaceActions } from './PlaceActions';

const CATEGORIES = ['전체', '맛집·카페', '관광·체험', '쇼핑·장보기', '숙소·교통'];

const CAT_BADGE = {
  '맛집·카페': 'bg-orange-50 text-orange-700',
  '관광·체험': 'bg-blue-50 text-blue-700',
  '쇼핑·장보기': 'bg-emerald-50 text-emerald-700',
  '숙소·교통': 'bg-slate-100 text-slate-700',
};

export function PlacesTab({ onCopy }) {
  const [category, setCategory] = useState('전체');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLACES.filter((p) => {
      const catOk = category === '전체' || p.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.jpName.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.dayTag.toLowerCase().includes(q) ||
        (p.recommendedMenus && p.recommendedMenus.some((m) => m.toLowerCase().includes(q)))
      );
    });
  }, [category, query]);

  return (
    <div className="space-y-4">
      {/* Golden Ratio Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-4 border border-amber-200/80 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Utensils className="w-4 h-4 text-amber-700 shrink-0" />
          <h2 className="text-[15.5px] font-extrabold text-amber-950">현지인 식사·장보기 황금비율</h2>
        </div>
        <ul className="space-y-1.5 text-[14px] text-amber-950/90 leading-[1.55]">
          <li>
            <strong>🌅 아침:</strong> 마츠야·요시노야(05–11시, 300–600엔대) 어른 1–2명 테이크아웃 → 호텔 방 식사
          </li>
          <li>
            <strong>☀️ 점심:</strong> 회전 빠른 현지 맛집 외식 (우동·스시마루 오픈런·노무라·아즈마즈시)
          </li>
          <li>
            <strong>🌙 저녁:</strong> 타카시마야 데파치카(<strong>19:00 폐점 → 17:15–18:00 할인 공략!</strong>)·이온 스타일(<strong>23:00 폐점 → 18:30–19:30 재고 우선</strong>)·포장 스시(쿄타루/치요다)·대형 드럭스토어 활용
          </li>
        </ul>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="장소명, 일본어, 추천 메뉴, Day 검색..."
          className="w-full rounded-xl bg-white border border-slate-200 pl-10 pr-10 py-3 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="검색어 지우기"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((cat) => {
          const active = cat === category;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-[13.5px] font-bold transition cursor-pointer border ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <p className="text-[13px] font-semibold text-slate-500 px-1">
        총 {filtered.length}곳 표시 중
      </p>

      {/* Place Cards */}
      <div className="space-y-3">
        {filtered.map((place) => (
          <article
            key={place.id}
            className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200/70"
          >
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span
                className={`inline-flex items-center rounded-lg px-2 py-0.5 text-[12px] font-bold ${
                  CAT_BADGE[place.category] || 'bg-slate-100 text-slate-700'
                }`}
              >
                {place.category}
              </span>
              <span className="inline-flex items-center rounded-lg bg-slate-100 px-2 py-0.5 text-[12px] font-semibold text-slate-600">
                {place.dayTag}
              </span>
            </div>

            <h3 className="text-[17px] font-bold text-slate-900 leading-snug break-words">
              {place.name}
            </h3>
            <p className="mt-0.5 text-[13px] font-medium text-slate-500 break-all">
              🇯🇵 {place.jpName}
            </p>
            <p className="mt-2 text-[14.5px] text-slate-700 leading-[1.6] break-words">
              {place.desc}
            </p>

            {place.recommendedMenus && place.recommendedMenus.length > 0 && (
              <div className="mt-2.5 rounded-xl bg-orange-50/80 border border-orange-200/70 px-3 py-2">
                <div className="text-[12.5px] font-extrabold text-orange-900 mb-1">
                  🍽️ 추천 메뉴 (야후재팬·구글)
                </div>
                <ul className="space-y-0.5 text-[13px] text-orange-950/90 leading-[1.5]">
                  {place.recommendedMenus.map((m, idx) => (
                    <li key={idx}>★ {m}</li>
                  ))}
                </ul>
              </div>
            )}

            <PlaceActions jpName={place.jpName} onCopy={onCopy} />
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="rounded-2xl bg-white p-8 text-center text-slate-500 border border-slate-200/70">
            검색 조건에 맞는 장소가 없습니다.
          </div>
        )}
      </div>
    </div>
  );
}
