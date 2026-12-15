import React from 'react';
import { Lightbulb, CheckSquare, RotateCcw, Shuffle, Eraser } from 'lucide-react';
import { sounds } from '../utils/audio';

interface GameControlsProps {
  hintBalance: number;
  onRequestHint: () => void;
  onCheckWrong: () => void;
  onClearActiveWord: () => void;
  onResetBoard: () => void;
  onGenerateNewBoard: () => void;
}

export const GameControls: React.FC<GameControlsProps> = ({
  hintBalance,
  onRequestHint,
  onCheckWrong,
  onClearActiveWord,
  onResetBoard,
  onGenerateNewBoard,
}) => {
  const btnBase =
    'h-[38px] flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 px-1 rounded-[3px] text-[11px] sm:text-xs font-black active:scale-95 transition select-none cursor-pointer whitespace-nowrap leading-none border';

  return (
    <div className="w-full p-0.5">
      <div className="grid grid-cols-5 gap-[3px] w-full">
        <button
          type="button"
          onClick={() => {
            sounds.playHint();
            onRequestHint();
          }}
          className={`${btnBase} bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300`}
          title={`초성 힌트 (${hintBalance > 0 ? `${hintBalance}개 남음` : '광고 충전'})`}
        >
          <Lightbulb className="w-3.5 h-3.5 text-amber-500 fill-amber-300 shrink-0" />
          <span>초성 힌트</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sounds.playKey();
            onCheckWrong();
          }}
          className={`${btnBase} bg-sky-50 hover:bg-sky-100 text-sky-900 border-sky-300`}
          title="현재 작성한 글자 중 틀린 칸 전체 점검"
        >
          <CheckSquare className="w-3.5 h-3.5 text-[#0288d1] shrink-0" />
          <span>오답 점검</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sounds.playKey();
            onClearActiveWord();
          }}
          className={`${btnBase} bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300`}
          title="선택된 낱말 칸 글자 지우기"
        >
          <Eraser className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span>단어 지움</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sounds.playKey();
            onGenerateNewBoard();
          }}
          className={`${btnBase} bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border-indigo-200`}
          title="현재 레벨의 새로운 단어 퍼즐 생성"
        >
          <Shuffle className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          <span>새 퍼즐</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sounds.playKey();
            if (window.confirm('현재 퍼즐에 입력한 글자를 모두 초기화할까요?')) {
              onResetBoard();
            }
          }}
          className={`${btnBase} bg-rose-50 hover:bg-rose-100 text-rose-800 border-rose-200`}
          title="현재 판 전체 입력 초기화"
        >
          <RotateCcw className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          <span>되돌리기</span>
        </button>
      </div>
    </div>
  );
};
