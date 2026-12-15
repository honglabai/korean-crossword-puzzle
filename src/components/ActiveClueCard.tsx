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
    <div className="relative w-full h-[66px] sm:h-[72px] px-2 py-1 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between shrink-0">
      {/* Row 1: Fixed 22px header bar (Direction badge + Controls) */}
      <div className="h-[22px] flex items-center justify-between gap-1 overflow-hidden shrink-0">
        <div className="flex items-center gap-1 min-w-0">
          {isIntersection ? (
            <div className="h-[22px] inline-flex items-center bg-slate-100 p-[1.5px] rounded-full border border-slate-200 shrink-0">
              <button
                type="button"
                onClick={() => {
                  sounds.playKey();
                  if (activeDirection !== 'across') {
                    if (onSelectDirection) onSelectDirection('across');
                    else onToggleDirection();
                  }
                }}
                className={`h-[19px] inline-flex items-center gap-0.5 px-2 rounded-full text-[11px] font-black leading-none whitespace-nowrap transition cursor-pointer ${
                  activeDirection === 'across'
                    ? 'bg-[#1a73e8] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{activeDirection === 'across' ? activeWord.clueNumberText : ''}</span>
                <ArrowRight className="w-3 h-3" />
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
                className={`h-[19px] inline-flex items-center gap-0.5 px-2 rounded-full text-[11px] font-black leading-none whitespace-nowrap transition cursor-pointer ${
                  activeDirection === 'down'
                    ? 'bg-[#7b1fa2] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{activeDirection === 'down' ? activeWord.clueNumberText : ''}</span>
                <ArrowDown className="w-3 h-3" />
                <span>세로</span>
              </button>
            </div>
          ) : (
            <span
              className={`h-[21px] inline-flex items-center gap-0.5 px-2 rounded-full text-[11.5px] font-black text-white leading-none whitespace-nowrap shrink-0 ${
                activeDirection === 'across' ? 'bg-[#1a73e8]' : 'bg-[#7b1fa2]'
              }`}
            >
              <span>{activeWord.clueNumberText}</span>
              <span>{activeDirection === 'across' ? '가로' : '세로'}</span>
            </span>
          )}

          {isCompleted ? (
            <span className="h-[20px] inline-flex items-center text-[10.5px] font-black text-emerald-700 bg-emerald-50 px-1.5 rounded-full border border-emerald-200 leading-none whitespace-nowrap shrink-0">
              ✓ 완성
            </span>
          ) : (
            <span className="h-[20px] inline-flex items-center text-[10.5px] font-bold text-slate-600 bg-slate-100 px-1.5 rounded-full leading-none whitespace-nowrap shrink-0">
              {activeWord.length}글자
            </span>
          )}
        </div>

        {/* Fixed-height Compact Action Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              setShowDetailedContext((prev) => !prev);
            }}
            className="h-[22px] inline-flex items-center gap-0.5 px-1.5 text-[10.5px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md border border-indigo-200/70 transition cursor-pointer whitespace-nowrap leading-none"
            title="상세 배경 지식 보기"
          >
            <BookOpen className="w-3 h-3 shrink-0" />
            <span>해설</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playHint();
              onRequestHint();
            }}
            className="h-[22px] inline-flex items-center gap-0.5 px-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-md text-[10.5px] font-black transition cursor-pointer whitespace-nowrap leading-none"
            title="초성 힌트 보기"
          >
            <Lightbulb className="w-3 h-3 text-amber-500 fill-amber-300 shrink-0" />
            <span>{hintBalance > 0 ? hintBalance : '+'}</span>
          </button>

          <div className="h-[22px] inline-flex items-center bg-slate-100 rounded-md border border-slate-200 overflow-hidden">
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                onPrevWord();
              }}
              className="w-6 h-full flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-white transition cursor-pointer"
              title="이전 단어"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                onNextWord();
              }}
              className="w-6 h-full flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-white transition cursor-pointer border-l border-slate-200"
              title="다음 단어"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Fixed 36-40px clue text container (Large readable text, never stretches box) */}
      <div className="h-[36px] sm:h-[40px] flex items-center overflow-hidden">
        <p
          className={`font-black text-slate-900 leading-[1.22] break-keep line-clamp-2 ${
            isLargeFont ? 'text-[15px] sm:text-[17px]' : 'text-[14px] sm:text-[15.5px]'
          }`}
        >
          {activeWord.definition}
        </p>
      </div>

      {/* Floating Overlay for Detailed Context (never pushes puzzle grid down!) */}
      {showDetailedContext && (
        <div className="absolute left-0 right-0 top-full mt-1 z-40 p-2.5 bg-white rounded-xl border border-indigo-200 shadow-lg text-slate-700 text-xs leading-relaxed animate-in fade-in duration-150">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-black text-indigo-700">분야별 상식 &amp; 배경 지식</span>
            <button
              type="button"
              onClick={() => setShowDetailedContext(false)}
              className="p-0.5 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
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
