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
      ? { label: '초급', words: 10, pill: 'bg-emerald-50 text-emerald-700 border-emerald-300' }
      : currentLevel <= 7
      ? { label: '중급', words: 15, pill: 'bg-sky-50 text-sky-700 border-sky-300' }
      : { label: '고급', words: 20, pill: 'bg-violet-50 text-violet-700 border-violet-300' };

  // Ultra-slim fixed-height header during puzzle gameplay (34px)
  if (isCompactChallenge) {
    return (
      <header className="w-full max-w-5xl mx-auto h-[34px] px-1 sm:px-2 bg-white border-b border-slate-200 select-none touch-manipulation flex items-center justify-between gap-1 overflow-hidden shrink-0">
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              if (onGoHome) onGoHome();
            }}
            className="w-6 h-6 shrink-0 rounded-[3px] overflow-hidden border border-sky-200 active:scale-95 transition cursor-pointer"
            title="홈으로 이동"
          >
            <img src="/icon-192.png?v=3" alt="지식 탐구 낱말퍼즐" className="w-full h-full block object-cover" />
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              if (onOpenCategoryModal) onOpenCategoryModal();
            }}
            className="h-6 flex items-center gap-1 px-1.5 rounded-[3px] bg-slate-50 hover:bg-slate-100 border border-slate-300 transition cursor-pointer min-w-0 shrink-0"
            title="지식 분야 변경"
          >
            <img src={catMeta.iconImage} alt={catMeta.name} className="w-4 h-4 object-contain shrink-0" />
            <span className="text-xs font-black text-slate-800 whitespace-nowrap leading-none">
              {catMeta.name} Lv.{currentLevel}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
          </button>

          <span className={`hidden xs:inline-flex items-center h-6 px-1.5 rounded-[3px] text-[10px] font-black border whitespace-nowrap shrink-0 leading-none ${tierInfo.pill}`}>
            {tierInfo.label}·{tierInfo.words}단어
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <div className="h-6 flex items-center gap-1 text-[11px] font-black text-slate-600 bg-slate-50 px-1.5 rounded-[3px] border border-slate-300 whitespace-nowrap leading-none">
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
              className="w-6 h-6 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-[3px] border border-transparent hover:border-slate-200 transition cursor-pointer shrink-0"
              title="설정"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>
    );
  }

  // Compact fixed-height Home/Tab Header (44px, 3% corners)
  return (
    <header className="w-full max-w-xl mx-auto h-11 px-1.5 sm:px-2 select-none touch-manipulation flex items-center justify-between gap-1 overflow-hidden">
      <button
        type="button"
        onClick={() => {
          sounds.playKey();
          if (onGoHome) onGoHome();
        }}
        className="flex items-center gap-1.5 text-left min-w-0 cursor-pointer group"
      >
        <div className="w-7 h-7 rounded-[3px] overflow-hidden border border-sky-200 shrink-0">
          <img
            src="/icon-192.png?v=3"
            alt="지식 탐구 가로세로 낱말퍼즐"
            className="w-full h-full object-cover block"
          />
        </div>
        <div className="min-w-0">
          <span className="block text-[9.5px] font-bold text-slate-500 leading-none mb-0.5 whitespace-nowrap">
            지식 탐구
          </span>
          <h1 className="text-[14.5px] font-black text-slate-900 tracking-tight leading-none truncate whitespace-nowrap">
            가로세로 낱말퍼즐
          </h1>
        </div>
      </button>

      <div className="flex items-center gap-1 shrink-0">
        {onOpenInstallModal && (
          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              onOpenInstallModal();
            }}
            className="h-7 inline-flex items-center gap-1 px-2 bg-gradient-to-r from-[#0288d1] to-[#1d6ae5] hover:opacity-95 text-white rounded-[3px] text-[11px] font-black transition cursor-pointer active:scale-95 whitespace-nowrap leading-none shrink-0"
            title="홈 화면에 앱 설치"
          >
            <img src="/favicon-32x32.png?v=3" alt="" className="w-3 h-3 rounded-[2px] shrink-0" />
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
            className="relative w-7 h-7 flex items-center justify-center text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-[3px] transition cursor-pointer shrink-0"
            title="오늘의 낱말퍼즐"
            aria-label="오늘의 낱말퍼즐 열기"
          >
            <Bell className="w-4 h-4 stroke-[2]" />
            {hasUnreadDaily && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-[2px] bg-rose-500" />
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
            className="w-7 h-7 flex items-center justify-center text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-[3px] transition cursor-pointer shrink-0"
            title="설정"
            aria-label="환경 설정 열기"
          >
            <Settings className="w-4 h-4 stroke-[2]" />
          </button>
        )}
      </div>
    </header>
  );
};
