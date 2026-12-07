import React from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  FolderKanban,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const HomePage: React.FC = () => {
  const { profile, folders, setActiveTab } = useAppStore();

  const totalFlashcards = folders.reduce(
    (acc, folder) => acc + folder.flashcards.length,
    0
  );

  return (
    <div className="space-y-6">
      {/* Banner Utama Pengenalan Web */}
      <section className="rounded-3xl bg-gradient-to-br from-forest-800 via-forest-800 to-forest-950 text-white p-6 sm:p-8 shadow-lg border border-forest-700/60">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-700/70 text-forest-100 text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Platform Belajar Cerdas • V.1</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
          Halo, {profile.name || 'Pelajar'}! Siap belajar lebih ringkas hari ini?
        </h2>

        <p className="text-sm sm:text-base text-forest-100/90 mt-3 max-w-2xl leading-relaxed">
          <strong>Nation Study</strong> membantu mengubah file <strong>PDF</strong>,{' '}
          <strong>Foto catatan</strong>, maupun <strong>teks materi</strong> menjadi
          Rangkuman, Flashcard, Mind-Map, Slide presentasi, Infografik, dan ruang tanya-jawab
          AI dalam satu folder terstruktur.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={() => setActiveTab('belajar')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-forest-900 font-bold text-sm hover:bg-forest-100 transition shadow"
          >
            <BookOpen className="w-4 h-4" />
            <span>Mulai Belajar Sekarang</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Ringkasan Statistik */}
      <section className="grid grid-cols-2 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-forest-900/70 border border-forest-600/20 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-forest-100 dark:bg-forest-800 text-forest-800 dark:text-forest-100">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Folder Belajar
            </p>
            <p className="text-2xl font-extrabold text-forest-800 dark:text-white">
              {folders.length}
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-forest-900/70 border border-forest-600/20 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-forest-100 dark:bg-forest-800 text-forest-800 dark:text-forest-100">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Total Flashcard
            </p>
            <p className="text-2xl font-extrabold text-forest-800 dark:text-white">
              {totalFlashcards}
            </p>
          </div>
        </div>
      </section>

      {/* Panduan Singkat 3 Langkah */}
      <section className="rounded-2xl bg-white dark:bg-forest-900/70 border border-forest-600/20 p-5 sm:p-6 shadow-sm">
        <h3 className="text-base sm:text-lg font-bold text-forest-800 dark:text-forest-100 mb-4">
          Cara Kerja Nation Study
        </h3>
        <div className="grid sm:grid-cols-3 gap-4 text-sm">
          <div className="p-4 rounded-xl bg-forest-50 dark:bg-forest-950/70 border border-forest-600/15">
            <div className="w-7 h-7 rounded-lg bg-forest-800 text-white font-bold flex items-center justify-center text-xs mb-2.5">
              1
            </div>
            <p className="font-bold text-forest-900 dark:text-white">
              Masukkan Sumber Materi
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Buka tab <strong>Belajar</strong>, tekan tombol <strong>+</strong>, lalu pilih PDF,
              Foto catatan, atau Copy-Paste teks.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-forest-50 dark:bg-forest-950/70 border border-forest-600/15">
            <div className="w-7 h-7 rounded-lg bg-forest-800 text-white font-bold flex items-center justify-center text-xs mb-2.5">
              2
            </div>
            <p className="font-bold text-forest-900 dark:text-white">
              Atur Nama Folder
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Folder <strong>New Study</strong> otomatis terbentuk dan judulnya bisa kamu ubah
              kapan saja sesuai mata pelajaran.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-forest-50 dark:bg-forest-950/70 border border-forest-600/15">
            <div className="w-7 h-7 rounded-lg bg-forest-800 text-white font-bold flex items-center justify-center text-xs mb-2.5">
              3
            </div>
            <p className="font-bold text-forest-900 dark:text-white">
              Gunakan 6 Alat Belajar
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Ubah materi menjadi Rangkuman, Chat-AI, Flashcard, Mind-Map, Slide, dan
              Infografik siap simpan.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
