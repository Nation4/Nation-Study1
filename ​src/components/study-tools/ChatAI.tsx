import React, { useState } from 'react';
import { Bot, Loader2, Send, Trash2, User } from 'lucide-react';
import { ChatMessage, StudyFolder, useAppStore } from '../../store/useAppStore';
import { callStudyAI } from '../../utils/aiClient';

export const ChatAI: React.FC<{ folder: StudyFolder }> = ({ folder }) => {
  const { updateFolderData, settings } = useAppStore();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      text: query,
    };

    const updatedHistory = [...folder.chatHistory, userMsg];
    updateFolderData(folder.id, { chatHistory: updatedHistory });
    setInput('');
    setLoading(true);
    setError('');

    try {
      const reply = await callStudyAI({
        mode: 'chat',
        rawText: folder.rawText,
        imageDataUrl: folder.imageDataUrl,
        customApiKey: settings.customApiKey,
        question: query,
        chatHistory: folder.chatHistory,
      });

      const aiMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'ai',
        text: reply,
      };
      updateFolderData(folder.id, {
        chatHistory: [...updatedHistory, aiMsg],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim pesan ke AI.');
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    'Jelaskan materi ini dengan bahasa sederhana',
    'Berikan 3 contoh soal dari materi ini',
    'Apa konsep paling penting yang harus dihafal?',
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-forest-900 dark:text-white">
          Tanya Jawab Materi (Chat-AI)
        </h3>
        {folder.chatHistory.length > 0 && (
          <button
            onClick={() => updateFolderData(folder.id, { chatHistory: [] })}
            className="inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-400 hover:underline"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Bersihkan Chat</span>
          </button>
        )}
      </div>

      {/* Kotak Percakapan */}
      <div className="h-80 overflow-y-auto p-4 rounded-2xl bg-forest-50/70 dark:bg-forest-950/60 border border-forest-600/20 space-y-3">
        {folder.chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
            <Bot className="w-9 h-9 text-forest-700 dark:text-forest-400" />
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-sm">
              Tanyakan bagian materi yang belum kamu pahami, atau pilih salah satu pertanyaan cepat di bawah:
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {quickPrompts.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-forest-900 border border-forest-600/25 text-xs font-medium hover:border-forest-600 transition"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          folder.chatHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-2.5 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'ai' && (
                <div className="w-7 h-7 rounded-full bg-forest-800 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm whitespace-pre-wrap leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-forest-800 text-white rounded-br-sm'
                    : 'bg-white dark:bg-forest-900 border border-forest-600/20 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                }`}
              >
                {msg.text}
              </div>
              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-full bg-forest-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-forest-700 dark:text-forest-300 font-semibold">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Tutor AI sedang mengetik jawaban...</span>
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs font-semibold text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {/* Input Pesan */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tulis pertanyaan tentang materi ini..."
          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-forest-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-forest-600"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 disabled:opacity-50 text-white font-bold flex items-center justify-center transition"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
