import React, { useState, useEffect } from 'react';
import { GraduationCap, BookOpen, BookmarkCheck } from 'lucide-react';
import { CategoryId } from '../../types/puzzle';
import { WrongWordItem } from '../../types/progress';
import { KnowledgeArticleHub } from '../../components/KnowledgeArticleHub';
import { WordbookView } from '../../components/WordbookView';
import { WrongWordsView } from './WrongWordsView';
import { sounds } from '../../utils/audio';

export type KnowledgeSubTab = 'ARTICLES' | 'WORDBOOK' | 'WRONG_WORDS';

interface KnowledgeHubViewProps {
  selectedCategory: CategoryId;
  maxUnlockedLevel: number;
  solvedWordTerms?: Set<string>;
  onSelectCategory: (cat: CategoryId) => void;
  wrongWords: WrongWordItem[];
  onMarkMastered: (term: string) => void;
  onClearMistake: (term: string) => void;
  initialSubTab?: KnowledgeSubTab;
}

export const KnowledgeHubView: React.FC<KnowledgeHubViewProps> = ({
  selectedCategory,
  maxUnlockedLevel,
  solvedWordTerms = new Set(),
  onSelectCategory,
  wrongWords,
  onMarkMastered,
  onClearMistake,
  initialSubTab = 'ARTICLES',
}) => {
  const [subTab, setSubTab] = useState<KnowledgeSubTab>(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const wrongCount = wrongWords.filter((w) => !w.mastered).length;

  return (
    <div className="w-full max-w-xl mx-auto px-1 pt-[3px] pb-14 animate-in fade-in duration-200">
      {/* 3-Equal-Column Subtab Switcher (Zero wasted margin) */}
      <div className="grid grid-cols-3 p-[2px] gap-[2px] bg-slate-200/80 rounded-[3px] w-full mb-[3px]">
        <button
          type="button"
          onClick={() => {
            sounds.playKey();
            setSubTab('ARTICLES');
          }}
          className={`h-8 px-1 rounded-[3px] text-xs font-black transition flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
            subTab === 'ARTICLES'
              ? 'bg-white text-[#0288d1] shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5 shrink-0" />
          <span>지식백과 칼럼</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sounds.playKey();
            setSubTab('WORDBOOK');
          }}
          className={`h-8 px-1 rounded-[3px] text-xs font-black transition flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
            subTab === 'WORDBOOK'
              ? 'bg-white text-[#0288d1] shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span>낱말사전</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sounds.playKey();
            setSubTab('WRONG_WORDS');
          }}
          className={`h-8 px-1 rounded-[3px] text-xs font-black transition flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
            subTab === 'WRONG_WORDS'
              ? 'bg-white text-amber-700 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />
          <span>오답노트</span>
          {wrongCount > 0 && (
            <span className="px-1 h-4 rounded-[2px] bg-red-500 text-white text-[10px] font-black flex items-center justify-center leading-none">
              {wrongCount}
            </span>
          )}
        </button>
      </div>

      {/* Subtab Content */}
      {subTab === 'ARTICLES' && (
        <KnowledgeArticleHub
          initialCategory={selectedCategory}
          onSelectCategoryForPuzzle={(catId) => onSelectCategory(catId)}
          showAdInside={false}
        />
      )}

      {subTab === 'WORDBOOK' && (
        <WordbookView
          maxUnlockedLevel={maxUnlockedLevel}
          solvedWordTerms={solvedWordTerms}
          initialCategory={selectedCategory}
        />
      )}

      {subTab === 'WRONG_WORDS' && (
        <WrongWordsView
          wrongWords={wrongWords}
          onMarkMastered={onMarkMastered}
          onClearMistake={onClearMistake}
        />
      )}
    </div>
  );
};
