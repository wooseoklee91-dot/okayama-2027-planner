import { useEffect, useState } from 'react';
import { Plus, Trash2, RotateCcw, CheckCircle2 } from 'lucide-react';
import { INITIAL_CHECKLIST } from '../data/tripData';

const CHECKLIST_KEY = 'okayama_2027_checklist_v2';
const LEGACY_CHECKLIST_KEY = 'okayama_2027_checklist_v1';

export function ChecklistTab() {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const ids = new Set(parsed.map((it) => it.id));
        const missing = INITIAL_CHECKLIST.filter((it) => !ids.has(it.id));
        if (missing.length === 0) return parsed;
        const order = INITIAL_CHECKLIST.map((it) => it.id);
        const merged = [...parsed.filter((it) => order.includes(it.id)), ...missing].sort(
          (a, b) => order.indexOf(a.id) - order.indexOf(b.id),
        );
        return [...merged, ...parsed.filter((it) => !order.includes(it.id))];
      }
      const legacy = localStorage.getItem(LEGACY_CHECKLIST_KEY);
      if (legacy) {
        const customItems = JSON.parse(legacy).filter((it) => String(it.id).startsWith('u-'));
        if (customItems.length > 0) return [...INITIAL_CHECKLIST, ...customItems];
      }
    } catch {
      // ignore
    }
    return INITIAL_CHECKLIST;
  });
  const [newText, setNewText] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const completed = items.filter((i) => i.done).length;
  const pct = items.length > 0 ? Math.round((completed / items.length) * 100) : 0;

  const toggleItem = (id) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  };

  const addItem = (e) => {
    e.preventDefault();
    const trimmed = newText.trim();
    if (!trimmed) return;
    setItems((prev) => [...prev, { id: `u-${Date.now()}`, text: trimmed, done: false }]);
    setNewText('');
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const resetAll = () => {
    setItems(INITIAL_CHECKLIST);
  };

  return (
    <div className="space-y-4">
      {/* Progress Card */}
      <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200/70">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <h2 className="text-[17px] font-extrabold text-slate-900">출발 전 & 현지 체크리스트</h2>
          </div>
          <span className="text-[15px] font-extrabold text-blue-600">
            {completed}/{items.length} ({pct}%)
          </span>
        </div>
        <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-2.5 flex items-center justify-between text-[12.5px] text-slate-500">
          <span>체크 상태는 기기에 자동 저장됩니다.</span>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            초기화
          </button>
        </div>
      </div>

      {/* Add Item Form */}
      <form onSubmit={addItem} className="flex gap-2">
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="새 준비물 또는 할 일 추가..."
          className="flex-1 min-w-0 rounded-xl bg-white border border-slate-200 px-3.5 py-3 text-[14.5px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-blue-600 px-4 py-3 text-[14.5px] font-bold text-white hover:bg-blue-700 active:scale-[0.98] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          추가
        </button>
      </form>

      {/* Checklist Items */}
      <div className="space-y-2.5">
        {items.map((item) => (
          <div
            key={item.id}
            className={`flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm border transition ${
              item.done ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200/70'
            }`}
          >
            <input
              type="checkbox"
              checked={item.done}
              onChange={() => toggleItem(item.id)}
              className="mt-1 w-5 h-5 rounded accent-blue-600 shrink-0 cursor-pointer"
            />
            <button
              type="button"
              onClick={() => toggleItem(item.id)}
              className={`flex-1 text-left text-[15px] leading-[1.55] break-words cursor-pointer ${
                item.done ? 'line-through text-slate-400' : 'font-medium text-slate-800'
              }`}
            >
              {item.text}
            </button>
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              aria-label="항목 삭제"
              className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
