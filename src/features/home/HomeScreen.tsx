import React, { useState } from 'react';
import {
  Play,
  Share2,
  ChevronRight,
  CheckCircle2,
  GraduationCap,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { UserSaveData } from '../../types/progress';
import { CategoryId } from '../../types/puzzle';
import { getCategoryMeta, CATEGORIES_REGISTRY } from '../../data/categoryRegistry';
import { KNOWLEDGE_ARTICLES } from '../../data/knowledgeArticles';
import { getKSTDateString, getMostRecentActiveGame } from '../../services/storageService';
import { TabType } from '../../components/BottomNavBar';
import { sounds } from '../../utils/audio';

const CATEGORY_ARTICLE_SLUGS: Record<CategoryId, string> = {
  POLITICS: 'politics',
  SOCIETY: 'society',
  CULTURE: 'culture',
  SPORTS: 'sports',
  KOREAN_HISTORY: 'korean-history',
  WORLD_HISTORY: 'world-history',
  MUSIC: 'music',
  ART: 'art',
};

interface HomeScreenProps {
  saveData: UserSaveData;
  onSelectCategory: (cat: CategoryId) => void;
  onSelectDifficultyTier: (targetLevel: number) => void;
  onResumeGame: (cat: CategoryId) => void;
  onOpenDailyChallenge: () => void;
  onOpenWrongWordsReview: () => void;
  onNavigateTab: (tab: TabType) => void;
  onShareApp: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  saveData,
  onSelectCategory,
  onSelectDifficultyTier,
  onResumeGame,
  onOpenDailyChallenge,
  onOpenWrongWordsReview,
  onNavigateTab,
  onShareApp,
}) => {
  const [copied, setCopied] = useState(false);
  const todayKST = getKSTDateString();
  const recentActive = getMostRecentActiveGame();

  const activeCategory: CategoryId = recentActive?.category || saveData.selectedCategory || 'POLITICS';
  const activeCatMeta = getCategoryMeta(activeCategory);
  const activeProg = saveData.categoryProgress[activeCategory];
  const activeLevel = recentActive?.session.level || activeProg?.currentLevel || 1;
  const activeBoard =
    recentActive?.session.boardNumber || Math.min(3, (activeProg?.clearCountInLevel || 0) + 1);
  const levelProgressPct = Math.min(100, Math.round(((activeProg?.clearCountInLevel || 0) / 3) * 100));

  const levelClears = activeProg?.levelClears || {};
  const sumClears = (from: number, to: number) => {
    let total = 0;
    for (let l = from; l <= to; l++) {
      total += Math.min(3, levelClears[l] || 0);
    }
    return total;
  };
  const beginnerPct = Math.round((sumClears(1, 3) / 9) * 100);
  const intermediatePct = Math.round((sumClears(4, 7) / 12) * 100);
  const advancedPct = Math.round((sumClears(8, 10) / 9) * 100);

  const learnedWordsCount = saveData.solvedWordTerms?.length || 0;
  const streakDays = saveData.dailyChallenge?.streakDays || 1;
  const wrongWordsCount = saveData.wrongWords?.filter((w) => !w.mastered)?.length || 0;

  const isTodayCompleted = saveData.dailyChallenge?.completedDates?.includes(todayKST);
  const featuredArticle = KNOWLEDGE_ARTICLES[activeCategory] || KNOWLEDGE_ARTICLES.POLITICS;
  const featuredSlug = CATEGORY_ARTICLE_SLUGS[activeCategory] || 'politics';

  const handleShareClick = async () => {
    sounds.playKey();
    const shareText = `🧩 [지식 탐구 낱말퍼즐]\n8대 지식 영역(정치·사회·문화·스포츠·한국사·세계사·음악·미술) 2,480개 어휘와 함께하는 대한민국 십자말풀이!\n지금 무료로 도전해보세요: https://crossword.honglabai.com`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: '지식 탐구 낱말퍼즐',
          text: shareText,
          url: 'https://crossword.honglabai.com',
        });
        return;
      } catch {}
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
    onShareApp();
  };

  return (
    <main
      id="main-content"
      role="main"
      className="w-full max-w-xl mx-auto px-2.5 sm:px-3 pt-1 pb-4 space-y-2 animate-in fade-in duration-200"
    >
      {/* 1. 진행 중인 퍼즐 이어하기 (Fixed height 74px) */}
      <section
        aria-label="진행 중인 퍼즐 이어하기"
        onClick={() => {
          sounds.playKey();
          onResumeGame(activeCategory);
        }}
        className="w-full h-[74px] rounded-2xl px-3.5 py-2 bg-gradient-to-r from-[#3f6ce8] via-[#1c92e6] to-[#11b5d8] text-white shadow-sm relative overflow-hidden cursor-pointer hover:shadow-md transition group select-none flex items-center justify-between gap-2"
      >
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-black tracking-tight leading-none truncate whitespace-nowrap">
            진행 중인 퍼즐 이어하기
          </h2>
          <p className="text-xs text-sky-50/95 font-bold mt-1 leading-none truncate whitespace-nowrap">
            {activeCatMeta.name} Lv.{activeLevel} · 제{activeBoard}관문
          </p>
          <div className="mt-2 w-full max-w-[170px] h-1.5 bg-white/25 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-300"
              style={{ width: `${Math.max(18, levelProgressPct)}%` }}
            />
          </div>
        </div>

        <span className="h-9 inline-flex items-center gap-1 text-xs font-black bg-amber-400 text-slate-900 px-3.5 rounded-full shadow-sm group-hover:bg-amber-300 active:scale-95 transition shrink-0 whitespace-nowrap leading-none">
          <span>{recentActive ? '이어하기' : '시작하기'}</span>
          <Play className="w-3 h-3 fill-slate-900" />
        </span>
      </section>

      {/* 2. 8대 지식 영역 선택 4x2 그리드 (Fixed cell height 70px) */}
      <section aria-label="지식 분야 선택">
        <div className="grid grid-cols-4 gap-1.5 w-full">
          {CATEGORIES_REGISTRY.map((cat) => {
            const prog = saveData.categoryProgress[cat.id];
            const lvl = prog?.currentLevel || 1;
            const isSelected = saveData.selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  sounds.playKey();
                  onSelectCategory(cat.id);
                }}
                className={`h-[70px] flex flex-col items-center justify-center p-1 rounded-xl border transition-all duration-150 relative cursor-pointer active:scale-95 overflow-hidden ${
                  isSelected
                    ? 'bg-white border-sky-400 shadow-xs ring-2 ring-sky-200/80'
                    : 'bg-white border-slate-200/80 shadow-2xs hover:border-sky-300'
                }`}
              >
                <span className="absolute top-1 right-1 text-[8.5px] font-black text-sky-700 bg-sky-50 px-1 rounded leading-tight">
                  Lv.{lvl}
                </span>
                <img
                  src={cat.iconImage}
                  alt={cat.name}
                  className="w-9 h-9 object-contain mb-0.5 select-none shrink-0"
                  loading="eager"
                />
                <span className="text-[11.5px] font-black text-slate-800 tracking-tight leading-none whitespace-nowrap">
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. 학습 완료 어휘 & 연속 도전 요약 바 (Fixed height 48px) */}
      <section
        aria-label="나의 학습 요약"
        onClick={() => {
          sounds.playKey();
          onNavigateTab('MY');
        }}
        className="w-full h-12 bg-white rounded-xl px-3 border border-slate-200/80 shadow-2xs flex items-center justify-between cursor-pointer hover:border-sky-200 transition overflow-hidden"
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-sky-50 flex items-center justify-center shrink-0 p-1">
            <img src="/assets/icons/vocab-book.png" alt="" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-slate-500 block leading-none whitespace-nowrap">
              학습 완료 어휘
            </span>
            <span className="text-sm font-black text-slate-900 font-mono leading-tight block truncate">
              {learnedWordsCount.toLocaleString()}개
            </span>
          </div>
        </div>

        <div className="w-px h-7 bg-slate-200 mx-2 shrink-0" />

        <div className="flex items-center gap-2 flex-1 min-w-0 pl-1">
          <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center shrink-0 p-1">
            <img src="/assets/icons/streak-flame.png" alt="" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-slate-500 block leading-none whitespace-nowrap">
              연속 도전
            </span>
            <span className="text-sm font-black text-slate-900 font-mono leading-tight block truncate">
              {streakDays}일째
            </span>
          </div>
        </div>
      </section>

      {/* 4. 난이도 선택 3단 카드: 초급 / 중급 / 고급 (Fixed card height 88px) */}
      <section aria-label="낱말퀴즈 난이도 설정" className="space-y-1">
        <div className="flex items-center justify-between px-0.5 h-5">
          <h3 className="text-[11.5px] font-black text-slate-700 leading-none truncate">
            {activeCatMeta.name} 난이도 선택 · 10단계 240관문
          </h3>
          <span className="text-[10.5px] font-bold text-sky-700 leading-none whitespace-nowrap shrink-0">
            현재 Lv.{activeLevel}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              onSelectDifficultyTier(1);
            }}
            className={`h-[86px] text-left rounded-xl p-2 border transition cursor-pointer active:scale-95 overflow-hidden flex flex-col justify-between ${
              activeLevel <= 3
                ? 'bg-emerald-50 border-emerald-400 ring-1 ring-emerald-300 shadow-2xs'
                : 'bg-emerald-50/50 border-emerald-200/80 hover:border-emerald-300'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-100/90 flex items-center justify-center p-1 shrink-0">
                <img src="/assets/icons/tier-beginner.png" alt="초급" className="w-full h-full object-contain" />
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-black text-slate-900 leading-none whitespace-nowrap">초급</div>
                <div className="text-[10px] font-bold text-slate-600 leading-none mt-1 whitespace-nowrap">10단어</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <div className="flex-1 h-1.5 bg-emerald-200/70 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.max(8, beginnerPct)}%` }} />
              </div>
              <span className="text-[10px] font-black text-emerald-700 font-mono leading-none shrink-0">{beginnerPct}%</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              onSelectDifficultyTier(4);
            }}
            className={`h-[86px] text-left rounded-xl p-2 border transition cursor-pointer active:scale-95 overflow-hidden flex flex-col justify-between ${
              activeLevel >= 4 && activeLevel <= 7
                ? 'bg-sky-50 border-sky-400 ring-1 ring-sky-300 shadow-2xs'
                : 'bg-sky-50/50 border-sky-200/80 hover:border-sky-300'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <div className="w-7 h-7 rounded-lg bg-sky-100/90 flex items-center justify-center p-1 shrink-0">
                <img src="/assets/icons/tier-intermediate.png" alt="중급" className="w-full h-full object-contain" />
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-black text-slate-900 leading-none whitespace-nowrap">중급</div>
                <div className="text-[10px] font-bold text-slate-600 leading-none mt-1 whitespace-nowrap">15단어</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <div className="flex-1 h-1.5 bg-sky-200/70 rounded-full overflow-hidden">
                <div className="h-full bg-[#0288d1] rounded-full" style={{ width: `${Math.max(8, intermediatePct)}%` }} />
              </div>
              <span className="text-[10px] font-black text-sky-700 font-mono leading-none shrink-0">{intermediatePct}%</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              onSelectDifficultyTier(8);
            }}
            className={`h-[86px] text-left rounded-xl p-2 border transition cursor-pointer active:scale-95 overflow-hidden flex flex-col justify-between ${
              activeLevel >= 8
                ? 'bg-violet-50 border-violet-400 ring-1 ring-violet-300 shadow-2xs'
                : 'bg-violet-50/50 border-violet-200/80 hover:border-violet-300'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <div className="w-7 h-7 rounded-lg bg-violet-100/90 flex items-center justify-center p-1 shrink-0">
                <img src="/assets/icons/tier-advanced.png" alt="고급" className="w-full h-full object-contain" />
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-black text-slate-900 leading-none whitespace-nowrap">고급</div>
                <div className="text-[10px] font-bold text-slate-600 leading-none mt-1 whitespace-nowrap">20단어</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <div className="flex-1 h-1.5 bg-violet-200/70 rounded-full overflow-hidden">
                <div className="h-full bg-violet-600 rounded-full" style={{ width: `${Math.max(8, advancedPct)}%` }} />
              </div>
              <span className="text-[10px] font-black text-violet-700 font-mono leading-none shrink-0">{advancedPct}%</span>
            </div>
          </button>
        </div>
      </section>

      {/* 5. 오늘의 낱말퍼즐 (Fixed banner 62px + footer 34px) */}
      <section
        aria-label="오늘의 낱말퍼즐"
        onClick={() => {
          sounds.playKey();
          onOpenDailyChallenge();
        }}
        className="w-full rounded-xl overflow-hidden border border-sky-200/90 bg-white shadow-2xs hover:shadow-xs transition cursor-pointer group"
      >
        <div className="h-[62px] bg-gradient-to-r from-[#0277bd] via-[#039be5] to-[#26c6da] px-3 text-white flex items-center justify-between gap-2 overflow-hidden">
          <div className="min-w-0">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] font-black leading-none whitespace-nowrap">
              🔥 {streakDays}일 연속
            </span>
            <h3 className="text-[15px] font-black tracking-tight mt-1 leading-none truncate whitespace-nowrap">
              오늘의 낱말퍼즐
            </h3>
          </div>
          <img
            src="/assets/icons/daily-puzzle-board.png"
            alt="오늘의 퍼즐 보드"
            className="w-12 h-12 object-contain drop-shadow-sm transform rotate-6 shrink-0"
          />
        </div>

        <div className="h-[34px] px-3 bg-white flex items-center justify-between gap-2 overflow-hidden">
          <span className="text-[11px] font-bold text-slate-700 truncate whitespace-nowrap">
            {isTodayCompleted ? '오늘의 도전 완료! 보상 지급됨 🎉' : `${todayKST} 도전 완료시 힌트 보상 🎁`}
          </span>
          {isTodayCompleted ? (
            <span className="h-6 inline-flex items-center gap-1 px-2.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-black shrink-0 whitespace-nowrap leading-none">
              <CheckCircle2 className="w-3 h-3" />
              <span>완료</span>
            </span>
          ) : (
            <span className="h-6 inline-flex items-center px-3 rounded-full bg-[#0288d1] group-hover:bg-[#0277bd] text-white text-[11px] font-black transition shrink-0 whitespace-nowrap leading-none">
              도전하기
            </span>
          )}
        </div>
      </section>

      {/* 6. 오답노트 복습 퀴즈 (Fixed banner 62px + footer 34px) */}
      <section
        aria-label="오답노트 복습 퀴즈"
        onClick={() => {
          sounds.playKey();
          onOpenWrongWordsReview();
        }}
        className="w-full rounded-xl overflow-hidden border border-amber-200/90 bg-white shadow-2xs hover:shadow-xs transition cursor-pointer group"
      >
        <div className="h-[62px] bg-gradient-to-r from-[#d99326] via-[#e9b341] to-[#f4cc6a] px-3 text-white flex items-center justify-between gap-2 overflow-hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/assets/icons/review-notebook.png"
              alt="오답노트"
              className="w-10 h-10 object-contain drop-shadow-xs shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-[15px] font-black tracking-tight leading-none text-white truncate whitespace-nowrap">
                  오답노트 복습 퀴즈
                </h3>
                {wrongWordsCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9.5px] font-black leading-none shrink-0 whitespace-nowrap">
                    {wrongWordsCount}
                  </span>
                )}
              </div>
              <p className="text-[10.5px] text-amber-50 font-bold mt-1 leading-none truncate whitespace-nowrap">
                틀렸거나 힌트를 쓴 단어를 집중 복습
              </p>
            </div>
          </div>

          <img
            src="/assets/icons/review-trophy.png"
            alt="복습 트로피"
            className="w-10 h-10 object-contain drop-shadow-xs shrink-0"
          />
        </div>

        <div className="h-[34px] px-3 bg-white flex items-center justify-between gap-2 overflow-hidden">
          <span className="text-[11px] font-bold text-slate-700 truncate whitespace-nowrap">
            틀린 단어 다시 풀고 실력 업!
          </span>
          <span className="h-6 inline-flex items-center gap-0.5 px-3 rounded-full bg-amber-500 group-hover:bg-amber-600 text-white text-[11px] font-black transition shrink-0 whitespace-nowrap leading-none">
            <span>복습하기</span>
            <ChevronRight className="w-3 h-3" />
          </span>
        </div>
      </section>

      {/* 7. Invite & Share Card (Compact) */}
      <section aria-label="친구에게 앱 공유하기">
        <button
          type="button"
          onClick={handleShareClick}
          className="w-full h-9 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition cursor-pointer whitespace-nowrap leading-none"
        >
          <Share2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
          <span>{copied ? '링크가 복사되었습니다!' : '친구에게 앱 공유하기'}</span>
        </button>
      </section>

      {/* 8. Featured Knowledge Column (Rich Editorial Content for AdSense & Learning) */}
      <article
        aria-label="오늘의 추천 지식 칼럼"
        className="w-full bg-white rounded-xl p-3 border border-slate-200/90 shadow-2xs space-y-2 text-slate-800"
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <GraduationCap className="w-4 h-4 text-[#0288d1] shrink-0" />
            <span className="text-xs font-black text-[#0288d1] truncate">
              {activeCatMeta.name} 심층 지식 칼럼
            </span>
          </div>
          <a
            href={`/articles/${featuredSlug}.html`}
            className="text-[11px] font-bold text-sky-700 hover:underline inline-flex items-center gap-0.5 shrink-0 whitespace-nowrap"
          >
            <span>전체 보기</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div>
          <h3 className="text-sm font-black text-slate-900 leading-snug">
            {featuredArticle.title}
          </h3>
          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
            {featuredArticle.summary}
          </p>
        </div>

        <div className="space-y-1.5">
          {featuredArticle.sections.slice(0, 2).map((sec) => (
            <div key={sec.heading} className="bg-slate-50/80 rounded-lg p-2.5 border border-slate-100">
              <h4 className="text-xs font-black text-slate-800 mb-0.5">{sec.heading}</h4>
              <p className="text-[11.5px] text-slate-600 leading-relaxed">{sec.content}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {featuredArticle.keyGlossary.slice(0, 4).map((g) => (
            <div key={g.term} className="p-2 rounded-lg bg-sky-50/50 border border-sky-100">
              <div className="text-xs font-black text-sky-900">{g.term}</div>
              <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{g.definition}</p>
            </div>
          ))}
        </div>

        <div className="pt-0.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              sounds.playKey();
              onNavigateTab('KNOWLEDGE');
            }}
            className="text-[11.5px] font-black text-sky-700 hover:underline cursor-pointer whitespace-nowrap"
          >
            지식백과 탭에서 더 보기 →
          </button>
          <a
            href={`/articles/${featuredSlug}.html`}
            className="h-7 inline-flex items-center px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-black transition whitespace-nowrap"
          >
            어휘 30선 &amp; 전문 읽기
          </a>
        </div>
      </article>

      {/* 9. 8대 지식 영역 백과 아카이브 */}
      <section
        aria-label="8대 지식 영역 심층 학습 백과"
        className="w-full bg-white rounded-xl p-3 border border-slate-200/90 shadow-2xs space-y-2"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
          <h3 className="text-xs font-black text-slate-800">
            8대 지식 영역별 교양 백과 (2,480개 어휘)
          </h3>
          <span className="text-[10.5px] text-slate-500 font-bold whitespace-nowrap">국립국어원 표준 기준</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {CATEGORIES_REGISTRY.map((cat) => {
            const art = KNOWLEDGE_ARTICLES[cat.id];
            const slug = CATEGORY_ARTICLE_SLUGS[cat.id];
            return (
              <a
                key={cat.id}
                href={`/articles/${slug}.html`}
                className="block p-2 rounded-lg bg-slate-50 hover:bg-sky-50/70 border border-slate-200/80 hover:border-sky-300 transition group"
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-black text-slate-900 group-hover:text-sky-700 flex items-center gap-1 truncate">
                    <img src={cat.iconImage} alt="" className="w-3.5 h-3.5 object-contain shrink-0" />
                    <span className="truncate">{cat.name} · {art.title}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600 shrink-0" />
                </div>
                <p className="text-[11px] text-slate-600 leading-snug line-clamp-2">
                  {art.summary}
                </p>
              </a>
            );
          })}
        </div>
      </section>

      {/* 10. Learning Guide & FAQ */}
      <section
        aria-label="이용 안내 및 자주 묻는 질문"
        className="w-full bg-white rounded-xl p-3 border border-slate-200/90 shadow-2xs space-y-2"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
          <h3 className="text-xs font-black text-slate-800 flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-[#0288d1] shrink-0" />
            <span>낱말퍼즐 학습 가이드 &amp; 자주 묻는 질문</span>
          </h3>
          <a href="/guide.html" className="text-[11px] font-bold text-sky-700 hover:underline whitespace-nowrap">
            전체 가이드 →
          </a>
        </div>

        <div className="space-y-1.5 text-[11.5px] text-slate-600 leading-relaxed">
          <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
            <h4 className="font-black text-slate-800 mb-0.5">
              Q. 초급·중급·고급 난이도는 어떻게 구성되어 있나요?
            </h4>
            <p>
              Level 1~3(초급)은 8×8 격자에서 판당 10단어, Level 4~7(중급)은 10×10 격자에서 15단어, Level 8~10(고급)은 12×12 격자에서 20단어가 출제되어 총 240개 관문을 단계별로 정복할 수 있습니다.
            </p>
          </div>
          <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
            <h4 className="font-black text-slate-800 mb-0.5">
              Q. 가로·세로가 겹치는 칸에서는 어떻게 힌트를 바꾸나요?
            </h4>
            <p>
              같은 칸에서 가로·세로 단어가 함께 시작하거나 교차할 때는 해당 칸을 한 번 더 누르거나 상단 힌트 카드의 [가로] / [세로] 버튼을 눌러 힌트와 입력 방향을 즉시 전환할 수 있습니다.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};
