import React from 'react';
import { Sun, Moon, Settings, User } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

interface HeaderProps {
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => {
  const { profile, darkMode, toggleDarkMode, setActiveTab } = useAppStore();

  return (
    <header className="sticky top-0 z-40 bg-forest-800 dark:bg-forest-900 text-white shadow-md border-b border-forest-700/60">
      <div className="max-w-5xl mx-auto px-4 h-16 grid grid-cols-3 items-center">
        {/* Bagian Kiri: Nama Pengguna */}
        <button
          onClick={() => setActiveTab('profil')}
          className="flex items-center gap-2 justify-self-start text-left group focus:outline-none"
          title="Lihat Profil"
        >
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="w-8 h-8 rounded-full object-cover border border-forest-100/50"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-forest-600 flex items-center justify-center border border-forest-100/30">
              <User className="w-4 h-4 text-forest-100" />
            </div>
          )}
          <span className="text-xs sm:text-sm font-semibold text-forest-100 group-hover:text-white truncate max-w-[90px] sm:max-w-[140px]">
            {profile.name || 'Pelajar'}
          </span>
        </button>

        {/* Bagian Tengah: Judul Utama Nation Study */}
        <div className="justify-self-center text-center">
          <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight text-white drop-shadow-sm select-none">
            Nation Study
          </h1>
        </div>

        {/* Bagian Kanan: Gelap-Terang & Pengaturan */}
        <div className="justify-self-end flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={toggleDarkMode}
            aria-label="Ubah Tema Gelap atau Terang"
            className="p-2 rounded-xl bg-forest-700/70 hover:bg-forest-600 text-forest-100 hover:text-white transition"
            title={darkMode ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
          >
            {darkMode ? <Sun className="w-4 h-4 sm:w-5 sm:h-5" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
          <button
            onClick={onOpenSettings}
            aria-label="Pengaturan"
            className="p-2 rounded-xl bg-forest-700/70 hover:bg-forest-600 text-forest-100 hover:text-white transition"
            title="Pengaturan"
          >
            <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
