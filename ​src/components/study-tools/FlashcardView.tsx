import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { FlashcardItem, StudyFolder, useAppStore } from '../../store/useAppStore';
import { callStudyAI } from '../../utils/aiClient';

export const FlashcardView: React.FC<{ folder: StudyFolder }> = ({ folder }) => {
  const { updateFolderData, settings } = useAppStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const cards = folder.flashcards;

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    try {
      const rawJson = await callStudyAI({
        mode: 'flashcards',
        rawText: folder.rawText,
        imageDataUrl: folder.imageDataUrl,
        customApiKey: settings.customApiKey,
      });
      const parsed = JSON.parse(rawJson) as {
        flashcards?: Array<{ question: string; answer: string }>;
      };
      const items: FlashcardItem[] = (parsed.flashcards || []).map((c) => ({
        id: crypto.randomUUID(),
        question: c.question,
        answer: c.answer,
      }));
      if (items.length === 0) throw new Error('Format flashcard tidak terbaca.');
      updateFolderData(folder.id, { flashcards: items });
      setCurrentIndex(0);
      setFlipped(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat flashcard.');
    } finally {
      setLoading(false);
    }
  };

  const handleShuffle = () => {
    if (cards.length < 2) return;
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    updateFolderData(folder.id, { flashcards: shuffled });
    setCurrentIndex(0);
    setFlipped(false);
  };

  const activeCard = cards[currentIndex];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold text-forest-900 dark:text-white">
          Flashcard Hafalan {cards.length > 0 && `(${currentIndex + 1}/${cards.length})`}
        </h3>
        <div className="flex items-center gap-2">
          {cards.length > 1 && (
            <button
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-forest-600/30 hover:bg-forest-100 dark:hover:bg-forest-800 transition"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Acak</span>
            </button>
          )}
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-700 disabled:opacity-50 text-white text-xs font-bold transition shadow"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{cards.length > 0 ? 'Buat Ulang' : 'Buat Flashcard AI'}</span>
          </button>
        </div>
      </div>

      {error && (
        <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-3 rounded-xl">
          {error}
        </p>
      )}

      {activeCard ? (
        <div className="space-y-4">
          {/* Kartu Bolak-Balik */}
          <div
            onClick={() => setFlipped(!flipped)}
            className={`min-h-[220px] p-6 sm:p-8 rounded-3xl cursor-pointer transition-all duration-300 flex flex-col items-center justify-center text-center shadow-md border ${
              flipped
                ? 'bg-forest-800 text-white border-forest-600'
                : 'bg-forest-50 dark:bg-forest-950/80 text-forest-950 dark:text-white border-forest-600/30'
            }`}
          >
            <span
              className={`text-[11px] font-bold uppercase tracking-widest mb-3 px-3 py-1 rounded-full ${
                flipped
                  ? 'bg-forest-700 text-forest-100'
                  : 'bg-forest-200/70 dark:bg-forest-800 text-forest-800 dark:text-forest-200'
              }`}
            >
              {flipped ? 'Jawaban' : 'Pertanyaan'}
            </span>

            <p className="text-base sm:text-xl font-bold leading-relaxed max-w-xl">
              {flipped ? activeCard.answer : activeCard.question}
            </p>

            <div className="mt-6 inline-flex items-center gap-1.5 text-xs opacity-75">
              <RotateCw className="w-3.5 h-3.5" />
              <span>Ketuk kartu untuk membalik</span>
            </div>
          </div>

          {/* Navigasi Kartu */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                setFlipped(false);
                setCurrentIndex((prev) => (prev > 0 ? prev - 1 : cards.length - 1));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-100 dark:bg-forest-800 text-forest-900 dark:text-white text-xs font-bold hover:bg-forest-200 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Sebelumnya</span>
            </button>

            <button
              onClick={() => {
                setFlipped(false);
                setCurrentIndex((prev) => (prev < cards.length - 1 ? prev + 1 : 0));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-800 text-white text-xs font-bold hover:bg-forest-700 transition"
            >
              <span>Berikutnya</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="p-8 rounded-2xl border border-dashed border-forest-600/30 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Klik tombol <strong>Buat Flashcard AI</strong> untuk mengubah materi menjadi kartu tanya-jawab interaktif.
        </div>
      )}
    </div>
  );
};
