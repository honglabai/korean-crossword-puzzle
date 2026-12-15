import React, { useRef, useEffect } from 'react';
import { BoardData, Direction, PlacedWord } from '../types/puzzle';
import { ColorTheme } from '../types/theme';
import { sounds } from '../utils/audio';
import { checkCellStatus } from '../utils/hangul';
import { Check, X } from 'lucide-react';

interface CrosswordBoardProps {
  board: BoardData;
  theme: ColorTheme;
  userGrid: string[][];
  activeWord: PlacedWord | null;
  activeDirection: Direction;
  selectedCell: { row: number; col: number } | null;
  wrongCells: Set<string>;
  revealedChosungs: Set<string>;
  isLargeFont?: boolean;
  useSystemKeyboard?: boolean;
  onCellClick: (row: number, col: number) => void;
  onCellInput: (row: number, col: number, char: string) => void;
  onCellBackspace: (row: number, col: number) => void;
  onNavigate: (dRow: number, dCol: number) => void;
  currentPageNumber?: number | string;
}

export const CrosswordBoard: React.FC<CrosswordBoardProps> = ({
  board,
  theme,
  userGrid,
  activeWord,
  activeDirection,
  selectedCell,
  wrongCells,
  revealedChosungs,
  isLargeFont = false,
  useSystemKeyboard = false,
  onCellClick,
  onCellInput,
  onCellBackspace,
  onNavigate,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const lastProcessedRef = useRef<string>('');
  const size = board.size || 9;

  // Whenever selectedCell changes, focus and select text in the cell's input
  useEffect(() => {
    if (selectedCell && inputRef.current) {
      inputRef.current.focus({ preventScroll: true });
      inputRef.current.select();
      lastProcessedRef.current = '';
    }
  }, [selectedCell]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!selectedCell) return;
    const { row, col } = selectedCell;

    if (e.key === 'Backspace') {
      e.preventDefault();
      onCellBackspace(row, col);
      lastProcessedRef.current = '';
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      onNavigate(-1, 0);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      onNavigate(1, 0);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onNavigate(0, -1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      onNavigate(0, 1);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!selectedCell) return;

    if (!val) {
      // Input cleared or backspace on mobile keyboard
      onCellBackspace(selectedCell.row, selectedCell.col);
      lastProcessedRef.current = '';
      return;
    }

    lastProcessedRef.current = val;
    onCellInput(selectedCell.row, selectedCell.col, val);
  };

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>) => {
    if (!selectedCell) return;
    const data = e.data;
    if (data && data !== lastProcessedRef.current) {
      onCellInput(selectedCell.row, selectedCell.col, data);
    }
    lastProcessedRef.current = '';
  };

  const isCellInActiveWord = (r: number, c: number): boolean => {
    if (!activeWord) return false;
    if (activeWord.direction === 'across') {
      return (
        r === activeWord.startRow &&
        c >= activeWord.startCol &&
        c < activeWord.startCol + activeWord.length
      );
    } else {
      return (
        c === activeWord.startCol &&
        r >= activeWord.startRow &&
        r < activeWord.startRow + activeWord.length
      );
    }
  };

  // Maximized character font size inside every crossword cell for crisp legibility
  const getLetterFontSize = () => {
    if (isLargeFont) {
      if (size <= 8) return 'text-[26px] sm:text-4xl font-black leading-none';
      if (size <= 10) return 'text-[22px] sm:text-3xl font-black leading-none';
      return 'text-[19px] sm:text-2xl font-black leading-none';
    }
    if (size <= 8) return 'text-[24px] sm:text-4xl font-black leading-none';
    if (size <= 10) return 'text-[20px] sm:text-3xl font-black leading-none';
    return 'text-[17px] sm:text-2xl font-black leading-none';
  };

  const getNumberFontSize = (text?: string) => {
    const isMulti = Boolean(text && text.length > 1);
    if (isLargeFont) {
      if (isMulti) return 'text-[8px] sm:text-[10px] font-black tracking-tighter';
      if (size <= 8) return 'text-[10px] sm:text-[12px] font-black';
      if (size <= 10) return 'text-[9px] sm:text-[11px] font-black';
      return 'text-[8px] sm:text-[10px] font-black';
    }
    if (isMulti) return 'text-[7.5px] sm:text-[9px] font-black tracking-tighter';
    if (size <= 8) return 'text-[9px] sm:text-[11px] font-black';
    if (size <= 10) return 'text-[8px] sm:text-[10px] font-black';
    return 'text-[7px] sm:text-[9px] font-black';
  };

  const getInputPixelFontSize = () => {
    if (isLargeFont) {
      return size <= 8 ? '32px' : size <= 10 ? '26px' : '22px';
    }
    return size <= 8 ? '28px' : size <= 10 ? '23px' : '19px';
  };

  // Compute upper-left diagonal cell (왼쪽 대각선 위 칸) to host the direction toggle button without obscuring the active input cell
  const diagonalToggleCell: { row: number; col: number } | null = (() => {
    if (!selectedCell) return null;
    const { row: sr, col: sc } = selectedCell;
    const wordsAtSelected = board.placedWords.filter((pw) => {
      if (pw.direction === 'across') {
        return pw.startRow === sr && sc >= pw.startCol && sc < pw.startCol + pw.length;
      } else {
        return pw.startCol === sc && sr >= pw.startRow && sr < pw.startRow + pw.length;
      }
    });
    if (wordsAtSelected.length <= 1) return null;

    const inBounds = (rr: number, cc: number) => rr >= 0 && rr < size && cc >= 0 && cc < size;
    // Priority 1: Upper-left diagonal cell (sr - 1, sc - 1)
    if (inBounds(sr - 1, sc - 1)) {
      return { row: sr - 1, col: sc - 1 };
    }
    // Edge fallbacks when selected cell is on top row (sr === 0) or left column (sc === 0)
    const fallbacks = [
      { row: sr - 1, col: sc + 1 },
      { row: sr + 1, col: sc - 1 },
      { row: sr + 1, col: sc + 1 },
    ];
    for (const fb of fallbacks) {
      if (inBounds(fb.row, fb.col) && !board.grid[fb.row]?.[fb.col]?.isActive) {
        return fb;
      }
    }
    for (const fb of fallbacks) {
      if (inBounds(fb.row, fb.col)) return fb;
    }
    return null;
  })();

  return (
    <div className="relative flex flex-col items-center select-none w-full touch-manipulation">
      <div className="relative w-full aspect-square p-[1px] bg-slate-900 rounded-[3px] overflow-hidden transition-colors duration-200">
        {/* Dynamic NxN Grid Cells */}
        <div
          className="grid gap-[1px] w-full h-full bg-slate-800"
          style={{
            gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
          }}
        >
          {board.grid.map((row, r) =>
            row.map((cell, c) => {
              const cellKey = `${r}-${c}`;
              const isSelected = selectedCell?.row === r && selectedCell?.col === c;
              const isDiagonalToggleHost =
                diagonalToggleCell?.row === r && diagonalToggleCell?.col === c;
              const inActiveWord = isCellInActiveWord(r, c);
              const isWrong = wrongCells.has(cellKey);
              const hasChosung = revealedChosungs.has(cellKey);
              const userVal = userGrid[r]?.[c] || '';

              if (!cell.isActive) {
                // Inactive cell: Obsidian tile (hosts upper-left diagonal direction toggle when selected cell is an intersection)
                return (
                  <div
                    key={cellKey}
                    className="relative w-full h-full aspect-square bg-[#1e293b] transition-colors rounded-[2px] border border-slate-800/80 flex items-center justify-center"
                  >
                    {isDiagonalToggleHost && selectedCell && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          sounds.playKey();
                          onCellClick(selectedCell.row, selectedCell.col);
                        }}
                        className={`w-[92%] h-[92%] z-30 rounded-[3px] text-white font-black flex flex-col items-center justify-center leading-none shadow-md cursor-pointer select-none border border-white/40 active:scale-95 transition ${
                          activeDirection === 'across'
                            ? 'bg-[#1a73e8] hover:bg-[#1565c0]'
                            : 'bg-[#7b1fa2] hover:bg-[#6a1b9a]'
                        }`}
                        title="클릭하여 가로/세로 방향 전환"
                      >
                        <span className="text-[9px] sm:text-[11px]">
                          {activeDirection === 'across' ? '가로' : '세로'}
                        </span>
                        <span className="text-[9px] sm:text-[10px] opacity-90 mt-0.5">⇄</span>
                      </button>
                    )}
                  </div>
                );
              }

              // Real-time answer validation status
              const valStatus = checkCellStatus(userVal, cell.solutionChar || '');
              const isCharCorrect = valStatus === 'correct';
              const isCharIncorrect =
                (userVal !== '' && (valStatus === 'incorrect' || (!isSelected && valStatus === 'composing'))) ||
                isWrong;

              // Compute cell style
              let cellStyle = 'bg-white hover:bg-slate-50 border border-slate-200/90 shadow-2xs';
              if (isSelected) {
                if (isCharCorrect) {
                  cellStyle = 'bg-emerald-50 text-emerald-900 border-2 border-emerald-500 ring-2 ring-emerald-400 shadow-md scale-[1.03] z-20';
                } else if (isCharIncorrect) {
                  cellStyle = 'bg-rose-50 text-rose-700 border-2 border-rose-400 ring-2 ring-rose-400 shadow-md scale-[1.03] z-20';
                } else {
                  // Warm light beige active cell with crisp blue focus ring (matches Screenshot 2)
                  cellStyle = 'bg-[#fef3c7] text-slate-900 border-2 border-[#1a73e8] ring-2 ring-sky-200 shadow-md scale-[1.03] z-20';
                }
              } else if (isCharCorrect) {
                cellStyle = 'bg-emerald-50/95 text-emerald-800 border border-emerald-300 shadow-2xs hover:bg-emerald-100/70';
              } else if (isCharIncorrect) {
                cellStyle = 'bg-rose-50/95 text-rose-600 border border-rose-300 shadow-2xs hover:bg-rose-100/70';
              } else if (inActiveWord) {
                cellStyle = 'bg-[#fffbeb] text-slate-800 border border-amber-200/90 hover:bg-amber-100/70 shadow-2xs';
              }

              const letterTextColor = isCharCorrect
                ? 'text-emerald-800 font-black'
                : isCharIncorrect
                ? 'text-rose-600 font-black'
                : 'text-slate-800 font-black';

              const inputStyle = isCharCorrect
                ? 'caret-emerald-600 text-emerald-900'
                : isCharIncorrect
                ? 'caret-rose-600 text-rose-700'
                : 'caret-amber-600 text-slate-900';

              // Active cell: Direct in-cell text input
              return (
                <div
                  key={cellKey}
                  onClick={() => {
                    sounds.playKey();
                    onCellClick(r, c);
                  }}
                  className={`relative w-full h-full aspect-square flex items-center justify-center cursor-pointer transition-all duration-150 font-bold rounded-[2px] select-none ${cellStyle}`}
                >
                  {/* Top-Left Circled Number Badge */}
                  {cell.startNumberText && (
                    <span
                      className={`absolute top-[1px] left-[1.5px] leading-none font-black pointer-events-none z-10 ${
                        isCharCorrect
                          ? 'text-emerald-700/80'
                          : isCharIncorrect
                          ? 'text-rose-600/80'
                          : theme?.numberColor || 'text-slate-700'
                      } ${getNumberFontSize(cell.startNumberText)}`}
                    >
                      {cell.startNumberText}
                    </span>
                  )}

                  {/* Top-Right Real-Time Validation Indicator Badge */}
                  {isCharCorrect && (
                    <span
                      className={`absolute top-[1px] right-[1px] rounded-[2px] bg-emerald-500 text-white flex items-center justify-center pointer-events-none z-10 ${
                        size <= 8 ? 'w-3 h-3 sm:w-3.5 sm:h-3.5' : 'w-2.5 h-2.5 sm:w-3 sm:h-3'
                      }`}
                      title="정답"
                    >
                      <Check className="w-2 h-2 sm:w-2.5 sm:h-2.5 stroke-[3.5]" />
                    </span>
                  )}
                  {isCharIncorrect && (
                    <span
                      className={`absolute top-[1px] right-[1px] rounded-[2px] bg-rose-500 text-white flex items-center justify-center pointer-events-none z-10 ${
                        size <= 8 ? 'w-3 h-3 sm:w-3.5 sm:h-3.5' : 'w-2.5 h-2.5 sm:w-3 sm:h-3'
                      }`}
                      title="오답"
                    >
                      <X className="w-2 h-2 sm:w-2.5 sm:h-2.5 stroke-[3.5]" />
                    </span>
                  )}

                  {/* Direct In-Cell Input for Selected Cell (100% unobstructed) */}
                  {isSelected ? (
                    <input
                      ref={inputRef}
                      type="text"
                      value={userVal}
                      onChange={handleInputChange}
                      onKeyDown={handleKeyDown}
                      onCompositionEnd={handleCompositionEnd}
                      onClick={(e) => {
                        e.stopPropagation();
                        onCellClick(r, c);
                      }}
                      inputMode={useSystemKeyboard ? 'text' : 'none'}
                      autoComplete="off"
                      autoCapitalize="off"
                      autoCorrect="off"
                      spellCheck="false"
                      className={`w-full h-full text-center font-black bg-transparent outline-none p-0 m-0 cursor-text ${getLetterFontSize()} ${inputStyle}`}
                      style={{ fontSize: getInputPixelFontSize() }}
                    />
                  ) : userVal ? (
                    <span className={`leading-none pointer-events-none ${getLetterFontSize()} ${letterTextColor}`}>
                      {userVal}
                    </span>
                  ) : hasChosung && cell.chosungChar ? (
                    <span className="text-[10px] sm:text-xs font-semibold text-slate-400 opacity-75 pointer-events-none">
                      {cell.chosungChar}
                    </span>
                  ) : null}

                  {/* Rare case: if upper-left diagonal cell happens to be an active tile, show a compact top-left corner toggle on that diagonal cell */}
                  {isDiagonalToggleHost && selectedCell && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        sounds.playKey();
                        onCellClick(selectedCell.row, selectedCell.col);
                      }}
                      className={`absolute inset-[2px] z-30 rounded-[3px] text-white font-black flex flex-col items-center justify-center leading-none shadow-md cursor-pointer select-none border border-white/50 active:scale-95 transition ${
                        activeDirection === 'across'
                          ? 'bg-[#1a73e8]/95 hover:bg-[#1565c0]'
                          : 'bg-[#7b1fa2]/95 hover:bg-[#6a1b9a]'
                      }`}
                      title="클릭하여 가로/세로 방향 전환"
                    >
                      <span className="text-[9px] sm:text-[11px]">
                        {activeDirection === 'across' ? '가로' : '세로'}
                      </span>
                      <span className="text-[9px] sm:text-[10px] opacity-90 mt-0.5">⇄</span>
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
