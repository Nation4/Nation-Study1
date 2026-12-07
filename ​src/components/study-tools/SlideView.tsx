import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { SlideItem, StudyFolder, useAppStore } from '../../store/useAppStore';
import { callStudyAI } from '../../utils/aiClient';

export const SlideView: React.FC<{ folder: StudyFolder }> = ({ folder }) => {
  const { updateFolderData, settings } = useAppStore();
  const [slideIndex, setSlideIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const slideRef = useRef<HTMLDivElement>(null);

  const slides = folder.slides;

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    try {
      const rawJson = await callStudyAI({
        mode: 'slides',
        rawText: folder.rawText,
        imageDataUrl: folder.imageDataUrl,
        customApiKey: settings.customApiKey,
      });
      const parsed = JSON.parse(rawJson) as { slides?: SlideItem[] };
      if (!parsed.slides || parsed.slides.length === 0) {
        throw new Error('Slide gagal dibuat.');
      }
      updateFolderData(folder.id, { slides: parsed.slides });
      setSlideIndex(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat slide.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSlide = async () => {
    if (!slideRef.current) return;
    const dataUrl = await toPng(slideRef.current, { cacheBust: true, pixelRatio: 2 });
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${folder.name}-slide-${slideIndex + 1}.png`;
    link.click();
  };

  const currentSlide = slides[slideIndex];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold text-forest-900 dark:text-white">
          Slide Belajar {slides.length > 0 && `(${slideIndex + 1}/${slides.length})`}
        </h3>
        <div className="flex items-center gap-2">
          {currentSlide && (
            <button
              onClick={handleDownloadSlide}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-forest-600/30 hover:bg-forest-100 dark:hover:bg-forest-800 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Simpan PNG</span>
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
            <span>{slides.length > 0 ? 'Buat Ulang' : 'Buat Slide AI'}</span>
          </button>
        </div>
      </div>

      {error && (
        <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-3 rounded-xl">
          {error}
        </p>
      )}

      {currentSlide ? (
        <div className="space-y-4">
          {/* Kartu Slide 16:9 Bernuansa Hijau Tua */}
          <div
            ref={slideRef}
            className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-forest-800 via-forest-900 to-forest-950 text-white border border-forest-600/40 shadow-lg min-h-[250px] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-[11px] text-forest-100/75 font-semibold mb-3">
                <span>NATION STUDY • {folder.name.toUpperCase()}</span>
                <span>
                  SLIDE {slideIndex + 1} / {slides.length}
                </span>
              </div>
              <h4 className="text-xl sm:text-2xl font-extrabold text-white mb-4">
                {currentSlide.title}
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm text-forest-100">
                {currentSlide.points.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-forest-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-5 mt-5 border-t border-forest-700/50 text-[11px] text-forest-100/60 text-right">
              @2026Study•StudyLancar
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              onClick={() =>
                setSlideIndex((prev) => (prev > 0 ? prev - 1 : slides.length - 1))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-100 dark:bg-forest-800 text-forest-900 dark:text-white text-xs font-bold"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Slide Sebelumnya</span>
            </button>

            <button
              onClick={() =>
                setSlideIndex((prev) => (prev < slides.length - 1 ? prev + 1 : 0))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-800 text-white text-xs font-bold"
            >
              <span>Slide Berikutnya</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="p-8 rounded-2xl border border-dashed border-forest-600/30 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Klik tombol <strong>Buat Slide AI</strong> untuk menyusun materi menjadi kartu presentasi siap simpan.
        </div>
      )}
    </div>
  );
};
