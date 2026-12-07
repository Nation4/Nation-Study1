import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { CheckCircle2, Download, Loader2, Sparkles } from 'lucide-react';
import { StudyFolder, useAppStore } from '../../store/useAppStore';
import { callStudyAI } from '../../utils/aiClient';

export const InfographicView: React.FC<{ folder: StudyFolder }> = ({ folder }) => {
  const { updateFolderData, settings } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const posterRef = useRef<HTMLDivElement>(null);

  const info = folder.infographic;

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    try {
      const rawJson = await callStudyAI({
        mode: 'infographic',
        rawText: folder.rawText,
        imageDataUrl: folder.imageDataUrl,
        customApiKey: settings.customApiKey,
      });
      const parsed = JSON.parse(rawJson) as StudyFolder['infographic'];
      if (!parsed || !parsed.headline) {
        throw new Error('Data infografik tidak terbaca.');
      }
      updateFolderData(folder.id, { infographic: parsed });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat infografik.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPoster = async () => {
    if (!posterRef.current) return;
    const dataUrl = await toPng(posterRef.current, { cacheBust: true, pixelRatio: 2 });
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${folder.name}-infografik.png`;
    link.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold text-forest-900 dark:text-white">
          Infografik Visual
        </h3>
        <div className="flex items-center gap-2">
          {info && (
            <button
              onClick={handleDownloadPoster}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-forest-600/30 hover:bg-forest-100 dark:hover:bg-forest-800 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Poster PNG</span>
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
            <span>{info ? 'Buat Ulang' : 'Buat Infografik AI'}</span>
          </button>
        </div>
      </div>

      {error && (
        <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-3 rounded-xl">
          {error}
        </p>
      )}

      {info ? (
        <div
          ref={posterRef}
          className="max-w-xl mx-auto rounded-3xl overflow-hidden border border-forest-700/40 shadow-xl bg-forest-50 text-slate-900"
        >
          {/* Header Poster Hijau Tua */}
          <div className="p-6 bg-gradient-to-br from-forest-800 to-forest-950 text-white text-center">
            <span className="inline-block px-3 py-1 rounded-full bg-forest-700/80 text-forest-100 text-[10px] font-bold uppercase tracking-widest mb-2">
              Nation Study Infographic
            </span>
            <h4 className="text-xl sm:text-2xl font-extrabold leading-snug">
              {info.headline}
            </h4>
            <p className="text-xs sm:text-sm text-forest-100/85 mt-1.5">
              {info.subtitle}
            </p>
          </div>

          {/* Sorotan Konsep Kunci */}
          <div className="p-5 space-y-5">
            <div className="grid sm:grid-cols-3 gap-3">
              {(info.keyStats || []).map((stat, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-white border border-forest-600/20 text-center shadow-sm"
                >
                  <p className="text-[11px] font-bold uppercase text-forest-700">
                    {stat.label}
                  </p>
                  <p className="text-sm font-extrabold text-forest-950 mt-1">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Poin Intisari */}
            <div className="p-4 rounded-2xl bg-white border border-forest-600/20 space-y-2.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-forest-800">
                Poin Intisari Utama
              </p>
              {(info.takeaways || []).map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm">
                  <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" />
                  <span className="text-slate-800 leading-relaxed">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Poster */}
          <div className="py-3 bg-forest-800 text-forest-100 text-center text-[11px] font-semibold tracking-wider">
            @2026Study•StudyLancar
          </div>
        </div>
      ) : (
        <div className="p-8 rounded-2xl border border-dashed border-forest-600/30 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Klik tombol <strong>Buat Infografik AI</strong> untuk merangkum materi menjadi poster visual siap unduh.
        </div>
      )}
    </div>
  );
};
