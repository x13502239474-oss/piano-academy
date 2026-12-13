import React from 'react';
import { BookOpen, Home, Music2, Piano, User } from 'lucide-react';
import type { NavTab } from '../../types';

interface BottomNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  dark?: boolean;
}

const ITEMS: { id: NavTab; label: string; Icon: React.FC<{ size?: number; strokeWidth?: number }> }[] = [
  { id: 'home', label: '首页', Icon: Home },
  { id: 'learn', label: '学习', Icon: BookOpen },
  { id: 'piano', label: '钢琴', Icon: Piano },
  { id: 'songs', label: '曲目', Icon: Music2 },
  { id: 'profile', label: '我的', Icon: User },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelect, dark = false }) => {
  return (
    <nav className={`bottom-nav ${dark ? 'dark' : ''}`} aria-label="主导航">
      <div className="bottom-nav-inner">
        {ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              className={`bottom-nav-item ${active ? 'active' : ''}`}
              onClick={() => onSelect(id)}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={20} strokeWidth={active ? 2.2 : 1.75} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
