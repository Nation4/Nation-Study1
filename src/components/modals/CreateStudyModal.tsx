import React, { useState } from 'react';
import {
  ClipboardPaste,
  FileText,
  FolderPlus,
  Image as ImageIcon,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import { StudyFolder, useAppStore } from '../../store/useAppStore';
import { compressImage, extractTextFromPdf } from '../../utils/fileParser';

interface CreateStudyModalProps {
  onClose: () => void;
}

type SourceTab = 'pdf' | 'image' | 'text';

export const CreateStudyModal: React.FC<CreateStudyModalProps> = ({ onClose }) => {
  const { addFolder } = useAppStore();
  const [sourceTab, setSourceTab] = useState<SourceTab>('pdf');
  const [rawText, setRawText] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setLoading(true);
    setFileName(file.name);
    try {
      const extracted = await extractTextFromPdf(file);
      setRawText(extracted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membaca file PDF.');
      setRawText('');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setLoading(true);
    setFileName(file.name);
    try {
      const compressed = await compressImage(file, 1024, 0.8);
      setImageDataUrl(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses foto.');
      setImageDataUrl('');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFolder = () => {
    if (sourceTab === 'pdf' && !rawText.trim()) {
      setError('Silakan unggah file PDF terlebih dahulu.');
      return;
    }
    if (sourceTab === 'image' && !imageDataUrl) {
      setError('Silakan pilih atau unggah foto materi terlebih dahulu.');
      return;
    }
    if (sourceTab === 'text' && !rawText.trim()) {
      setError('Silakan tempel (copy-paste) teks materi terlebih dahulu.');
      return;
    }

    const newFolder: StudyFolder = {
      id: crypto.randomUUID(),
      name: 'New Study',
      createdAt: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      sourceType: sourceTab,
      rawText: rawText.trim(),
      imageDataUrl: sourceTab === 'image' ? imageDataUrl : undefined,
      summary: '',
      flashcards: [],
      mindmapCode: '',
      slides: [],
      infographic: null,
      chatHistory: [],
    };

    addFolder(newFolder);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-forest-900 border border-forest-600/30 shadow-2xl overflow-hidden">
        {/* Header Modal */}
        <div className="px-5 py-4 bg-forest-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-5 h-5" />
            <h3 className="font-bold text-base sm:text-lg">Buat Folder Belajar Baru</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-forest-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Pilihan 3 Sumber Materi */}
          <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-forest-50 dark:bg-forest-950 border border-forest-600/20">
            <button
              type="button"
              onClick={() => {
                setSourceTab('pdf');
                setError('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                sourceTab === 'pdf'
                  ? 'bg-forest-800 text-white shadow'
                  : 'text-slate-600 dark:text-slate-300 hover:text-forest-800'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>PDF</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSourceTab('image');
                setError('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                sourceTab === 'image'
                  ? 'bg-forest-800 text-white shadow'
                  : 'text-slate-600 dark:text-slate-300 hover:text-forest-800'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Foto</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSourceTab('text');
                setError('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                sourceTab === 'text'
                  ? 'bg-forest-800 text-white shadow'
                  : 'text-slate-600 dark:text-slate-300 hover:text-forest-800'
              }`}
            >
              <ClipboardPaste className="w-4 h-4" />
              <span>Copy-Paste</span>
            </button>
          </div>

          {/* Area Input Berdasarkan Pilihan */}
          {sourceTab === 'pdf' && (
            <div className="space-y-3">
              <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-forest-600/40 rounded-2xl bg-forest-50/60 dark:bg-forest-950/50 hover:border-forest-600 cursor-pointer transition text-center">
                <Upload className="w-8 h-8 text-forest-700 dark:text-forest-400 mb-2" />
                <span className="text-sm font-bold text-forest-900 dark:text-white">
                  {fileName ? fileName : 'Ketuk untuk memilih file PDF'}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Maksimal 25 halaman per folder
                </span>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handlePdfUpload}
                  className="hidden"
                />
              </label>

              {loading && (
                <div className="flex items-center gap-2 text-xs font-semibold text-forest-700 dark:text-forest-300">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Mengekstrak teks dari PDF...</span>
                </div>
              )}

              {rawText && !loading && (
                <div className="p-3 rounded-xl bg-forest-100/60 dark:bg-forest-800/60 text-xs text-forest-900 dark:text-forest-100">
                  Berhasil membaca <strong>{rawText.length.toLocaleString('id-ID')}</strong>{' '}
                  karakter teks dari PDF.
                </div>
              )}
            </div>
          )}

          {sourceTab === 'image' && (
            <div className="space-y-3">
              <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-forest-600/40 rounded-2xl bg-forest-50/60 dark:bg-forest-950/50 hover:border-forest-600 cursor-pointer transition text-center">
                {imageDataUrl ? (
                  <img
                    src={imageDataUrl}
                    alt="Pratinjau Materi"
                    className="max-h-44 rounded-xl object-contain shadow"
                  />
                ) : (
                  <>
                    <ImageIcon className="w-8 h-8 text-forest-700 dark:text-forest-400 mb-2" />
                    <span className="text-sm font-bold text-forest-900 dark:text-white">
                      Unggah Foto Catatan / Halaman Buku
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Format JPG, PNG, atau WebP
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>

              <input
                type="text"
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Catatan tambahan untuk foto ini (opsional)..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-forest-700 bg-transparent text-xs sm:text-sm"
              />
            </div>
          )}

          {sourceTab === 'text' && (
            <div>
              <textarea
                rows={6}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Tempel (paste) catatan pelajaran, artikel, atau rangkuman mentah di sini..."
                className="w-full p-3.5 rounded-2xl border border-slate-300 dark:border-forest-700 bg-forest-50/40 dark:bg-forest-950/50 focus:outline-none focus:ring-2 focus:ring-forest-600 text-sm"
              />
            </div>
          )}

          {error && (
            <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 px-3 py-2 rounded-xl">
              {error}
            </p>
          )}

          {/* Tombol Buat Folder "New Study" */}
          <button
            type="button"
            disabled={loading}
            onClick={handleCreateFolder}
            className="w-full py-3 rounded-2xl bg-forest-800 hover:bg-forest-700 disabled:opacity-50 text-white font-bold text-sm transition shadow"
          >
            Buat Folder &ldquo;New Study&rdquo;
          </button>
        </div>
      </div>
    </div>
  );
};

