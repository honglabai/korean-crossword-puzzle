import React, { useState } from 'react';
import { CategoryId } from '../types/puzzle';
import { CATEGORIES_META, getCategoryMeta } from '../data/categoryRegistry';
import { KNOWLEDGE_ARTICLES } from '../data/knowledgeArticles';
import { sounds } from '../utils/audio';
import {
  GraduationCap,
  BookOpen,
  Clock,
  Sparkles,
  Search,
  ChevronRight,
} from 'lucide-react';

interface KnowledgeArticleHubProps {
  initialCategory?: CategoryId;
  onSelectCategoryForPuzzle?: (catId: CategoryId) => void;
  showAdInside?: boolean;
}

export const KnowledgeArticleHub: React.FC<KnowledgeArticleHubProps> = ({
  initialCategory = 'POLITICS',
  onSelectCategoryForPuzzle,
}) => {
  const [selectedCat, setSelectedCat] = useState<CategoryId>(initialCategory);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'TAB' | 'ALL'>('TAB');

  const currentArticle = KNOWLEDGE_ARTICLES[selectedCat];
  const catMeta = getCategoryMeta(selectedCat);

  const filteredArticles = Object.values(KNOWLEDGE_ARTICLES).filter((art) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    const meta = getCategoryMeta(art.categoryId);
    return (
      art.title.toLowerCase().includes(q) ||
      art.subtitle.toLowerCase().includes(q) ||
      meta.name.toLowerCase().includes(q) ||
      art.sections.some(
        (s) => s.heading.toLowerCase().includes(q) || s.content.toLowerCase().includes(q)
      ) ||
      art.keyGlossary.some(
        (g) => g.term.toLowerCase().includes(q) || g.definition.toLowerCase().includes(q)
      )
    );
  });

  return (
    <div className="w-full space-y-[3px] pb-2 animate-in fade-in duration-200">
      {/* 1. Compact Header Banner (aligned to WrongWordsView style) */}
      <div className="p-2.5 bg-gradient-to-r from-[#0277bd] to-[#0288d1] rounded-[3px] text-white">
        <div className="flex items-center gap-1.5">
          <GraduationCap className="w-4 h-4 text-sky-200 shrink-0" />
          <h2 className="text-sm font-black tracking-tight leading-none">8대 지식 탐구 백과 칼럼</h2>
        </div>
        <p className="text-[11px] text-sky-100 mt-1 leading-snug">
          정치·사회·문화·스포츠·한국사·세계사·음악·미술 핵심 제도와 배경 지식을 한눈에 학습합니다.
        </p>
      </div>

      {/* 2. Compact Filter & Search Bar (aligned to WrongWordsView style) */}
      <div className="bg-white p-1.5 rounded-[3px] border border-slate-200 space-y-1.5">
        <div className="flex items-center gap-[3px] overflow-x-auto max-w-full">
          {CATEGORIES_META.map((meta) => {
            const isSelected = viewMode === 'TAB' && selectedCat === meta.id;
            return (
              <button
                key={meta.id}
                type="button"
                onClick={() => {
                  sounds.playKey();
                  setViewMode('TAB');
                  setSelectedCat(meta.id);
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
          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              setViewMode('ALL');
            }}
            className={`h-7 px-2 rounded-[3px] text-[11px] font-black transition whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'ALL'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            전체 완독
          </button>
        </div>

        <div className="relative w-full">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              if (e.target.value.trim()) setViewMode('ALL');
            }}
            placeholder="개념, 용어, 역사적 사건 검색 (예: 삼권분립, 훈민정음)"
            className="w-full h-8 pl-8 pr-2 bg-slate-50 rounded-[3px] border border-slate-200 text-xs focus:outline-none focus:border-[#0288d1] focus:bg-white transition"
          />
        </div>
      </div>

      {/* 3. Article Content */}
      {viewMode === 'TAB' ? (
        <article
          className="bg-white rounded-[3px] border border-slate-200 p-2.5 space-y-2.5"
          itemScope
          itemType="https://schema.org/Article"
        >
          <header className="border-b border-slate-100 pb-2">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[3px] text-[10.5px] font-black border ${catMeta.color}`}>
                <img src={catMeta.iconImage} alt="" className="w-3.5 h-3.5 object-contain" />
                <span itemProp="articleSection">{catMeta.fullName}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[10.5px] text-slate-500 font-bold">
                <Clock className="w-3 h-3" />
                <span>{currentArticle.readTime}</span>
              </span>
            </div>

            <h3 itemProp="headline" className="text-base font-black text-slate-900 leading-snug">
              {currentArticle.title}
            </h3>
            <p className="text-[11.5px] text-slate-500 font-medium mt-0.5 leading-snug">
              {currentArticle.subtitle}
            </p>

            <div className="mt-2 p-2 bg-sky-50/70 rounded-[3px] border border-sky-100 text-xs text-slate-700 leading-relaxed">
              <strong className="font-black text-sky-900 mr-1">핵심 요약:</strong>
              {currentArticle.summary}
            </div>
          </header>

          <div className="space-y-2 text-slate-700 text-xs leading-relaxed">
            {currentArticle.sections.map((sec, idx) => (
              <section key={idx} className="space-y-0.5">
                <h4 className="text-[13px] font-black text-slate-900 flex items-center gap-1.5">
                  <span className="w-1 h-3.5 bg-sky-600 shrink-0" />
                  <span>{sec.heading}</span>
                </h4>
                <p className="text-slate-700 pl-2.5 leading-relaxed">{sec.content}</p>
              </section>
            ))}
          </div>

          <section className="pt-2 border-t border-slate-100 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-sky-600" />
              <h4 className="text-xs font-black text-slate-900">
                {catMeta.name} 영역 필수 상식 어휘 사전
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[3px]">
              {currentArticle.keyGlossary.map((item, gIdx) => (
                <div
                  key={gIdx}
                  className="p-2 bg-slate-50 rounded-[3px] border border-slate-200"
                >
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="font-black text-slate-900 text-xs">{item.term}</span>
                    <span className="text-[9.5px] font-bold px-1.5 py-0.5 bg-sky-100 text-sky-700 rounded-[2px] whitespace-nowrap">
                      {item.importance}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">{item.definition}</p>
                </div>
              ))}
            </div>
          </section>

          <footer className="p-2 bg-amber-50 rounded-[3px] border border-amber-200 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-start gap-1.5 text-[11.5px] text-amber-900">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-black">학습 포인트: </strong>
                <span>{currentArticle.crosswordTip}</span>
              </div>
            </div>

            {onSelectCategoryForPuzzle && (
              <button
                type="button"
                onClick={() => {
                  sounds.playKey();
                  onSelectCategoryForPuzzle(selectedCat);
                }}
                className="w-full sm:w-auto h-8 px-3 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs rounded-[3px] transition flex items-center justify-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
              >
                <span>{catMeta.name} 퍼즐 풀기</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </footer>
        </article>
      ) : (
        <div className="space-y-[3px]">
          {filteredArticles.map((art) => {
            const meta = getCategoryMeta(art.categoryId);
            return (
              <article
                key={art.categoryId}
                id={`article-${art.categoryId}`}
                className="bg-white rounded-[3px] border border-slate-200 p-2.5 space-y-2"
                itemScope
                itemType="https://schema.org/Article"
              >
                <header className="border-b border-slate-100 pb-1.5">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[3px] text-[10.5px] font-black border ${meta.color}`}>
                      <img src={meta.iconImage} alt="" className="w-3.5 h-3.5 object-contain" />
                      <span>{meta.fullName}</span>
                    </span>
                    <span className="text-[10.5px] text-slate-500 font-bold">{art.readTime}</span>
                  </div>
                  <h3 className="text-sm font-black text-slate-900">{art.title}</h3>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{art.summary}</p>
                </header>

                <div className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                  {art.sections.map((sec, idx) => (
                    <div key={idx}>
                      <h4 className="font-black text-slate-900">{sec.heading}</h4>
                      <p className="text-[11.5px] text-slate-600 mt-0.5">{sec.content}</p>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
          {filteredArticles.length === 0 && (
            <div className="p-6 text-center bg-white rounded-[3px] border border-slate-200 text-xs text-slate-500 font-bold">
              검색어와 일치하는 지식 칼럼이 없습니다.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
