import React, { useState } from 'react';
import { PlacedWord, Direction, CategoryId } from '../types/puzzle';
import { ColorTheme } from '../types/theme';
import {
  ArrowRight,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  BookOpen,
  X,
} from 'lucide-react';
import { sounds } from '../utils/audio';
import { getWordContext } from '../utils/wordContext';

interface ActiveClueCardProps {
  activeWord: PlacedWord | null;
  activeDirection: Direction;
  theme: ColorTheme;
  isIntersection: boolean;
  hintBalance: number;
  isLargeFont?: boolean;
  selectedCategory?: CategoryId;
  onRequestHint: () => void;
  onToggleDirection: () => void;
  onSelectDirection?: (dir: Direction) => void;
  onPrevWord: () => void;
  onNextWord: () => void;
  isCompleted: boolean;
  userGrid?: string[][];
}

export const ActiveClueCard: React.FC<ActiveClueCardProps> = ({
  activeWord,
  activeDirection,
  isIntersection,
  hintBalance,
  isLargeFont = false,
  selectedCategory = 'POLITICS',
  onRequestHint,
  onToggleDirection,
  onSelectDirection,
  onPrevWord,
  onNextWord,
  isCompleted,
}) => {
  const [showDetailedContext, setShowDetailedContext] = useState<boolean>(false);

  if (!activeWord) return null;

  const contextText = getWordContext(activeWord.term, activeWord.definition, selectedCategory);

  return (
    <div className="relative w-full h-[76px] sm:h-[80px] px-1.5 py-1 bg-white rounded-[3px] border border-slate-300 shadow-2xs flex flex-col justify-between shrink-0">
      {/* Row 1: Balanced 34px horizontal button bar (proportional widths, zero dead gaps) */}
      <div className="h-[34px] flex items-center justify-between gap-[3px] overflow-hidden shrink-0">
        {/* Left: Primary Direction Switcher + Length Tag */}
        <div className="flex items-center gap-[3px] min-w-0 h-full">
          {isIntersection ? (
            <div className="h-[34px] w-[124px] grid grid-cols-2 bg-slate-100 p-[2px] gap-[2px] rounded-[3px] border border-slate-300 shrink-0">
              <button
                type="button"
                onClick={() => {
                  sounds.playKey();
                  if (activeDirection !== 'across') {
                    if (onSelectDirection) onSelectDirection('across');
                    else onToggleDirection();
                  }
                }}
                className={`h-full w-full inline-flex items-center justify-center gap-0.5 rounded-[2px] text-[12.5px] font-black leading-none whitespace-nowrap transition cursor-pointer ${
                  activeDirection === 'across'
                    ? 'bg-[#1a73e8] text-white'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                <span>가로</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.playKey();
                  if (activeDirection !== 'down') {
                    if (onSelectDirection) onSelectDirection('down');
                    else onToggleDirection();
                  }
                }}
                className={`h-full w-full inline-flex items-center justify-center gap-0.5 rounded-[2px] text-[12.5px] font-black leading-none whitespace-nowrap transition cursor-pointer ${
                  activeDirection === 'down'
                    ? 'bg-[#7b1fa2] text-white'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                <ArrowDown className="w-3.5 h-3.5 shrink-0" />
                <span>세로</span>
              </button>
            </div>
          ) : (
            <span
              className={`h-[34px] min-w-[78px] inline-flex items-center justify-center gap-1 px-2.5 rounded-[3px] text-[13px] font-black text-white leading-none whitespace-nowrap shrink-0 ${
                activeDirection === 'across' ? 'bg-[#1a73e8]' : 'bg-[#7b1fa2]'
              }`}
            >
              <span>{activeWord.clueNumberText}</span>
              {activeDirection === 'across' ? (
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <ArrowDown className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{activeDirection === 'across' ? '가로' : '세로'}</span>
            </span>
          )}

          {isCompleted ? (
            <span className="h-[34px] inline-flex items-center justify-center text-[11.5px] font-black text-emerald-700 bg-emerald-50 px-2 rounded-[3px] border border-emerald-300 leading-none whitespace-nowrap shrink-0">
              ✓완성
            </span>
          ) : (
            <span className="h-[34px] inline-flex items-center justify-center text-[11.5px] font-bold text-slate-600 bg-slate-100 px-2 rounded-[3px] border border-slate-200 leading-none whitespace-nowrap shrink-0">
              {activeWord.length}글자
            </span>
          )}
        </div>

        {/* Right: Uniform Proportional Utility Controls */}
        <div className="flex items-center gap-[3px] h-full shrink-0">
          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              setShowDetailedContext((prev) => !prev);
            }}
            className="h-[34px] w-[46px] inline-flex items-center justify-center gap-0.5 text-[11.5px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-[3px] border border-indigo-200 transition cursor-pointer whitespace-nowrap leading-none shrink-0"
            title="상세 배경 지식 보기"
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>해설</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playHint();
              onRequestHint();
            }}
            className="h-[34px] w-[46px] inline-flex items-center justify-center gap-0.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-[3px] text-[11.5px] font-black transition cursor-pointer whitespace-nowrap leading-none shrink-0"
            title="초성 힌트 보기"
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-500 fill-amber-300 shrink-0" />
            <span>{hintBalance > 0 ? hintBalance : '+'}</span>
          </button>

          <div className="h-[34px] w-[62px] grid grid-cols-2 bg-slate-100 rounded-[3px] border border-slate-300 overflow-hidden shrink-0">
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                onPrevWord();
              }}
              className="w-full h-full flex items-center justify-center text-slate-700 hover:text-slate-900 hover:bg-white transition cursor-pointer"
              title="이전 단어"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                onNextWord();
              }}
              className="w-full h-full flex items-center justify-center text-slate-700 hover:text-slate-900 hover:bg-white transition cursor-pointer border-l border-slate-300"
              title="다음 단어"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Fixed Clue Text Container */}
      <div className="h-[34px] sm:h-[36px] flex items-center overflow-hidden">
        <p
          className={`font-black text-slate-900 leading-[1.18] break-keep line-clamp-2 ${
            isLargeFont ? 'text-[15px] sm:text-[16.5px]' : 'text-[14px] sm:text-[15px]'
          }`}
        >
          {activeWord.definition}
        </p>
      </div>

      {/* Floating Overlay for Detailed Context */}
      {showDetailedContext && (
        <div className="absolute left-0 right-0 top-full mt-0.5 z-40 p-2 bg-white rounded-[3px] border border-indigo-300 shadow-lg text-slate-700 text-xs leading-relaxed animate-in fade-in duration-150">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-black text-indigo-700">분야별 상식 &amp; 배경 지식</span>
            <button
              type="button"
              onClick={() => setShowDetailedContext(false)}
              className="p-0.5 text-slate-400 hover:text-slate-700 rounded-[2px] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="font-medium text-slate-800 break-keep">{contextText}</p>
        </div>
      )}
    </div>
  );
};
