import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  Check,
  ClipboardPaste,
  FileText,
  Folder,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  Network,
  Pencil,
  Plus,
  Presentation,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { CreateStudyModal } from '../components/modals/CreateStudyModal';

type StudyToolTab =
  | 'rangkuman'
  | 'chat'
  | 'flashcard'
  | 'mindmap'
  | 'slide'
  | 'infografik';

export const StudyPage: React.FC = () => {
  const {
    folders,
    activeFolderId,
    setActiveFolderId,
    renameFolder,
    deleteFolder,
  } = useAppStore();

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempName, setTempName] = useState('');
  const [activeTool, setActiveTool] = useState<StudyToolTab>('rangkuman');

  const activeFolder = folders.find((f) => f.id === activeFolderId) || null;

  const startRename = (id: string, currentName: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setEditingId(id);
    setTempName(currentName);
  };

  const commitRename = (id: string) => {
    renameFolder(id, tempName);
    setEditingId(null);
  };

  const handleDelete = (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Hapus folder "${name}" beserta seluruh isinya?`)) {
      deleteFolder(id);
    }
  };

  // TAMPILAN 2: RUANG KERJA DI DALAM FOLDER
  if (activeFolder) {
    const tools: { id: StudyToolTab; label: string; icon: React.ReactNode }[] = [
      { id: 'rangkuman', label: 'Rangkuman', icon: <BookOpenCheck className="w-4 h-4" /> },
      { id: 'chat', label: 'Chat-AI', icon: <MessageSquare className="w-4 h-4" /> },
      { id: 'flashcard', label: 'Flashcard', icon: <Layers className="w-4 h-4" /> },
      { id: 'mindmap', label: 'Mind-Map', icon: <Network className="w-4 h-4" /> },
      { id: 'slide', label: 'Slide', icon: <Presentation className="w-4 h-4" /> },
      { id: 'infografik', label: 'Infografik', icon: <Sparkles className="w-4 h-4" /> },
    ];

    return (
      <div className="space-y-4">
        {/* Header Folder + Ubah Nama */}
        <div className="p-4 rounded-2xl bg-white dark:bg-forest-900/70 border border-forest-600/20 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveFolderId(null)}
              className="p-2 rounded-xl bg-forest-100 dark:bg-forest-800 text-forest-800 dark:text-forest-100 hover:bg-forest-200 transition"
              title="Kembali ke Daftar Folder"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            {editingId === activeFolder.id ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  autoFocus
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && commitRename(activeFolder.id)}
                  className="px-3 py-1 rounded-lg border border-forest-600 bg-transparent font-bold text-base"
                />
                <button
                  onClick={() => commitRename(activeFolder.id)}
                  className="p-1.5 rounded-lg bg-forest-800 text-white"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-forest-900 dark:text-white">
                  {activeFolder.name}
                </h2>
                <button
                  onClick={() => startRename(activeFolder.id, activeFolder.name)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-forest-800 dark:hover:text-forest-200 hover:bg-forest-100 dark:hover:bg-forest-800 transition"
                  title="Ubah Nama Folder"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-bold bg-forest-100 dark:bg-forest-800 text-forest-800 dark:text-forest-100 uppercase">
            Sumber: {activeFolder.sourceType}
          </span>
        </div>

        {/* Menu Tab 6 Fitur Belajar */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {tools.map((tool) => {
            const isSelected = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                onClick={() => setActiveTool(tool.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                  isSelected
                    ? 'bg-forest-800 text-white shadow'
                    : 'bg-white dark:bg-forest-900/70 text-slate-700 dark:text-slate-200 border border-forest-600/20 hover:border-forest-600'
                }`}
              >
                {tool.icon}
                <span>{tool.label}</span>
              </button>
            );
          })}
        </div>

        {/* Area Konten Fitur (Akan dihubungkan ke mesin AI di Bagian 3) */}
        <div className="p-5 rounded-2xl bg-white dark:bg-forest-900/70 border border-forest-600/20 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-forest-700 pb-3">
            <h3 className="font-bold text-forest-800 dark:text-forest-100 capitalize">
              Fitur {activeTool}
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Siap dihubungkan ke AI di Bagian 3
            </span>
          </div>

          {activeFolder.imageDataUrl && (
            <img
              src={activeFolder.imageDataUrl}
              alt="Materi Foto"
              className="max-h-52 rounded-xl border border-forest-600/20 object-contain"
            />
          )}

          {activeFolder.rawText && (
            <div className="p-3.5 rounded-xl bg-forest-50 dark:bg-forest-950/70 border border-forest-600/15 text-xs text-slate-700 dark:text-slate-300 max-h-40 overflow-y-auto whitespace-pre-wrap">
              <p className="font-bold text-forest-800 dark:text-forest-200 mb-1">
                Pratinjau Sumber Materi:
              </p>
              {activeFolder.rawText.slice(0, 600)}
              {activeFolder.rawText.length > 600 ? '...' : ''}
            </div>
          )}
        </div>
      </div>
    );
  }

  // TAMPILAN 1: DAFTAR FOLDER BELAJAR + TOMBOL '+'
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-forest-900 dark:text-white">
            Ruang Belajar
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Kelola folder materi dan ubah menjadi berbagai media belajar.
          </p>
        </div>

        {/* Tombol + Utama */}
        <button
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-forest-800 hover:bg-forest-700 text-white font-bold text-sm shadow-md transition active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span>Baru</span>
        </button>
      </div>

      {folders.length === 0 ? (
        <div className="p-10 rounded-3xl bg-white dark:bg-forest-900/60 border-2 border-dashed border-forest-600/30 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-forest-100 dark:bg-forest-800 text-forest-800 dark:text-forest-100 mx-auto flex items-center justify-center">
            <Folder className="w-7 h-7" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-forest-900 dark:text-white">
            Belum Ada Folder Belajar
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            Tekan tombol <strong>+ Baru</strong> di atas untuk membuat folder{' '}
            <strong>New Study</strong> dari file PDF, Foto catatan, atau Copy-Paste teks.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {folders.map((folder) => {
            const SourceIcon =
              folder.sourceType === 'pdf'
                ? FileText
                : folder.sourceType === 'image'
                ? ImageIcon
                : ClipboardPaste;

            return (
              <div
                key={folder.id}
                onClick={() => setActiveFolderId(folder.id)}
                className="group p-4 rounded-2xl bg-white dark:bg-forest-900/70 border border-forest-600/20 hover:border-forest-600 shadow-sm hover:shadow-md transition cursor-pointer flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="p-3 rounded-2xl bg-forest-800 text-white shrink-0">
                    <Folder className="w-6 h-6" />
                  </div>

                  <div className="min-w-0">
                    {editingId === folder.id ? (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-1"
                      >
                        <input
                          type="text"
                          autoFocus
                          value={tempName}
                          onChange={(e) => setTempName(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && commitRename(folder.id)}
                          className="w-full px-2 py-0.5 rounded border border-forest-600 bg-transparent font-bold text-sm"
                        />
                        <button
                          onClick={() => commitRename(folder.id)}
                          className="p-1 rounded bg-forest-800 text-white"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-base text-forest-900 dark:text-white truncate">
                          {folder.name}
                        </h3>
                        <button
                          onClick={(e) => startRename(folder.id, folder.name, e)}
                          className="p-1 rounded-lg text-slate-400 hover:text-forest-800 dark:hover:text-forest-200 transition"
                          title="Ubah Nama Folder"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 font-semibold text-forest-700 dark:text-forest-300 uppercase">
                        <SourceIcon className="w-3.5 h-3.5" />
                        {folder.sourceType}
                      </span>
                      <span>•</span>
                      <span>{folder.createdAt}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={(e) => handleDelete(folder.id, folder.name, e)}
                  className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition shrink-0"
                  title="Hapus Folder"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {createModalOpen && (
        <CreateStudyModal onClose={() => setCreateModalOpen(false)} />
      )}
    </div>
  );
};
