import React, { useState } from 'react';
import { Camera, Check, Trash2, User } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { compressImage } from '../utils/fileParser';

export const ProfilePage: React.FC = () => {
  const { profile, updateProfile } = useAppStore();
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const compressed = await compressImage(file, 320, 0.85);
      updateProfile({ avatarUrl: compressed });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal memuat foto profil');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || 'Pelajar',
      bio: bio.trim(),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="rounded-3xl bg-white dark:bg-forest-900/70 border border-forest-600/20 shadow-sm overflow-hidden">
        {/* Sampul Hijau Tua */}
        <div className="h-24 bg-gradient-to-r from-forest-800 to-forest-900" />

        <div className="px-6 pb-6">
          {/* Foto Profil */}
          <div className="relative -mt-12 mb-5 flex items-end justify-between">
            <div className="relative">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="w-24 h-24 rounded-full object-cover border-4 border-white dark:border-forest-900 shadow-md bg-forest-700"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-forest-700 border-4 border-white dark:border-forest-900 shadow-md flex items-center justify-center text-white">
                  <User className="w-10 h-10" />
                </div>
              )}

              <label
                className="absolute bottom-0 right-0 p-2 rounded-full bg-forest-800 hover:bg-forest-700 text-white cursor-pointer shadow transition"
                title="Ubah Foto Profil"
              >
                <Camera className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>

            {profile.avatarUrl && (
              <button
                type="button"
                onClick={() => updateProfile({ avatarUrl: '' })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Foto</span>
              </button>
            )}
          </div>

          {/* Form Ubah Nama & Bio */}
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-800 dark:text-forest-100 mb-1.5">
                Nama Pengguna
              </label>
              <input
                type="text"
                maxLength={30}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masukkan nama kamu..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-forest-700 bg-forest-50/50 dark:bg-forest-950/60 focus:outline-none focus:ring-2 focus:ring-forest-600 text-sm font-medium"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Nama ini langsung ditampilkan di pojok kiri atas layar.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-800 dark:text-forest-100 mb-1.5">
                Bio Singkat
              </label>
              <textarea
                rows={3}
                maxLength={160}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tulis target belajar atau bio singkatmu..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-forest-700 bg-forest-50/50 dark:bg-forest-950/60 focus:outline-none focus:ring-2 focus:ring-forest-600 text-sm"
              />
              <p className="text-[11px] text-right text-slate-400">
                {bio.length}/160 karakter
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-forest-800 hover:bg-forest-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition shadow"
            >
              {saved ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Profil Berhasil Disimpan!</span>
                </>
              ) : (
                <span>Simpan Perubahan Profil</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
