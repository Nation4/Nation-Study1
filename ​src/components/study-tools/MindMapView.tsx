import React, { useEffect, useState } from 'react';
import mermaid from 'mermaid';
import { Download, Loader2, Sparkles } from 'lucide-react';
import { StudyFolder, useAppStore } from '../../store/useAppStore';
import { callStudyAI } from '../../utils/aiClient';

export const MindMapView: React.FC<{ folder: StudyFolder }> = ({ folder }) => {
  const { updateFolderData, settings, darkMode } = useAppStore();
  const [svgOutput, setSvgOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const renderDiagram = async () => {
      if (!folder.mindmapCode) {
        setSvgOutput('');
        return;
      }
      try {
        mermaid.initialize({
          startOnLoad: false,
          theme: darkMode ? 'dark' : 'forest',
        });
        const cleanCode = folder.mindmapCode
          .replace(/```mermaid/gi, '')
          .replace(/```/g, '')
          .trim();
        const { svg } = await mermaid.render(`mm-${Date.now()}`, cleanCode);
        if (active) {
          setSvgOutput(svg);
          setError('');
        }
      } catch {
        if (active) {
          setError('Diagram gagal dirender. Tekan "Buat Ulang Mind-Map" untuk memperbarui struktur.');
        }
      }
    };
    renderDiagram();
    return () => {
      active = false;
    };
  }, [folder.mindmapCode, darkMode]);

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    try {
      const code = await callStudyAI({
        mode: 'mindmap',
        rawText: folder.rawText,
        imageDataUrl: folder.imageDataUrl,
        customApiKey: settings.customApiKey,
      });
      updateFolderData(folder.id, { mindmapCode: code });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat Mind-Map.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSvg = () => {
    if (!svgOutput) return;
    const blob = new Blob([svgOutput], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${folder.name}-mindmap.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold text-forest-900 dark:text-white">
          Peta Konsep (Mind-Map)
        </h3>
        <div className="flex items-center gap-2">
          {svgOutput && (
            <button
              onClick={handleDownloadSvg}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-forest-600/30 hover:bg-forest-100 dark:hover:bg-forest-800 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh SVG</span>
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
            <span>{folder.mindmapCode ? 'Buat Ulang Mind-Map' : 'Buat Mind-Map AI'}</span>
          </button>
        </div>
      </div>

      {error && (
        <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-3 rounded-xl">
          {error}
        </p>
      )}

      {svgOutput ? (
        <div
          className="p-4 rounded-2xl bg-white dark:bg-forest-950 border border-forest-600/20 overflow-x-auto flex justify-center"
          dangerouslySetInnerHTML={{ __html: svgOutput }}
        />
      ) : (
        <div className="p-8 rounded-2xl border border-dashed border-forest-600/30 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Klik tombol <strong>Buat Mind-Map AI</strong> untuk memetakan cabang-cabang konsep materi secara visual.
        </div>
      )}
    </div>
  );
};
