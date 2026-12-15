import React, { useState } from 'react';
import { Bell, Settings, ChevronDown, Check } from 'lucide-react';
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
  onShareApp?: () => void;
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
  onShareApp,
  onOpenDailyChallenge,
  onOpenSettings,
  onGoHome,
}) => {
  const [copied, setCopied] = useState(false);
  const catMeta = getCategoryMeta(selectedCategory);

  const handleShare = async () => {
    sounds.playKey();
    const shareText = `🧩 [지식 탐구 낱말퍼즐]\n8대 지식 영역(정치·사회·문화·스포츠·한국사·세계사·음악·미술) 2,480개 어휘와 함께하는 대한민국 십자말풀이!\n지금 무료로 도전해보세요: https://crossword.honglabai.com`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: '지식 탐구 낱말퍼즐',
          text: shareText,
          url: 'https://crossword.honglabai.com',
        });
        if (onShareApp) onShareApp();
        return;
      } catch {}
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
    if (onShareApp) onShareApp();
  };

  return (
    <header className="sticky top-0 z-40 w-full h-[42px] bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs select-none touch-manipulation">
      <div className="w-full max-w-xl mx-auto h-full px-1 py-[3px] flex items-center justify-between gap-1 overflow-hidden">
        {/* Left: Full-height 36x36 App Icon + Brand Title or Category Switcher */}
        <div className="flex items-center gap-1 h-full min-w-0 flex-1">
          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              if (onGoHome) onGoHome();
            }}
            className="w-9 h-9 rounded-[3px] overflow-hidden border border-sky-200 shrink-0 active:scale-95 transition cursor-pointer"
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
              className="h-9 flex items-center gap-1 px-2 rounded-[3px] bg-slate-50 hover:bg-slate-100 border border-slate-300 transition cursor-pointer min-w-0 shrink-0"
              title="지식 분야 변경"
            >
              <img src={catMeta.iconImage} alt={catMeta.name} className="w-6 h-6 object-contain shrink-0" />
              <div className="text-left min-w-0">
                <div className="text-xs font-black text-slate-900 leading-none whitespace-nowrap">
                  {catMeta.name} Lv.{currentLevel}
                </div>
                <div className="text-[9.5px] font-bold text-[#0288d1] leading-none mt-0.5 whitespace-nowrap">
                  관문 {clearCountInLevel}/3
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                if (onGoHome) onGoHome();
              }}
              className="h-9 flex flex-col justify-center text-left min-w-0 cursor-pointer pl-0.5"
            >
              <span className="block text-[9.5px] font-bold text-slate-500 leading-none mb-0.5 whitespace-nowrap">
                지식 탐구
              </span>
              <h1 className="text-[14.5px] font-black text-slate-900 tracking-tight leading-none truncate whitespace-nowrap">
                가로세로 낱말퍼즐
              </h1>
            </button>
          )}
        </div>

        {/* Right: 3 Uniform 36x36 Square Icon Buttons (앱 공유 / 알림 / 설정) */}
        <div className="flex items-center gap-[3px] h-full shrink-0">
          {/* 1. 앱 공유 버튼 (Nano Banana 3 커스텀 아이콘, 종/설정과 동일 36x36 크기) */}
          <button
            type="button"
            onClick={handleShare}
            className={`relative w-9 h-9 flex items-center justify-center rounded-[3px] border transition cursor-pointer active:scale-95 shrink-0 p-1 ${
              copied
                ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                : 'bg-sky-50/70 hover:bg-sky-100 border-sky-200'
            }`}
            title={copied ? '앱 링크가 복사되었습니다!' : '앱 공유하기'}
            aria-label="앱 공유하기"
          >
            {copied ? (
              <Check className="w-4 h-4 stroke-[2.8] text-emerald-600" />
            ) : (
              <img
                src="/assets/icons/share-app.png"
                alt="앱 공유"
                className="w-full h-full object-contain block"
              />
            )}
          </button>

          {/* 2. 오늘의 퍼즐 (종 버튼, 36x36) */}
          {onOpenDailyChallenge && (
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                onOpenDailyChallenge();
              }}
              className="relative w-9 h-9 flex items-center justify-center text-slate-700 hover:text-slate-900 bg-slate-50 border border-slate-300 hover:bg-slate-100 rounded-[3px] transition cursor-pointer active:scale-95 shrink-0"
              title="오늘의 낱말퍼즐"
              aria-label="오늘의 낱말퍼즐 열기"
            >
              <Bell className="w-[18px] h-[18px] stroke-[2.2]" />
              {hasUnreadDaily && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-[2px] bg-rose-500" />
              )}
            </button>
          )}

          {/* 3. 설정 (톱니바퀴 버튼, 36x36) */}
          {onOpenSettings && (
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                onOpenSettings();
              }}
              className="w-9 h-9 flex items-center justify-center text-slate-700 hover:text-slate-900 bg-slate-50 border border-slate-300 hover:bg-slate-100 rounded-[3px] transition cursor-pointer active:scale-95 shrink-0"
              title="설정"
              aria-label="환경 설정 열기"
            >
              <Settings className="w-[18px] h-[18px] stroke-[2.2]" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
