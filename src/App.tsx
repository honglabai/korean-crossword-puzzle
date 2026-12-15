import { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import { BoardData, CategoryId } from './types/puzzle';
import { ThemeId, THEMES } from './types/theme';
import { WorkbookHeader } from './components/WorkbookHeader';
import { BottomNavBar, TabType } from './components/BottomNavBar';
import { PolicyTab } from './components/LegalPolicyModal';
import { SiteFooter } from './components/SiteFooter';
import { AdBannerSlot } from './components/AdBannerSlot';
import { usePWAInstall } from './utils/usePWAInstall';
import { HomeScreen } from './features/home/HomeScreen';
import {
  loadUserSaveData,
  saveUserSaveData,
  processDailyAttendance,
  isCategoryMasterEligible,
  clearActiveGame,
  getKSTDateString,
  ALL_CATEGORIES,
} from './services/storageService';
import { getDailyBoard } from './services/dailyService';
import { UserSaveData, FontSizeSetting } from './types/progress';
import { KnowledgeSubTab } from './features/learning/KnowledgeHubView';
import { BarChart3, Settings } from 'lucide-react';
import { sounds } from './utils/audio';

// Code-split tabs and modals loaded lazily on demand
const ChallengeView = lazy(() =>
  import('./features/challenge/ChallengeView').then((m) => ({ default: m.ChallengeView }))
);
const KnowledgeHubView = lazy(() =>
  import('./features/learning/KnowledgeHubView').then((m) => ({ default: m.KnowledgeHubView }))
);
const RecordsView = lazy(() =>
  import('./components/RecordsView').then((m) => ({ default: m.RecordsView }))
);
const MyPageView = lazy(() =>
  import('./components/MyPageView').then((m) => ({ default: m.MyPageView }))
);
const DailyChallengeModal = lazy(() =>
  import('./features/daily/DailyChallengeModal').then((m) => ({ default: m.DailyChallengeModal }))
);
const AchievementsModal = lazy(() =>
  import('./features/achievements/AchievementsModal').then((m) => ({ default: m.AchievementsModal }))
);
const MasterCertificate = lazy(() =>
  import('./components/MasterCertificate').then((m) => ({ default: m.MasterCertificate }))
);
const CategorySelectorModal = lazy(() =>
  import('./components/CategorySelectorModal').then((m) => ({ default: m.CategorySelectorModal }))
);
const LegalPolicyModal = lazy(() =>
  import('./components/LegalPolicyModal').then((m) => ({ default: m.LegalPolicyModal }))
);
const InstallAppModal = lazy(() =>
  import('./components/InstallAppModal').then((m) => ({ default: m.InstallAppModal }))
);

const getInitialCategory = (): CategoryId => {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category')?.toUpperCase();
    if (cat) {
      const normalized = cat.replace('-', '_');
      const found = ALL_CATEGORIES.find(
        (c) => c === normalized || c.replace('_', '') === normalized.replace('_', '')
      );
      if (found) return found;
    }
    const hash = window.location.hash.toLowerCase();
    for (const c of ALL_CATEGORIES) {
      if (hash.includes(c.toLowerCase().replace('_', '')) || hash.includes(c.toLowerCase())) {
        return c;
      }
    }
  }
  try {
    const loaded = loadUserSaveData();
    if (loaded && loaded.selectedCategory) {
      return loaded.selectedCategory;
    }
  } catch {}
  return 'POLITICS';
};

const getInitialTab = (): TabType => {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab')?.toUpperCase();
    const VALID_TABS: TabType[] = ['HOME', 'CHALLENGE', 'KNOWLEDGE', 'MY'];
    if (tabParam && VALID_TABS.includes(tabParam as TabType)) {
      return tabParam as TabType;
    }
    if (tabParam === 'MYPAGE' || tabParam === 'SETTINGS' || tabParam === 'RECORDS') return 'MY';
    if (tabParam === 'WORDBOOK') return 'KNOWLEDGE';

    const hash = window.location.hash.toLowerCase();
    if (hash.includes('knowledge') || hash.includes('wordbook')) return 'KNOWLEDGE';
    if (hash.includes('record') || hash.includes('mypage') || hash.includes('setting')) return 'MY';
    if (hash.includes('challenge') || hash.includes('play')) return 'CHALLENGE';
  }
  return 'HOME';
};

