import React, { useState, useMemo } from 'react';
import { Search, BookOpen, CheckCircle, Lock } from 'lucide-react';
import { CategoryId } from '../types/puzzle';
import {
  CATEGORIES_META,
  getAllCategoriesWords,
  getDictionaryForCategory,
  getCategoryMeta,
} from '../data/categoryRegistry';
import { sounds } from '../utils/audio';

interface WordbookViewProps {
  maxUnlockedLevel: number;
  solvedWordTerms?: Set<string>;
  initialCategory?: CategoryId;
}

export const WordbookView: React.FC<WordbookViewProps> = ({
  maxUnlockedLevel,
  solvedWordTerms = new Set(),
  initialCategory,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'ALL'>(
    initialCategory || 'ALL'
  );
  const [selectedLevel, setSelectedLevel] = useState<number | 'ALL'>('ALL');

  const grandTotalWordCount = useMemo(() => getAllCategoriesWords().length, []);

  const allWords = useMemo(() => {
    if (selectedCategory === 'ALL') {
      return getAllCategoriesWords();
    }
    return getDictionaryForCategory(selectedCategory);
  }, [selectedCategory]);

  const filteredWords = useMemo(() => {
    return allWords.filter((w) => {
      const matchSearch =
        searchTerm.trim() === '' ||
        w.term.includes(searchTerm.trim()) ||
        w.definition.includes(searchTerm.trim());
      const matchLevel = selectedLevel === 'ALL' || w.level === selectedLevel;
      return matchSearch && matchLevel;
    });
  }, [allWords, searchTerm, selectedLevel]);

  return (
    <div className="w-full space-y-[3px] pb-2 animate-in fade-in duration-200">
      {/* 1. Compact Header Banner (aligned to WrongWordsView style) */}
      <div className="p-2.5 bg-gradient-to-r from-[#1e40af] to-[#0288d1] rounded-[3px] text-white">
        <div className="flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-sky-200 shrink-0" />
          <h2 className="text-sm font-black tracking-tight leading-none">
            8대 분야 종합 낱말사전 ({grandTotalWordCount.toLocaleString()}개)
          </h2>
        </div>
        <p className="text-[11px] text-sky-100 mt-1 leading-snug">
          정치·사회·문화·스포츠·한국사·세계사·음악·미술 핵심 어휘를 검색하고 복습하세요.
        </p>
      </div>

      {/* 2. Compact Filter & Search Bar (aligned to WrongWordsView style) */}
      <div className="bg-white p-1.5 rounded-[3px] border border-slate-200 space-y-1.5">
        <div className="flex items-center gap-[3px] overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              setSelectedCategory('ALL');
            }}
            className={`h-7 px-2 rounded-[3px] text-[11px] font-black transition whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'ALL'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            전체
          </button>

          {CATEGORIES_META.map((meta) => {
            const isSelected = selectedCategory === meta.id;
            return (
              <button
                key={meta.id}
                type="button"
                onClick={() => {
                  sounds.playKey();
                  setSelectedCategory(meta.id);
                }}
                className={`h-7 px-2 rounded-[3px] text-[11px] font-bold transition whitespace-nowrap flex items-center gap-1 shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#0288d1] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <img src={meta.iconImage} alt="" className="w-3.5 h-3.5 object-contain shrink-0" />
                <span>{meta.name}</span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="단어명이나 뜻풀이 검색 (예: 헌법, 르네상스, 삼일운동)"
            className="w-full h-8 pl-8 pr-7 bg-slate-50 border border-slate-200 rounded-[3px] text-xs font-bold text-slate-800 focus:outline-hidden focus:border-[#0288d1] focus:bg-white transition"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 text-[10px] font-bold w-5 h-5 rounded-[2px] bg-slate-200 flex items-center justify-center cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Level Filter Buttons + Count */}
        <div className="flex items-center gap-[3px] overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              setSelectedLevel('ALL');
            }}
            className={`h-6 px-2 rounded-[3px] text-[11px] font-black transition shrink-0 cursor-pointer ${
              selectedLevel === 'ALL'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            전체 ({filteredWords.length})
          </button>

          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((lvl) => {
            const isUnlocked = lvl <= maxUnlockedLevel;
            const isSelected = selectedLevel === lvl;

            return (
              <button
                key={lvl}
                type="button"
                disabled={!isUnlocked}
                onClick={() => {
                  if (!isUnlocked) return;
                  sounds.playKey();
                  setSelectedLevel(lvl);
                }}
                className={`h-6 px-1.5 rounded-[3px] text-[11px] font-bold transition shrink-0 flex items-center gap-0.5 select-none ${
                  !isUnlocked
                    ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed opacity-50'
                    : isSelected
                    ? 'bg-[#0288d1] text-white cursor-pointer'
                    : 'bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100 cursor-pointer'
                }`}
              >
                {!isUnlocked && <Lock className="w-2.5 h-2.5 text-slate-400" />}
                <span>Lv.{lvl}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Word Cards List (Compact 3px gap) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-[3px]">
        {filteredWords.map((word) => {
          const isSolved = solvedWordTerms.has(word.term);
          const catMeta = getCategoryMeta(word.category);

          return (
            <div
              key={word.id}
              className="p-2 bg-white rounded-[3px] border border-slate-200 hover:border-slate-300 flex flex-col justify-between gap-1"
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <span className="text-sm font-black text-slate-900 tracking-tight truncate">
                    {word.term}
                  </span>

                  <div className="flex items-center gap-1 shrink-0">
                    <span className={`text-[9.5px] font-black px-1.5 py-0.5 rounded-[2px] border flex items-center gap-0.5 ${catMeta.color}`}>
                      <img src={catMeta.iconImage} alt="" className="w-3 h-3 object-contain" />
                      <span>{catMeta.name}</span>
                    </span>
                    <span
                      className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-[2px] border ${
                        word.level <= 3
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : word.level <= 7
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-purple-50 text-purple-700 border-purple-200'
                      }`}
                    >
                      Lv.{word.level}
                    </span>
                  </div>
                </div>

                <p className="text-[11.5px] text-slate-600 leading-snug">
                  {word.definition}
                </p>
              </div>

              <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[10px]">
                <span className="text-slate-400 font-medium">{catMeta.fullName}</span>
                {isSolved ? (
                  <span className="flex items-center gap-0.5 font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-[2px] border border-emerald-200">
                    <CheckCircle className="w-3 h-3" />
                    <span>학습 완료</span>
                  </span>
                ) : (
                  <span className="text-slate-400">미완료</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
