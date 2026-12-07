import React from 'react';
import { useAppStore } from '../../store/useAppStore';

export const MarqueeBar: React.FC = () => {
  const { settings } = useAppStore();

  return (
    <div
      className="marquee-wrapper overflow-hidden bg-forest-900 dark:bg-forest-950 text-forest-100 border-b border-forest-700/60 py-1.5 select-none"
      style={{ '--marquee-duration': `${settings.marqueeSpeed}s` } as React.CSSProperties}
    >
      <div className="animate-marquee-right text-xs sm:text-sm font-medium tracking-wide">
        <span className="px-8">{settings.marqueeText}</span>
        <span className="px-8">{settings.marqueeText}</span>
      </div>
    </div>
  );
};