export function App() {
  // Persistent User Save Data State
  const [saveData, setSaveData] = useState<UserSaveData>(() => {
    const loaded = loadUserSaveData();
    const initCat = getInitialCategory();
    if (initCat && initCat !== loaded.selectedCategory) {
      loaded.selectedCategory = initCat;
    }
    const { data: updated } = processDailyAttendance(loaded);
    return updated;
  });

  const selectedCategory = saveData.selectedCategory;
  const currentCatProgress = saveData.categoryProgress[selectedCategory] || {
    currentLevel: 1,
    clearCountInLevel: 0,
    levelClears: {},
    maxUnlockedLevel: 1,
    isTested: false,
    totalClearedBoards: 0,
  };

  const currentLevel = currentCatProgress.currentLevel;
  const clearCountInLevel = currentCatProgress.clearCountInLevel || 0;
  const maxUnlockedLevel = currentCatProgress.maxUnlockedLevel;
  const boardRecords = saveData.records;
  const solvedWordTerms = useMemo(() => new Set(saveData.solvedWordTerms), [saveData.solvedWordTerms]);

  // Active Tab & Sub-tabs
  const [activeTab, setActiveTab] = useState<TabType>(getInitialTab);
  const [knowledgeSubTab, setKnowledgeSubTab] = useState<KnowledgeSubTab>('ARTICLES');
  const [mySubTab, setMySubTab] = useState<'RECORDS' | 'SETTINGS'>('RECORDS');

  const todayKST = getKSTDateString();
  const isTodayCompleted = Boolean(saveData.dailyChallenge?.completedDates?.includes(todayKST));
  const wrongWordsCount = useMemo(
    () => saveData.wrongWords?.filter((w) => !w.mastered).length || 0,
    [saveData.wrongWords]
  );

  // Custom Daily Board
  const [customDailyBoard, setCustomDailyBoard] = useState<BoardData | null>(null);

  // Timer state for Header
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Global Modals state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState<boolean>(false);
  const [isDailyModalOpen, setIsDailyModalOpen] = useState<boolean>(false);
  const [isAchievementsModalOpen, setIsAchievementsModalOpen] = useState<boolean>(false);
  const [isCertificateOpen, setIsCertificateOpen] = useState<boolean>(false);
  const [certificateCategory, setCertificateCategory] = useState<CategoryId>(selectedCategory);
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState<boolean>(false);
  const [policyModalTab, setPolicyModalTab] = useState<PolicyTab>('PRIVACY');
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);

  // Audio mute
  const [isMuted, setIsMuted] = useState<boolean>(() => saveData.settings.isMuted);
  useEffect(() => {
    sounds.isMuted = isMuted;
  }, [isMuted]);

  const pwa = usePWAInstall();

  // Category switch
  const handleSelectCategory = useCallback(
    (cat: CategoryId) => {
      sounds.playKey();
      setCustomDailyBoard(null);
      setSaveData((prev) => {
        const next = { ...prev, selectedCategory: cat };
        saveUserSaveData(next);
        return next;
      });
    },
    []
  );

  const handleUpdateSaveData = useCallback((updater: (prev: UserSaveData) => UserSaveData) => {
    setSaveData((prev) => {
      const next = updater(prev);
      saveUserSaveData(next);
      return next;
    });
  }, []);

  const handleResumeGame = useCallback(
    (cat: CategoryId) => {
      sounds.playKey();
      handleSelectCategory(cat);
      setActiveTab('CHALLENGE');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [handleSelectCategory]
  );

  // Jump straight to a difficulty tier (초급=1, 중급=4, 고급=8)
  const handleSelectDifficultyTier = useCallback(
    (targetLevel: number) => {
      sounds.playKey();
      setCustomDailyBoard(null);
      clearActiveGame(selectedCategory);
      setSaveData((prev) => {
        const catProg = prev.categoryProgress[selectedCategory] || {
          currentLevel: 1,
          clearCountInLevel: 0,
          levelClears: {},
          maxUnlockedLevel: 1,
          isTested: false,
          totalClearedBoards: 0,
        };
        const nextActiveGames = { ...prev.activeGames };
        delete nextActiveGames[selectedCategory];
        const next: UserSaveData = {
          ...prev,
          activeGames: nextActiveGames,
          categoryProgress: {
            ...prev.categoryProgress,
            [selectedCategory]: {
              ...catProg,
              currentLevel: targetLevel,
              maxUnlockedLevel: Math.max(catProg.maxUnlockedLevel, targetLevel),
              clearCountInLevel: catProg.levelClears?.[targetLevel] || 0,
            },
          },
        };
        saveUserSaveData(next);
        return next;
      });
      setActiveTab('CHALLENGE');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [selectedCategory]
  );

  const handleStartDailyChallenge = useCallback(() => {
    sounds.playKey();
    setIsDailyModalOpen(false);
    const daily = getDailyBoard();
    setCustomDailyBoard(daily);
    setActiveTab('CHALLENGE');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenCertificate = useCallback((cat: CategoryId) => {
    sounds.playKey();
    setCertificateCategory(cat);
    setIsCertificateOpen(true);
  }, []);

  const handleOpenPolicy = useCallback((tab: PolicyTab) => {
    sounds.playKey();
    setPolicyModalTab(tab);
    setIsPolicyModalOpen(true);
  }, []);

  const handleChangeFontSize = useCallback((size: FontSizeSetting) => {
    sounds.playKey();
    handleUpdateSaveData((prev) => ({
      ...prev,
      settings: { ...prev.settings, fontSize: size },
    }));
  }, [handleUpdateSaveData]);

  const handleToggleHighContrast = useCallback(() => {
    sounds.playKey();
    handleUpdateSaveData((prev) => ({
      ...prev,
      settings: { ...prev.settings, highContrast: !prev.settings.highContrast },
    }));
  }, [handleUpdateSaveData]);

  const handleResetProgress = useCallback(() => {
    if (!window.confirm('모든 학습 진도와 기록을 초기화하시겠습니까? (이 작업은 되돌릴 수 없습니다)')) {
      return;
    }
    localStorage.clear();
    const refreshed = loadUserSaveData();
    setSaveData(refreshed);
    setCustomDailyBoard(null);
  }, []);

  const handleClaimAchievementReward = useCallback(
    (achievementId: string) => {
      sounds.playKey();
      handleUpdateSaveData((prev) => {
        const ach = prev.achievements.find((a) => a.id === achievementId);
        if (!ach || ach.rewardClaimed) return prev;

        const nextAchievements = prev.achievements.map((a) =>
          a.id === achievementId ? { ...a, rewardClaimed: true } : a
        );

        return {
          ...prev,
          hintBalance: prev.hintBalance + ach.rewardHints,
          achievements: nextAchievements,
        };
      });
    },
    [handleUpdateSaveData]
  );

  const certEligibility = useMemo(() => {
    const prog = saveData.categoryProgress[certificateCategory] || {
      currentLevel: 1,
      maxUnlockedLevel: 1,
      levelClears: {},
      totalClearedBoards: 0,
      isMasterCompleted: false,
    };
    return isCategoryMasterEligible(certificateCategory, prog);
  }, [saveData.categoryProgress, certificateCategory]);

  const fontScaleClass =
    saveData.settings.fontSize === 'huge'
      ? 'text-lg leading-relaxed'
      : saveData.settings.fontSize === 'large'
      ? 'text-base leading-normal'
      : 'text-sm';

  return (
    <div
      className={`min-h-screen bg-slate-50 text-slate-800 transition-colors duration-200 select-none ${
        saveData.settings.highContrast ? 'contrast-125 grayscale-[20%]' : ''
      } ${fontScaleClass}`}
    >
      <div className="w-full">
        {/* Top Header */}
        <WorkbookHeader
          currentLevel={currentLevel}
          clearCountInLevel={clearCountInLevel}
          selectedCategory={selectedCategory}
          elapsedSeconds={elapsedSeconds}
          isTimerRunning={isTimerRunning}
          isCompactChallenge={activeTab === 'CHALLENGE'}
          hasUnreadDaily={!isTodayCompleted}
          onOpenTest={() => {
            setActiveTab('CHALLENGE');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenCategoryModal={() => setIsCategoryModalOpen(true)}
          onOpenInstallModal={() => setIsInstallModalOpen(true)}
          onShareApp={() => {}}
          onOpenDailyChallenge={() => setIsDailyModalOpen(true)}
          onOpenSettings={() => {
            setMySubTab('SETTINGS');
            setActiveTab('MY');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onGoHome={() => {
            setActiveTab('HOME');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        {/* TAB 1: HOME */}
        {activeTab === 'HOME' && (
          <HomeScreen
            saveData={saveData}
            onSelectCategory={(cat) => {
              handleSelectCategory(cat);
              setActiveTab('CHALLENGE');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectDifficultyTier={handleSelectDifficultyTier}
            onResumeGame={(cat) => handleResumeGame(cat)}
            onOpenDailyChallenge={() => setIsDailyModalOpen(true)}
            onOpenWrongWordsReview={() => {
              setKnowledgeSubTab('WRONG_WORDS');
              setActiveTab('KNOWLEDGE');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateTab={(tab) => {
              if (tab === 'KNOWLEDGE') setKnowledgeSubTab('ARTICLES');
              if (tab === 'MY') setMySubTab('RECORDS');
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onShareApp={() => {}}
          />
        )}

        {/* TAB 2: CHALLENGE */}
        {activeTab === 'CHALLENGE' && (
          <Suspense fallback={<div className="p-8 text-center text-slate-600 font-bold">퍼즐을 불러오는 중입니다...</div>}>
            <ChallengeView
              saveData={saveData}
              selectedCategory={selectedCategory}
              onUpdateSaveData={handleUpdateSaveData}
              onSelectCategory={handleSelectCategory}
              onOpenCertificate={handleOpenCertificate}
              fontSize={saveData.settings.fontSize}
              userThemeId={(saveData.settings.themeId as ThemeId) || 'classic'}
              customDailyBoard={customDailyBoard}
              onClearCustomDailyBoard={() => setCustomDailyBoard(null)}
              onTimerTick={(sec, running) => {
                setElapsedSeconds(sec);
                setIsTimerRunning(running);
              }}
            />
          </Suspense>
        )}

        {/* TAB 3: KNOWLEDGE */}
        {activeTab === 'KNOWLEDGE' && (
          <Suspense fallback={<div className="p-8 text-center text-slate-600 font-bold">지식 백과를 불러오는 중입니다...</div>}>
            <KnowledgeHubView
              selectedCategory={selectedCategory}
              maxUnlockedLevel={maxUnlockedLevel}
              solvedWordTerms={solvedWordTerms}
              onSelectCategory={handleSelectCategory}
              wrongWords={saveData.wrongWords}
              initialSubTab={knowledgeSubTab}
              onMarkMastered={(term) => {
                handleUpdateSaveData((prev) => ({
                  ...prev,
                  wrongWords: prev.wrongWords.map((w) =>
                    w.term === term ? { ...w, mastered: !w.mastered } : w
                  ),
                }));
              }}
              onClearMistake={(term) => {
                handleUpdateSaveData((prev) => ({
                  ...prev,
                  wrongWords: prev.wrongWords.filter((w) => w.term !== term),
                }));
              }}
            />
          </Suspense>
        )}

        {/* TAB 4: MY (Records & Settings unified under 4th tab matching Screenshot 1) */}
        {activeTab === 'MY' && (
          <div className="w-full max-w-xl mx-auto px-1 pt-[3px] pb-14">
            <div className="grid grid-cols-2 p-[2px] gap-[2px] bg-slate-200/80 rounded-[3px] w-full mb-[3px]">
              <button
                type="button"
                onClick={() => {
                  sounds.playKey();
                  setMySubTab('RECORDS');
                }}
                className={`h-8 px-2 rounded-[3px] text-xs font-black transition flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                  mySubTab === 'RECORDS'
                    ? 'bg-white text-[#0288d1] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>학습 기록 · 인증서</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.playKey();
                  setMySubTab('SETTINGS');
                }}
                className={`h-8 px-2 rounded-[3px] text-xs font-black transition flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                  mySubTab === 'SETTINGS'
                    ? 'bg-white text-[#0288d1] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span>환경 설정</span>
              </button>
            </div>

            {mySubTab === 'RECORDS' ? (
              <Suspense fallback={<div className="p-8 text-center text-slate-600 font-bold">학습 기록을 불러오는 중입니다...</div>}>
                <RecordsView
                  selectedCategory={selectedCategory}
                  categoryProgressMap={saveData.categoryProgress}
                  boardRecords={boardRecords}
                  onSelectCategory={handleSelectCategory}
                  onGoToPlay={() => {
                    setActiveTab('CHALLENGE');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onOpenCertificate={(cat) => handleOpenCertificate(cat)}
                />
              </Suspense>
            ) : (
              <Suspense fallback={<div className="p-8 text-center text-slate-600 font-bold">설정을 불러오는 중입니다...</div>}>
                <MyPageView
                  currentLevel={currentLevel}
                  maxUnlockedLevel={maxUnlockedLevel}
                  hintBalance={saveData.hintBalance}
                  currentTheme={THEMES[(saveData.settings.themeId as ThemeId)] || THEMES.classic}
                  isMuted={isMuted}
                  fontSize={saveData.settings.fontSize}
                  highContrast={saveData.settings.highContrast}
                  selectedCategory={selectedCategory}
                  categoryClears={currentCatProgress.levelClears}
                  totalClearedBoards={currentCatProgress.totalClearedBoards}
                  unlockedAchievementsCount={saveData.achievements.filter((a) => a.unlockedAt !== null).length}
                  totalAchievementsCount={saveData.achievements.length}
                  onSelectCategory={handleSelectCategory}
                  onSelectTheme={(themeId) => {
                    handleUpdateSaveData((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, themeId },
                    }));
                  }}
                  onToggleSound={() => {
                    const nextMuted = !isMuted;
                    sounds.isMuted = nextMuted;
                    setIsMuted(nextMuted);
                    handleUpdateSaveData((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, isMuted: nextMuted },
                    }));
                  }}
                  onChangeFontSize={handleChangeFontSize}
                  onToggleHighContrast={handleToggleHighContrast}
                  onOpenTest={() => {
                    setActiveTab('CHALLENGE');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onOpenAdModal={() => {
                    handleUpdateSaveData((prev) => ({
                      ...prev,
                      hintBalance: prev.hintBalance + 5,
                    }));
                  }}
                  onOpenCertificate={() => handleOpenCertificate(selectedCategory)}
                  onOpenAchievements={() => setIsAchievementsModalOpen(true)}
                  onOpenInstallModal={() => setIsInstallModalOpen(true)}
                  onOpenPolicy={handleOpenPolicy}
                  onResetProgress={handleResetProgress}
                  onDataRestored={() => {
                    const refreshed = loadUserSaveData();
                    setSaveData(refreshed);
                  }}
                />
              </Suspense>
            )}
          </div>
        )}

        {/* Google AdSense Responsive Banner Slot */}
        {activeTab !== 'KNOWLEDGE' && activeTab !== 'CHALLENGE' && (
          <AdBannerSlot slotId="crossword_bottom_banner" />
        )}

        {/* Global Footer with Policy Links (hidden during active puzzle screen for clean distraction-free viewport) */}
        {activeTab !== 'CHALLENGE' && <SiteFooter onOpenPolicy={handleOpenPolicy} />}
      </div>

      {/* Persistent Mobile Bottom Navigation Bar (4 Tabs matching Screenshot 1) */}
      <BottomNavBar
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (tab === 'KNOWLEDGE') setKnowledgeSubTab('ARTICLES');
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        unlockedLevel={maxUnlockedLevel}
        wrongWordsCount={wrongWordsCount}
      />

      {/* Lazily loaded modals with Suspense */}
      <Suspense fallback={null}>
        {/* Category Selector Modal */}
        {isCategoryModalOpen && (
          <CategorySelectorModal
            isOpen={isCategoryModalOpen}
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
            onClose={() => setIsCategoryModalOpen(false)}
          />
        )}

        {/* Master Certificate Modal */}
        {isCertificateOpen && (
          <MasterCertificate
            isOpen={isCertificateOpen}
            selectedCategory={certificateCategory}
            defaultUserName={saveData.nickname}
            isEligible={certEligibility.eligible}
            clearedBoards={certEligibility.clearedBoards}
            totalRequired={certEligibility.totalRequired}
            onClose={() => setIsCertificateOpen(false)}
            onContinueChallenge={() => {
              setIsCertificateOpen(false);
              handleSelectCategory(certificateCategory);
              setActiveTab('CHALLENGE');
            }}
          />
        )}

        {/* Daily Challenge Modal */}
        {isDailyModalOpen && (
          <DailyChallengeModal
            isOpen={isDailyModalOpen}
            onClose={() => setIsDailyModalOpen(false)}
            saveData={saveData}
            onStartDailyPuzzle={handleStartDailyChallenge}
          />
        )}

        {/* Achievements Modal */}
        {isAchievementsModalOpen && (
          <AchievementsModal
            isOpen={isAchievementsModalOpen}
            onClose={() => setIsAchievementsModalOpen(false)}
            achievements={saveData.achievements}
            onClaimReward={handleClaimAchievementReward}
          />
        )}

        {/* Legal Policies Modal */}
        {isPolicyModalOpen && (
          <LegalPolicyModal
            isOpen={isPolicyModalOpen}
            initialTab={policyModalTab}
            onClose={() => setIsPolicyModalOpen(false)}
          />
        )}

        {/* PWA App Install Modal */}
        {isInstallModalOpen && (
          <InstallAppModal
            isOpen={isInstallModalOpen}
            onClose={() => setIsInstallModalOpen(false)}
            onInstall={pwa.promptInstall}
            isIOS={pwa.isIOS}
            isInstalled={pwa.isInstalled}
          />
        )}
      </Suspense>
    </div>
  );
}

export default App;
