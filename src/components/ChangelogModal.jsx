import { X, History } from 'lucide-react';
import { APP_VERSION, RELEASE_NOTES } from '../data/releaseNotes';

export function ChangelogModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[82vh] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-blue-600" />
            <h2 className="text-[17px] font-bold text-slate-900">업데이트 로그 ({APP_VERSION})</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {RELEASE_NOTES.map((note) => (
            <div key={note.version} className="rounded-xl bg-slate-50 p-4 border border-slate-100">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center rounded-full bg-blue-600 px-2.5 py-0.5 text-[12px] font-bold text-white">
                  {note.version}
                </span>
                <span className="text-[12.5px] font-medium text-slate-500">{note.date}</span>
              </div>
              <p className="text-[15px] font-bold text-slate-900 mb-2">{note.title}</p>
              <ul className="space-y-1.5 text-[13.5px] text-slate-700 leading-relaxed list-disc pl-4">
                {note.changes.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
