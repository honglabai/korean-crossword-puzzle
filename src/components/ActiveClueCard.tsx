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
  ChevronDown,
  ChevronUp,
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
    <div className="w-full px-3 py-2 sm:px-4 sm:py-2.5 bg-white rounded-2xl border border-slate-200/90 shadow-xs transition-all duration-150">
      {/* Top compact row: Pill badge (② 가로) + Direction toggle + Compact controls */}
      <div className="flex items-center justify-between gap-1.5 mb-1">
        <div className="flex items-center gap-1.5 flex-wrap">
          {isIntersection ? (
            <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-full border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  sounds.playKey();
                  if (activeDirection !== 'across') {
                    if (onSelectDirection) onSelectDirection('across');
                    else onToggleDirection();
                  }
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black transition cursor-pointer ${
                  activeDirection === 'across'
                    ? 'bg-[#1a73e8] text-white shadow-2xs'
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
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black transition cursor-pointer ${
                  activeDirection === 'down'
                    ? 'bg-[#7b1fa2] text-white shadow-2xs'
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
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black text-white shadow-2xs ${
                activeDirection === 'across' ? 'bg-[#1a73e8]' : 'bg-[#7b1fa2]'
              }`}
            >
              <span>{activeWord.clueNumberText}</span>
              <span>{activeDirection === 'across' ? '가로' : '세로'}</span>
            </span>
          )}

          {isCompleted ? (
            <span className="text-[11px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              ✓ 완성
            </span>
          ) : (
            <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
              {activeWord.length}글자
            </span>
          )}
        </div>

        {/* Compact Action Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              setShowDetailedContext((prev) => !prev);
            }}
            className="inline-flex items-center gap-0.5 px-2 py-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg border border-indigo-200/70 transition cursor-pointer"
            title="상세 배경 지식 보기"
          >
            <BookOpen className="w-3 h-3" />
            <span className="hidden xs:inline">해설</span>
            {showDetailedContext ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playHint();
              onRequestHint();
            }}
            className="inline-flex items-center gap-1 px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-lg text-[11px] font-black transition cursor-pointer"
            title="초성 힌트 보기"
          >
            <Lightbulb className="w-3 h-3 text-amber-500 fill-amber-300" />
            <span>{hintBalance > 0 ? hintBalance : '+'}</span>
          </button>

          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                onPrevWord();
              }}
              className="p-0.5 text-slate-600 hover:text-slate-900 rounded hover:bg-white transition cursor-pointer"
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
              className="p-0.5 text-slate-600 hover:text-slate-900 rounded hover:bg-white transition cursor-pointer"
              title="다음 단어"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Clue Text (Always prominently visible on 1-2 lines like Screenshot 2) */}
      <p
        className={`font-black text-slate-900 leading-snug break-keep ${
          isLargeFont ? 'text-sm sm:text-base' : 'text-[13px] sm:text-sm'
        }`}
      >
        {activeWord.definition}
      </p>

      {/* Optional Expandable Background Insight */}
      {showDetailedContext && (
        <div className="mt-1.5 p-2 bg-indigo-50/70 rounded-xl border border-indigo-100 text-slate-700 text-[11px] leading-relaxed animate-in fade-in duration-150">
          <p className="font-medium text-slate-800 break-keep">{contextText}</p>
        </div>
      )}
    </div>
  );
};
