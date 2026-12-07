import React, { useState } from 'react';
import { Check, Copy, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { StudyFolder, useAppStore } from '../../store/useAppStore';
import { callStudyAI } from '../../utils/aiClient';

export const SummaryView: React.FC<{ folder: StudyFolder }> = ({ folder }) => {
  const { updateFolderData, settings } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await callStudyAI({
        mode: 'summary',
        rawText: folder.rawText,
        imageDataUrl: folder.imageDataUrl,
        customApiKey: settings.customApiKey,
      });
      updateFolderData(folder.id, { summary: result });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat rangkuman.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!folder.summary) return;
    navigator.clipboard.writeText(folder.summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold text-forest-900 dark:text-white">
          Rangkuman Materi
        </h3>
        <div className="flex items-center gap-2">
          {folder.summary && (
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-forest-600/30 hover:bg-forest-100 dark:hover:bg-forest-800 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Tersalin' : 'Salin'}</span>
            </button>
          )}
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-700 disabled:opacity-50 text-white text-xs font-bold transition shadow"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : folder.summary ? (
              <RefreshCw className="w-4 h-4" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{folder.summary ? 'Buat Ulang' : 'Buat Rangkuman AI'}</span>
          </button>
        </div>
      </div>

      {error && (
        <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-3 rounded-xl">
          {error}
        </p>
      )}

      {folder.summary ? (
        <div className="p-4 sm:p-5 rounded-2xl bg-forest-50/70 dark:bg-forest-950/60 border border-forest-600/20 text-sm leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-100">
          {folder.summary}
        </div>
      ) : (
        <div className="p-8 rounded-2xl border border-dashed border-forest-600/30 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Klik tombol <strong>Buat Rangkuman AI</strong> di atas untuk meringkas poin-poin penting dari materimu.
        </div>
      )}
    </div>
  );
};
