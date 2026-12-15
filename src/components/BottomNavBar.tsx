import React from 'react';
import { Home, Puzzle, BookA, User } from 'lucide-react';
import { sounds } from '../utils/audio';

export type TabType = 'HOME' | 'CHALLENGE' | 'KNOWLEDGE' | 'MY';

interface BottomNavBarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  unlockedLevel: number;
  wrongWordsCount?: number;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeTab,
  onTabChange,
  wrongWordsCount = 0,
}) => {
  const tabs = [
    {
      id: 'HOME' as TabType,
      label: '홈',
      icon: Home,
    },
    {
      id: 'CHALLENGE' as TabType,
      label: '퍼즐',
      icon: Puzzle,
    },
    {
      id: 'KNOWLEDGE' as TabType,
      label: '지식백과',
      icon: BookA,
      badge: wrongWordsCount > 0 ? wrongWordsCount : undefined,
    },
    {
      id: 'MY' as TabType,
      label: '마이',
      icon: User,
    },
  ];

  return (
    <nav
      aria-label="하단 기본 메뉴"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-2px_12px_rgba(15,23,42,0.06)] safe-area-bottom"
    >
      <div className="max-w-lg mx-auto flex items-center justify-around py-1.5 px-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                sounds.playKey();
                onTabChange(tab.id);
              }}
              className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all duration-150 relative cursor-pointer ${
                isActive
                  ? 'text-[#0288d1] font-black'
                  : 'text-slate-500 hover:text-slate-800 font-bold'
              }`}
            >
              {isActive && (
                <span className="absolute -top-1.5 w-8 h-[3px] bg-[#0288d1] rounded-full" />
              )}

              <div className="relative p-1 rounded-xl">
                <Icon
                  className={`w-5 h-5 transition-transform ${
                    isActive ? 'text-[#0288d1] scale-110 stroke-[2.5]' : 'text-slate-500 stroke-[1.9]'
                  }`}
                />
                {tab.badge && (
                  <span className="absolute -top-0.5 -right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-amber-500 text-white text-[9px] font-black flex items-center justify-center shadow-2xs">
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </span>
                )}
              </div>

              <span className="text-[10.5px] leading-tight mt-0.5 tracking-tight">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
