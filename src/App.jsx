import { useCallback, useRef, useState } from 'react';
import { CalendarDays, MapPinned, BookOpen, Ticket, Languages, Check } from 'lucide-react';
import { TRIP_META, findPlaceByJpName } from './data/tripData';
import { APP_VERSION } from './data/releaseNotes';
import { DayTab } from './components/DayTab';
import { PlacesTab } from './components/PlacesTab';
import { StoryGuideTab } from './components/StoryGuideTab';
import { BookingChecklistTab } from './components/BookingChecklistTab';
import { JapaneseTab } from './components/JapaneseTab';
import { ChangelogModal } from './components/ChangelogModal';

const TABS = [
  { id: 'days', label: '일자별', icon: CalendarDays },
  { id: 'places', label: '장소·맛집', icon: MapPinned },
  { id: 'story', label: '이야기', icon: BookOpen },
  { id: 'booking', label: '예약·체크', icon: Ticket },
  { id: 'japanese', label: '일본어30', icon: Languages },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('days');
  const [selectedDay, setSelectedDay] = useState(1);
  const [placeFocus, setPlaceFocus] = useState(null);
  const [storyFocusDay, setStoryFocusDay] = useState(null);
  const [toast, setToast] = useState('');
  const [changelogOpen, setChangelogOpen] = useState(false);
  const toastTimer = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2200);
  }, []);

  const handleCopy = useCallback(
    async (text) => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        showToast(`복사됨: ${text}`);
      } catch {
        showToast(`복사 실패 — 직접 선택해 주세요: ${text}`);
      }
    },
    [showToast]
  );

  const handleOpenPlace = useCallback(
    (jpName, fromDay) => {
      const match = findPlaceByJpName(jpName);
      if (match) {
        setPlaceFocus({ placeId: match.id, category: null, fromDay, token: Date.now() });
        setActiveTab('places');
      } else {
        setPlaceFocus({ placeId: null, category: '전체', searchText: jpName, fromDay, token: Date.now() });
        setActiveTab('places');
      }
    },
    []
  );

  const handleOpenCategory = useCallback((categoryName, fromDay) => {
    setPlaceFocus({ placeId: null, category: categoryName, fromDay, token: Date.now() });
    setActiveTab('places');
  }, []);

  const handleReturnToDay = useCallback(() => {
    if (placeFocus?.fromDay) {
      setSelectedDay(placeFocus.fromDay);
    }
    setPlaceFocus(null);
    setActiveTab('days');
  }, [placeFocus]);

  const handleOpenStory = useCallback((dayNum) => {
    setStoryFocusDay(dayNum);
    setActiveTab('story');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleReturnFromStory = useCallback(() => {
    if (storyFocusDay) {
      setSelectedDay(storyFocusDay);
    }
    setStoryFocusDay(null);
    setActiveTab('days');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [storyFocusDay]);

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900 overflow-x-hidden pb-24">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80 shadow-xs">
        <div className="mx-auto max-w-xl px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h1 className="text-[18px] font-extrabold text-slate-900 tracking-tight leading-tight truncate">
                🍑 {TRIP_META.title}
              </h1>
              <p className="text-[13px] font-semibold text-blue-700 mt-0.5">{TRIP_META.period}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href="https://fourons-hub.pages.dev"
                className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-[12px] font-bold text-indigo-700 hover:bg-indigo-100 transition"
                title="Fourons 허브로 이동"
              >
                🏡 허브
              </a>
              <button
                type="button"
                onClick={() => setChangelogOpen(true)}
                className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[12px] font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
                title="업데이트 로그 보기"
              >
                {APP_VERSION}
              </button>
            </div>
          </div>

          <p className="text-[12.5px] text-slate-600 mt-1 break-words">{TRIP_META.party}</p>

          {/* Core Principles Badges */}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {TRIP_META.principles.map((p, idx) => (
              <span
                key={idx}
                className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-1 text-[12px] font-bold text-blue-800 leading-snug"
              >
                {idx === 0 ? '🎫 ' : '🚐 '}
                {p}
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-xl px-4 pt-4">
        {activeTab === 'days' && (
          <DayTab
            selectedDay={selectedDay}
            setSelectedDay={setSelectedDay}
            onCopy={handleCopy}
            onOpenPlace={handleOpenPlace}
            onOpenCategory={handleOpenCategory}
            onOpenStory={handleOpenStory}
          />
        )}
        {activeTab === 'places' && (
          <PlacesTab
            onCopy={handleCopy}
            placeFocus={placeFocus}
            onReturnToDay={handleReturnToDay}
          />
        )}
        {activeTab === 'story' && (
          <StoryGuideTab
            focusDay={storyFocusDay}
            onReturnToDay={handleReturnFromStory}
          />
        )}
        {activeTab === 'booking' && <BookingChecklistTab onCopy={handleCopy} />}
        {activeTab === 'japanese' && <JapaneseTab onCopy={handleCopy} />}
      </main>

      {/* Bottom Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md pointer-events-none">
          <div className="flex items-center justify-center gap-2 rounded-2xl bg-slate-900/95 px-4 py-3 text-[14px] font-semibold text-white shadow-xl">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate">{toast}</span>
          </div>
        </div>
      )}

      {/* Fixed Bottom 5-Tab Navigation */}
      <nav
        aria-label="주요 메뉴"
        className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 safe-pb"
      >
        <div className="mx-auto max-w-xl grid grid-cols-5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setPlaceFocus(null);
                  setStoryFocusDay(null);
                  setActiveTab(tab.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex flex-col items-center justify-center py-2.5 gap-1 transition cursor-pointer ${
                  active ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                <span className={`text-[11px] whitespace-nowrap ${active ? 'font-extrabold' : 'font-semibold'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Changelog Modal */}
      <ChangelogModal open={changelogOpen} onClose={() => setChangelogOpen(false)} />
    </div>
  );
}
