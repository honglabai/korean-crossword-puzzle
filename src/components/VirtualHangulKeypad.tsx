import React, { useState } from 'react';
import { sounds } from '../utils/audio';
import { Delete, ArrowUp, ChevronLeft, ChevronRight, Lightbulb, Keyboard } from 'lucide-react';

interface VirtualHangulKeypadProps {
  currentCellChar?: string;
  onInputChar: (char: string) => void;
  onBackspace: () => void;
  onPrevCell?: () => void;
  onNextCell?: () => void;
  onConfirm?: () => void;
  onRequestHint?: () => void;
  hintBalance?: number;
  useSystemKeyboard?: boolean;
  onToggleSystemKeyboard?: () => void;
  puzzleLetters?: string[];
}

const ROW_1 = ['ㅂ', 'ㅈ', 'ㄷ', 'ㄱ', 'ㅅ', 'ㅛ', 'ㅕ', 'ㅑ', 'ㅐ', 'ㅔ'];
const ROW_1_SHIFT = ['ㅃ', 'ㅉ', 'ㄸ', 'ㄲ', 'ㅆ', 'ㅛ', 'ㅕ', 'ㅑ', 'ㅒ', 'ㅖ'];
const ROW_2 = ['ㅁ', 'ㄴ', 'ㅇ', 'ㄹ', 'ㅎ', 'ㅗ', 'ㅓ', 'ㅏ', 'ㅣ'];
const ROW_3 = ['ㅋ', 'ㅌ', 'ㅊ', 'ㅍ', 'ㅠ', 'ㅜ', 'ㅡ'];

