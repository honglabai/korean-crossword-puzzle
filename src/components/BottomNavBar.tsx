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
      className="fixed bottom-0 left-0 right-0 z-40 h-[48px] bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-1px_8px_rgba(15,23,42,0.06)] safe-area-bottom"
    >
      <div className="max-w-lg mx-auto h-full flex items-center justify-around px-0.5 gap-0.5">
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
              className={`flex-1 h-full flex flex-col items-center justify-center relative cursor-pointer overflow-hidden rounded-[3px] ${
                isActive
                  ? 'text-[#0288d1] font-black bg-sky-50/50'
                  : 'text-slate-500 hover:text-slate-800 font-bold'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 left-2 right-2 h-[2.5px] bg-[#0288d1]" />
              )}

              <div className="relative flex items-center justify-center">
                <Icon
                  className={`w-[18px] h-[18px] ${
                    isActive ? 'text-[#0288d1] stroke-[2.5]' : 'text-slate-500 stroke-[1.9]'
                  }`}
                />
                {tab.badge && (
                  <span className="absolute -top-1 -right-2 min-w-[14px] h-[14px] px-0.5 rounded-[2px] bg-amber-500 text-white text-[9px] font-black flex items-center justify-center leading-none">
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </span>
                )}
              </div>

              <span className="text-[10px] leading-none mt-1 tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
