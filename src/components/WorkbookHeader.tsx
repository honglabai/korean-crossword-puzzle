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

  return (
    <header className="sticky top-0 z-40 w-full h-[52px] bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs select-none touch-manipulation">
      <div className="w-full max-w-xl mx-auto h-full px-1.5 py-1 flex items-center justify-between gap-1.5 overflow-hidden">
        {/* Left: Full-height 44x44 App Icon + Brand Title or Category Switcher (identical 52px bar height on all tabs) */}
        <div className="flex items-center gap-1.5 h-full min-w-0">
          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              if (onGoHome) onGoHome();
            }}
            className="w-11 h-11 rounded-[3px] overflow-hidden border border-sky-200 shrink-0 active:scale-95 transition cursor-pointer"
            title="홈으로 이동"
          >
            <img
              src="/icon-192.png?v=3"
              alt="지식 탐구 가로세로 낱말퍼즐"
              className="w-full h-full object-cover block"
            />
          </button>

          {isCompactChallenge ? (
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                if (onOpenCategoryModal) onOpenCategoryModal();
              }}
              className="h-11 flex items-center gap-1.5 px-2.5 rounded-[3px] bg-slate-50 hover:bg-slate-100 border border-slate-300 transition cursor-pointer min-w-0 shrink-0"
              title="지식 분야 변경"
            >
              <img src={catMeta.iconImage} alt={catMeta.name} className="w-7 h-7 object-contain shrink-0" />
              <div className="text-left min-w-0">
                <div className="text-[13.5px] font-black text-slate-900 leading-none whitespace-nowrap">
                  {catMeta.name} Lv.{currentLevel}
                </div>
                <div className="text-[10.5px] font-bold text-[#0288d1] leading-none mt-1 whitespace-nowrap">
                  관문 {clearCountInLevel}/3
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                if (onGoHome) onGoHome();
              }}
              className="h-11 flex flex-col justify-center text-left min-w-0 cursor-pointer"
            >
              <span className="block text-[11px] font-bold text-slate-500 leading-none mb-1 whitespace-nowrap">
                지식 탐구
              </span>
              <h1 className="text-[16px] font-black text-slate-900 tracking-tight leading-none truncate whitespace-nowrap">
                가로세로 낱말퍼즐
              </h1>
            </button>
          )}
        </div>

        {/* Right: Maximized 44px-tall buttons matching top bar height */}
        <div className="flex items-center gap-1 h-full shrink-0">
          {onOpenInstallModal && (
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                onOpenInstallModal();
              }}
              className="h-11 inline-flex items-center gap-1.5 px-2.5 bg-gradient-to-r from-[#0288d1] to-[#1d6ae5] hover:opacity-95 text-white rounded-[3px] text-xs font-black transition cursor-pointer active:scale-95 whitespace-nowrap leading-none shrink-0"
              title="홈 화면에 앱 설치"
            >
              <img src="/favicon-32x32.png?v=3" alt="" className="w-4 h-4 rounded-[2px] shrink-0" />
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
              className="relative w-11 h-11 flex items-center justify-center text-slate-700 hover:text-slate-900 bg-slate-50 border border-slate-300 hover:bg-slate-100 rounded-[3px] transition cursor-pointer shrink-0"
              title="오늘의 낱말퍼즐"
              aria-label="오늘의 낱말퍼즐 열기"
            >
              <Bell className="w-5 h-5 stroke-[2.2]" />
              {hasUnreadDaily && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-[2px] bg-rose-500" />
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
              className="w-11 h-11 flex items-center justify-center text-slate-700 hover:text-slate-900 bg-slate-50 border border-slate-300 hover:bg-slate-100 rounded-[3px] transition cursor-pointer shrink-0"
              title="설정"
              aria-label="환경 설정 열기"
            >
              <Settings className="w-5 h-5 stroke-[2.2]" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
