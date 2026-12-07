import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useAppStore } from './store/useAppStore';
import { Header } from './components/layout/Header';
import { MarqueeBar } from './components/layout/MarqueeBar';
import { BottomNav } from './components/layout/BottomNav';
import { Footer } from './components/layout/Footer';

export function App() {
  const { activeTab, darkMode, settings, updateSettings } = useAppStore();
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <div className="min-h-screen flex flex-col bg-forest-50 dark:bg-forest-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Header Atas & Teks Berjalan */}
      <Header onOpenSettings={() => setSettingsOpen(true)} />
      <MarqueeBar />

      {/* Konten Utama Dinamis (Akan diisi Halaman lengkap pada Bagian 2) */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 pt-6">
        {activeTab === 'belajar' && (
          <div className="p-6 rounded-2xl bg-white dark:bg-forest-900/60 border border-forest-600/20">
            <h2 className="text-xl font-bold text-forest-800 dark:text-forest-100">
              Ruang Belajar (Siap diisi di Bagian 2)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Tombol + untuk membuat folder "New Study" dari PDF, Foto, atau Copy-Paste akan dipasang di sini.
            </p>
          </div>
        )}

        {activeTab === 'beranda' && (
          <div className="p-6 rounded-2xl bg-white dark:bg-forest-900/60 border border-forest-600/20">
            <h2 className="text-xl font-bold text-forest-800 dark:text-forest-100">
              Beranda Nation Study (Siap diisi di Bagian 2)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Halaman pengenalan platform dan statistik belajar akan tampil di sini.
            </p>
          </div>
        )}

        {activeTab === 'profil' && (
          <div className="p-6 rounded-2xl bg-white dark:bg-forest-900/60 border border-forest-600/20">
            <h2 className="text-xl font-bold text-forest-800 dark:text-forest-100">
              Profil Pengguna (Siap diisi di Bagian 2)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Pengaturan foto profil, nama, dan bio singkat akan tampil di sini.
            </p>
          </div>
        )}
      </main>

      {/* Footer & Navigasi Bawah */}
      <Footer />
      <BottomNav />

      {/* Modal Pengaturan */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-forest-900 border border-forest-600/30 p-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-forest-700">
              <h3 className="text-lg font-bold text-forest-800 dark:text-white">
                Pengaturan Nation Study
              </h3>
              <button
                onClick={() => setSettingsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-forest-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 mt-4 text-sm">
              <div>
                <label className="block font-semibold mb-1">Teks Berjalan (Marquee)</label>
                <input
                  type="text"
                  value={settings.marqueeText}
                  onChange={(e) => updateSettings({ marqueeText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-forest-700 bg-transparent"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  Kecepatan Teks Berjalan ({settings.marqueeSpeed} detik)
                </label>
                <input
                  type="range"
                  min={10}
                  max={45}
                  value={settings.marqueeSpeed}
                  onChange={(e) => updateSettings({ marqueeSpeed: Number(e.target.value) })}
                  className="w-full accent-forest-700"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  Custom Gemini API Key (Opsional)
                </label>
                <input
                  type="password"
                  placeholder="Biarkan kosong jika memakai server default"
                  value={settings.customApiKey}
                  onChange={(e) => updateSettings({ customApiKey: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-forest-700 bg-transparent"
                />
              </div>
            </div>

            <button
              onClick={() => setSettingsOpen(false)}
              className="mt-6 w-full py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-white font-semibold transition"
            >
              Simpan & Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

