import React from 'react';
import { ChevronLeft } from 'lucide-react';

interface TopBarProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  dark?: boolean;
  wide?: boolean;
  rightSlot?: React.ReactNode;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  subtitle,
  showBack = false,
  onBack,
  dark = false,
  wide = false,
  rightSlot,
}) => {
  return (
    <header className={`topbar ${dark ? 'dark' : ''} ${wide ? 'wide' : ''}`}>
      <div className="topbar-inner">
        <div className="topbar-left">
          {showBack && onBack && (
            <button
              type="button"
              className="topbar-back"
              onClick={onBack}
              aria-label="返回上一页"
            >
              <ChevronLeft size={20} />
              <span>返回</span>
            </button>
          )}
          <div className="topbar-title-wrap">
            <div className="topbar-title">{title}</div>
            {subtitle && <div className="topbar-subtitle">{subtitle}</div>}
          </div>
        </div>
        {rightSlot && <div className="topbar-actions">{rightSlot}</div>}
      </div>
    </header>
  );
};