export const VirtualHangulKeypad: React.FC<VirtualHangulKeypadProps> = ({
  onInputChar,
  onBackspace,
  onPrevCell,
  onNextCell,
  onConfirm,
  onRequestHint,
  hintBalance,
  useSystemKeyboard = false,
  onToggleSystemKeyboard,
}) => {
  const [isShift, setIsShift] = useState(false);

  const handleKeyPress = (jamo: string) => {
    sounds.playKey();
    onInputChar(jamo);
    if (isShift) setIsShift(false);
  };

  const topRow = isShift ? ROW_1_SHIFT : ROW_1;

  return (
    <div
      className="w-full bg-[#e4ebf2] border-t border-slate-300/80 px-[3px] sm:px-1.5 py-1 select-none touch-manipulation rounded-xl shrink-0"
      onMouseDown={(e) => {
        // Keep focus on the active cell input so physical keyboard continues working seamlessly
        e.preventDefault();
      }}
    >
      {/* Row 1: 10 keys - Fixed 37px height, large bold Hangul letters */}
      <div className="grid grid-cols-10 gap-[3px] mb-[3px]">
        {topRow.map((keyChar) => (
          <button
            key={keyChar}
            type="button"
            onClick={() => handleKeyPress(keyChar)}
            className="h-[37px] sm:h-[42px] p-0 bg-white hover:bg-sky-50 active:bg-sky-100 active:scale-95 text-slate-900 font-black text-[19px] sm:text-[21px] leading-none rounded-md shadow-[0_1px_0_rgba(15,23,42,0.2)] border border-slate-200/80 flex items-center justify-center transition cursor-pointer overflow-hidden"
          >
            {keyChar}
          </button>
        ))}
      </div>

      {/* Row 2: 9 keys centered */}
      <div className="grid grid-cols-9 gap-[3px] mb-[3px] px-1.5 sm:px-2.5">
        {ROW_2.map((keyChar) => (
          <button
            key={keyChar}
            type="button"
            onClick={() => handleKeyPress(keyChar)}
            className="h-[37px] sm:h-[42px] p-0 bg-white hover:bg-sky-50 active:bg-sky-100 active:scale-95 text-slate-900 font-black text-[19px] sm:text-[21px] leading-none rounded-md shadow-[0_1px_0_rgba(15,23,42,0.2)] border border-slate-200/80 flex items-center justify-center transition cursor-pointer overflow-hidden"
          >
            {keyChar}
          </button>
        ))}
      </div>

      {/* Row 3: Shift + 7 keys + Backspace */}
      <div className="flex items-center gap-[3px] mb-[3px]">
        <button
          type="button"
          onClick={() => {
            sounds.playKey();
            setIsShift((prev) => !prev);
          }}
          className={`w-10 sm:w-12 h-[37px] sm:h-[42px] p-0 rounded-md font-black flex items-center justify-center shadow-[0_1px_0_rgba(15,23,42,0.2)] border transition active:scale-95 cursor-pointer shrink-0 ${
            isShift
              ? 'bg-[#0288d1] text-white border-[#0277bd]'
              : 'bg-[#cbd5e1] hover:bg-slate-300 text-slate-800 border-slate-300'
          }`}
          title="쌍자음 / 이중모음 (Shift)"
          aria-label="쌍자음 전환"
        >
          <ArrowUp className="w-4 h-4 stroke-[2.8]" />
        </button>

        <div className="grid grid-cols-7 gap-[3px] flex-1">
          {ROW_3.map((keyChar) => (
            <button
              key={keyChar}
              type="button"
              onClick={() => handleKeyPress(keyChar)}
              className="h-[37px] sm:h-[42px] p-0 bg-white hover:bg-sky-50 active:bg-sky-100 active:scale-95 text-slate-900 font-black text-[19px] sm:text-[21px] leading-none rounded-md shadow-[0_1px_0_rgba(15,23,42,0.2)] border border-slate-200/80 flex items-center justify-center transition cursor-pointer overflow-hidden"
            >
              {keyChar}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            sounds.playKey();
            onBackspace();
          }}
          className="w-10 sm:w-12 h-[37px] sm:h-[42px] p-0 bg-[#cbd5e1] hover:bg-rose-100 hover:text-rose-700 active:scale-95 text-slate-800 rounded-md font-black flex items-center justify-center shadow-[0_1px_0_rgba(15,23,42,0.2)] border border-slate-300 transition cursor-pointer shrink-0"
          title="지우기 (Backspace)"
          aria-label="글자 지우기"
        >
          <Delete className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>

      {/* Row 4: Fixed 34px Action Bar */}
      <div className="flex items-center gap-[3px]">
        {onRequestHint && (
          <button
            type="button"
            onClick={() => {
              sounds.playHint();
              onRequestHint();
            }}
            className="h-[34px] sm:h-[38px] px-2 bg-amber-50 hover:bg-amber-100 active:scale-95 text-amber-800 border border-amber-300 rounded-md text-xs font-black flex items-center gap-1 leading-none whitespace-nowrap transition cursor-pointer shrink-0"
            title="초성 힌트 보기"
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-500 fill-amber-300 shrink-0" />
            <span>힌트</span>
            {typeof hintBalance === 'number' && (
              <span className="text-[10px] bg-amber-200/90 text-amber-900 px-1 py-0.5 rounded font-black leading-none">
                {hintBalance}
              </span>
            )}
          </button>
        )}

        <div className="flex items-center gap-[3px] flex-1">
          {onPrevCell && (
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                onPrevCell();
              }}
              className="flex-1 h-[34px] sm:h-[38px] p-0 bg-white hover:bg-slate-50 active:scale-95 text-slate-700 border border-slate-200 rounded-md text-xs font-black flex items-center justify-center leading-none whitespace-nowrap shadow-[0_1px_0_rgba(15,23,42,0.14)] transition cursor-pointer"
              title="이전 칸"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>이전</span>
            </button>
          )}
          {onNextCell && (
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                onNextCell();
              }}
              className="flex-1 h-[34px] sm:h-[38px] p-0 bg-white hover:bg-slate-50 active:scale-95 text-slate-700 border border-slate-200 rounded-md text-xs font-black flex items-center justify-center leading-none whitespace-nowrap shadow-[0_1px_0_rgba(15,23,42,0.14)] transition cursor-pointer"
              title="다음 칸"
            >
              <span>다음</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {onToggleSystemKeyboard && (
          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              onToggleSystemKeyboard();
            }}
            className={`h-[34px] sm:h-[38px] px-2 rounded-md text-[11px] font-bold border flex items-center gap-1 leading-none whitespace-nowrap transition active:scale-95 cursor-pointer shrink-0 ${
              useSystemKeyboard
                ? 'bg-sky-100 text-sky-800 border-sky-300'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
            title="스마트폰 기본 키보드 전환"
          >
            <Keyboard className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{useSystemKeyboard ? '기본 자판' : '기기 자판'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            sounds.playKey();
            if (onConfirm) onConfirm();
            else if (onNextCell) onNextCell();
          }}
          className="h-[34px] sm:h-[38px] px-4 sm:px-5 bg-[#1a73e8] hover:bg-[#1565c0] active:scale-95 text-white font-black text-xs sm:text-sm leading-none whitespace-nowrap rounded-md shadow-[0_1px_0_rgba(15,23,42,0.2)] transition cursor-pointer shrink-0"
        >
          확인
        </button>
      </div>
    </div>
  );
};
