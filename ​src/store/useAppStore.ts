import { create } from 'zustand';
import { persist, createJSONStorage, StateStorage } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';

const indexedDBStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return (await get(name)) || null;
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await set(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await del(name);
  },
};

export type NavTab = 'belajar' | 'beranda' | 'profil';

export interface FlashcardItem {
  id: string;
  question: string;
  answer: string;
}

export interface SlideItem {
  title: string;
  points: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
}

export interface StudyFolder {
  id: string;
  name: string;
  createdAt: string;
  sourceType: 'pdf' | 'image' | 'text';
  rawText: string;
  imageDataUrl?: string;
  summary: string;
  flashcards: FlashcardItem[];
  mindmapCode: string;
  slides: SlideItem[];
  infographic: {
    headline: string;
    subtitle: string;
    keyStats: { label: string; value: string }[];
    takeaways: string[];
  } | null;
  chatHistory: ChatMessage[];
}

export interface UserProfile {
  name: string;
  bio: string;
  avatarUrl: string;
}

export interface AppSettings {
  marqueeText: string;
  marqueeSpeed: number; // detik (makin kecil makin cepat)
  customApiKey: string;
}

interface AppState {
  activeTab: NavTab;
  darkMode: boolean;
  profile: UserProfile;
  settings: AppSettings;
  folders: StudyFolder[];
  activeFolderId: string | null;

  setActiveTab: (tab: NavTab) => void;
  toggleDarkMode: () => void;
  updateProfile: (data: Partial<UserProfile>) => void;
  updateSettings: (data: Partial<AppSettings>) => void;
  addFolder: (folder: StudyFolder) => void;
  renameFolder: (id: string, newName: string) => void;
  deleteFolder: (id: string) => void;
  updateFolderData: (id: string, data: Partial<StudyFolder>) => void;
  setActiveFolderId: (id: string | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (setState) => ({
      activeTab: 'beranda',
      darkMode: false,
      profile: {
        name: 'Pelajar',
        bio: 'Belajar lebih terarah dan ringkas bersama Nation Study.',
        avatarUrl: '',
      },
      settings: {
        marqueeText:
          'Selamat datang di Nation Study • Ubah PDF, Foto Catatan, dan Teks menjadi Rangkuman, Flashcard, Mind-Map, Slide & Infografik • StudyLancar!',
        marqueeSpeed: 24,
        customApiKey: '',
      },
      folders: [],
      activeFolderId: null,

      setActiveTab: (tab) => setState({ activeTab: tab }),
      toggleDarkMode: () => setState((s) => ({ darkMode: !s.darkMode })),
      updateProfile: (data) =>
        setState((s) => ({ profile: { ...s.profile, ...data } })),
      updateSettings: (data) =>
        setState((s) => ({ settings: { ...s.settings, ...data } })),
      addFolder: (folder) =>
        setState((s) => ({
          folders: [folder, ...s.folders],
          activeFolderId: folder.id,
        })),
      renameFolder: (id, newName) =>
        setState((s) => ({
          folders: s.folders.map((f) =>
            f.id === id ? { ...f, name: newName.trim() || 'New Study' } : f
          ),
        })),
      deleteFolder: (id) =>
        setState((s) => ({
          folders: s.folders.filter((f) => f.id !== id),
          activeFolderId: s.activeFolderId === id ? null : s.activeFolderId,
        })),
      updateFolderData: (id, data) =>
        setState((s) => ({
          folders: s.folders.map((f) => (f.id === id ? { ...f, ...data } : f)),
        })),
      setActiveFolderId: (id) => setState({ activeFolderId: id }),
    }),
    {
      name: 'nation-study-storage-v1',
      storage: createJSONStorage(() => indexedDBStorage),
    }
  )
);
