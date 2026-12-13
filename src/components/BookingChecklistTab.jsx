import { useState } from 'react';
import { CheckSquare, Ticket } from 'lucide-react';
import { BookingBudgetTab } from './BookingBudgetTab';
import { ChecklistTab } from './ChecklistTab';

export function BookingChecklistTab({ onCopy }) {
  const [subTab, setSubTab] = useState('booking');

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1.5 shadow-xs border border-slate-200/80">
        <button
          type="button"
          onClick={() => setSubTab('booking')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13.5px] font-extrabold transition cursor-pointer ${
            subTab === 'booking'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Ticket className="w-4 h-4" />
          <span>확정 예약·금액</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('checklist')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13.5px] font-extrabold transition cursor-pointer ${
            subTab === 'checklist'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <CheckSquare className="w-4 h-4" />
          <span>체크리스트</span>
        </button>
      </div>

      {subTab === 'booking' ? <BookingBudgetTab onCopy={onCopy} /> : <ChecklistTab />}
    </div>
  );
}
