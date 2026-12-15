import React from 'react';
import { Bell, Settings, ChevronDown } from 'lucide-react';
import { sounds } from '../utils/audio';
import { CategoryId } from '../types/puzzle';
import { getCategoryMeta } from '../data/categoryRegistry';

interface WorkbookHeaderProps {
  currentLevel: number;
  clearCountInLevel: number;
  selectedCategory?: CategoryId;
  elapsedSeconds?: number;
  isTimerRunning?: boolean;
  isCompactChallenge?: boolean;
  hasUnreadDaily?: boolean;
  onOpenTest?: () => void;
  onOpenCategoryModal?: () => void;
  onOpenInstallModal?: () => void;
  onOpenDailyChallenge?: () => void;
  onOpenSettings?: () => void;
  onGoHome?: () => void;
}

export const WorkbookHeader: React.FC<WorkbookHeaderProps> = ({
  currentLevel,
  clearCountInLevel,
  selectedCategory = 'POLITICS',
  isCompactChallenge = false,
  hasUnreadDaily = false,
  onOpenCategoryModal,
  onOpenInstallModal,
  onOpenDailyChallenge,
  onOpenSettings,
  onGoHome,
}) => {
  const catMeta = getCategoryMeta(selectedCategory);

  const tierInfo =
    currentLevel <= 3
      ? { label: '초급', words: 10, pill: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
      : currentLevel <= 7
      ? { label: '중급', words: 15, pill: 'bg-sky-50 text-sky-700 border-sky-200' }
      : { label: '고급', words: 20, pill: 'bg-violet-50 text-violet-700 border-violet-200' };

  // Compact single-line header during puzzle gameplay so clue + board + keyboard always fit on screen
  if (isCompactChallenge) {
    return (
      <header className="w-full max-w-5xl mx-auto px-2 sm:px-4 py-1.5 bg-white/95 border-b border-slate-200/80 select-none touch-manipulation flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              if (onGoHome) onGoHome();
            }}
            className="shrink-0 rounded-lg overflow-hidden shadow-2xs border border-sky-200 active:scale-95 transition cursor-pointer"
            title="홈으로 이동"
          >
            <img src="/icon-192.png?v=3" alt="지식 탐구 낱말퍼즐" className="w-7 h-7 block" />
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              if (onOpenCategoryModal) onOpenCategoryModal();
            }}
            className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition cursor-pointer min-w-0"
            title="지식 분야 변경"
          >
            <img src={catMeta.iconImage} alt={catMeta.name} className="w-4 h-4 object-contain shrink-0" />
            <span className="text-xs sm:text-sm font-black text-slate-800 truncate">
              {catMeta.name} Lv.{currentLevel}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>

          <span className={`hidden xs:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black border shrink-0 ${tierInfo.pill}`}>
            {tierInfo.label} · {tierInfo.words}단어
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center gap-1 text-[11px] font-black text-slate-600 bg-slate-50 px-2 py-0.5 rounded-lg border border-slate-200">
            <span>관문</span>
            <span className="text-[#0288d1] font-mono">{clearCountInLevel}/3</span>
          </div>

          {onOpenSettings && (
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                onOpenSettings();
              }}
              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition cursor-pointer"
              title="설정"
            >
              <Settings className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>
    );
  }

  // Standard Screenshot-1 Home/Tab Header
  return (
    <header className="w-full max-w-xl mx-auto px-3.5 sm:px-4 pt-3 pb-1.5 select-none touch-manipulation">
      <div className="flex items-center justify-between gap-2">
        {/* Left: Brand App Icon + Stacked Title (matches Screenshot 1 mockup) */}
        <button
          type="button"
          onClick={() => {
            sounds.playKey();
            if (onGoHome) onGoHome();
          }}
          className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer group"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shadow-xs border border-sky-200/80 shrink-0 group-hover:scale-105 transition">
            <img
              src="/icon-192.png?v=3"
              alt="지식 탐구 가로세로 낱말퍼즐"
              className="w-full h-full object-cover block"
            />
          </div>
          <div className="min-w-0">
            <span className="block text-[10.5px] sm:text-[11px] font-bold text-slate-500 leading-none mb-0.5">
              지식 탐구
            </span>
            <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-tight truncate">
              가로세로 낱말퍼즐
            </h1>
          </div>
        </button>

        {/* Right: Install Pill + Daily Bell + Settings Gear (matches Screenshot 1 mockup) */}
        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenInstallModal && (
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                onOpenInstallModal();
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-gradient-to-r from-[#0288d1] to-[#1d6ae5] hover:opacity-95 text-white rounded-full shadow-2xs text-[11px] font-black transition cursor-pointer active:scale-95 whitespace-nowrap"
              title="홈 화면에 앱 설치"
            >
              <img src="/favicon-32x32.png?v=3" alt="" className="w-3.5 h-3.5 rounded-[3px]" />
              <span>앱 설치</span>
            </button>
          )}

          {onOpenDailyChallenge && (
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                onOpenDailyChallenge();
              }}
              className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              title="오늘의 낱말퍼즐"
              aria-label="오늘의 낱말퍼즐 열기"
            >
              <Bell className="w-5 h-5 stroke-[2]" />
              {hasUnreadDaily && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </button>
          )}

          {onOpenSettings && (
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                onOpenSettings();
              }}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              title="설정"
              aria-label="환경 설정 열기"
            >
              <Settings className="w-5 h-5 stroke-[2]" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
