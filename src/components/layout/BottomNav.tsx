import React from 'react';
import { BookOpen, Home, UserCircle } from 'lucide-react';
import { NavTab, useAppStore } from '../../store/useAppStore';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = useAppStore();

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'belajar',
      label: 'Belajar',
      icon: <BookOpen className="w-5 h-5 sm:w-6 sm:h-6" />,
    },
    {
      id: 'beranda',
      label: 'Beranda',
      icon: <Home className="w-5 h-5 sm:w-6 sm:h-6" />,
    },
    {
      id: 'profil',
      label: 'Profil',
      icon: <UserCircle className="w-5 h-5 sm:w-6 sm:h-6" />,
    },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-forest-800 dark:bg-forest-900 border-t border-forest-700/70 shadow-lg">
      <div className="max-w-5xl mx-auto px-6 h-16 grid grid-cols-3 items-center">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition ${
                isActive
                  ? 'text-white font-bold bg-forest-700/80 scale-105'
                  : 'text-forest-100/75 hover:text-white'
              }`}
            >
              {item.icon}
              <span className="text-[11px] sm:text-xs tracking-wide">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
