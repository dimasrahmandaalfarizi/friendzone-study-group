"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { APIClient } from "@/lib/api-client";
import { UPNVJT_FACULTIES } from "@/lib/upnvjt-data";
import { StudyMode, User } from "@/types";

const DEFAULT_USER: User = {
  id: "me",
  email: "demo.student@kampus.id",
  full_name: "Dimas Rahmanda",
  university: 'UPN "Veteran" Jawa Timur',
  faculty: "Fakultas Ilmu Komputer",
  major: "Sains Data",
  semester: 3,
  avatar_url: "",
  bio: "Mahasiswa UPNVJT yang fokus pada pengembangan sistem web, pgvector, dan persiapan lomba STACK 2026.",
  study_mode: "BOTH",
  learning_style: {
    time: "NIGHT_OWL",
    place: "CAFE",
    method: "POMODORO",
  },
  courses: ["Struktur Data", "Basis Data", "Pemrograman Web", "Lomba STACK 2026"],
  interests: ["Deep Work 50/10", "Night Owl"],
  overall_rating: 4.95,
  rating_count: 8,
  created_at: new Date().toISOString(),
};

const MODE_CARDS: Array<{
  id: string;
  title: string;
  desc: string;
  study_mode: StudyMode;
  place: "CAMPUS" | "HOME" | "LIBRARY";
}> = [
  {
    id: "hybrid",
    title: "Hybrid (Online & Tatap Muka)",
    desc: "Fleksibel GMeet & Perpustakaan UPNVJT",
    study_mode: "BOTH",
    place: "CAMPUS",
  },
  {
    id: "online",
    title: "Online Fokus (Google Meet)",
    desc: "Sesi Pomodoro & Silent Study Room",
    study_mode: "ONLINE",
    place: "HOME",
  },
  {
    id: "perpus",
    title: "Perpustakaan Pusat UPNVJT",
    desc: "Tatap Muka Ruang Diskusi Lt. 2",
    study_mode: "OFFLINE",
    place: "LIBRARY",
  },
];

const QUICK_HABITS = [
  "Deep Work 50/10",
  "Night Owl (20.00–23.00 WIB)",
  "Diskusi Terstruktur",
  "Silent Co-Working",
  "Pagi Ceria (06.00–09.00)",
];

function resizeImageToDataUrl(file: File, maxSize = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Format gambar tidak valid"));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas tidak tersedia"));
          return;
        }
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, maxSize, maxSize);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function EditProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [user, setUser] = useState<User>(DEFAULT_USER);
  const [newCourse, setNewCourse] = useState("");
  const [habitInput, setHabitInput] = useState("");
  const [showOnlineStatus, setShowOnlineStatus] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  useEffect(() => {
    if (!APIClient.getToken()) return;
    APIClient.get<User>("/profile/me")
      .then((me) => {
        if (me) {
          setUser({
            ...DEFAULT_USER,
            ...me,
            courses: me.courses || [],
            interests: me.interests || [],
            learning_style: me.learning_style || DEFAULT_USER.learning_style,
          });
        }
      })
      .catch(() => {});
  }, []);

  const activeModeId = useMemo(() => {
    if (user.study_mode === "ONLINE") return "online";
    if (user.study_mode === "OFFLINE") return "perpus";
    return "hybrid";
  }, [user.study_mode]);

  const vectorStrength = useMemo(() => {
    let score = 62;
    if (user.full_name.trim()) score += 8;
    if (user.faculty && user.major) score += 10;
    if ((user.bio || "").trim().length > 15) score += 8;
    if (user.courses.length > 0) score += 7;
    if (user.interests.length > 0) score += 3;
    return Math.min(score, 98);
  }, [user]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    if (!file.type.startsWith("image/")) {
      setPhotoError("Pilih file gambar (JPG, PNG, atau WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Ukuran file maksimal 5 MB.");
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256);
      setUser((prev) => ({ ...prev, avatar_url: dataUrl }));
      if (!APIClient.getToken()) {
        await APIClient.loginDemoAccount();
      }
      await APIClient.put<User>("/profile/me", { avatar_url: dataUrl });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } catch (err: any) {
      setPhotoError(err?.message || "Gagal memproses foto.");
    } finally {
      e.target.value = "";
    }
  };

  const addCourse = () => {
    const val = newCourse.trim();
    if (!val) return;
    if (!user.courses.includes(val)) {
      setUser((prev) => ({ ...prev, courses: [...prev.courses, val] }));
    }
    setNewCourse("");
  };

  const addHabit = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    setUser((prev) => ({
      ...prev,
      interests: prev.interests.includes(trimmed)
        ? prev.interests.filter((h) => h !== trimmed)
        : [...prev.interests, trimmed],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (!APIClient.getToken()) {
        await APIClient.loginDemoAccount();
      }
      await APIClient.put<User>("/profile/me", user);
      setSavedNotice(true);
      setTimeout(() => {
        router.push("/profile");
      }, 600);
    } finally {
      setSaving(false);
    }
  };

  const initials = user.full_name
    .split(" ")
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() || "")
    .join("");

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-6xl space-y-6 pb-12">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-block rounded-md border-2 border-[#111111] bg-[#FFF0E5] px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FF5D00] shadow-brutal-xs">
            Identitas Akademik &amp; Kalibrasi Vektor • UPN &ldquo;Veteran&rdquo; Jawa Timur
          </div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
            Edit Profil &amp; Preferensi Belajar
          </h1>
          <p className="mt-1 font-note text-lg text-[#3F3F46]">
            Perbarui identitas akademik dan parameter vektor AI untuk akurasi
            pencocokan partner UPNVJT.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/profile"
            className="btn-brutal rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#111111] hover:bg-[#FAF6EC]"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="btn-brutal inline-flex items-center gap-1.5 rounded-xl bg-[#FF5D00] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#E55300] disabled:opacity-50"
          >
            <Check className="h-4 w-4 stroke-[2.5]" />
            <span>
              {saving
                ? "Menyimpan..."
                : savedNotice
                ? "Tersimpan!"
                : "Simpan Perubahan"}
            </span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card 1: Identitas Akademik & Bio */}
          <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-6 shadow-brutal space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#111111]/15 pb-3">
              <div>
                <h2 className="text-base font-bold text-[#111111]">
                  Identitas Akademik &amp; Bio
                </h2>
                <p className="font-note text-sm text-[#52525B]">
                  Data mahasiswa UPN &ldquo;Veteran&rdquo; Jawa Timur
                </p>
              </div>
              <span className="rounded-md border-[1.5px] border-[#111111] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                ● Terhubung Postgres
              </span>
            </div>

            {/* Avatar Upload Row */}
            <div className="flex flex-wrap items-center gap-4 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-4">
              <div className="h-16 w-16 shrink-0 rounded-xl overflow-hidden border-2 border-[#111111] bg-[#FFF0E5] flex items-center justify-center font-mono text-xl font-bold text-[#FF5D00]">
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.full_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials || "UP"
                )}
              </div>

              <div className="flex-1 min-w-[200px]">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-brutal rounded-lg bg-white px-3 py-1.5 font-mono text-[11px] font-bold text-[#111111] hover:bg-[#FFF0E5]"
                  >
                    Ganti Foto Profil
                  </button>
                  {user.avatar_url && (
                    <button
                      type="button"
                      onClick={async () => {
                        setUser((prev) => ({ ...prev, avatar_url: "" }));
                        if (APIClient.getToken()) {
                          await APIClient.put("/profile/me", { avatar_url: "" });
                        }
                      }}
                      className="font-mono text-[11px] font-bold text-[#E11D48] hover:underline px-2 py-1"
                    >
                      Hapus
                    </button>
                  )}
                </div>
                <p className="mt-1.5 font-mono text-[10px] text-[#52525B]">
                  JPG/PNG maks. 5MB • Tersimpan otomatis ke database
                </p>
                {photoError && (
                  <p className="mt-1 text-xs font-bold text-[#E11D48]">
                    {photoError}
                  </p>
                )}
              </div>
            </div>

            {/* Identity Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={user.full_name}
                  onChange={(e) => setUser({ ...user, full_name: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2.5 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Perguruan Tinggi
                </label>
                <div className="mt-1.5 flex items-center justify-between rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2.5 text-xs font-bold text-[#111111]">
                  <span className="truncate">{user.university}</span>
                  <span className="rounded border border-[#111111] bg-[#DCFCE7] px-1.5 py-0.5 font-mono text-[9px]">
                    UPNVJT
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Fakultas (UPNVJT)
                </label>
                <select
                  value={user.faculty || ""}
                  onChange={(e) => setUser({ ...user, faculty: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2.5 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
                >
                  <option value="">Pilih Fakultas</option>
                  {UPNVJT_FACULTIES.map((f) => (
                    <option key={f.name} value={f.name}>
                      {f.name} ({f.short})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Program Studi &amp; Semester
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    value={user.major}
                    onChange={(e) => setUser({ ...user, major: e.target.value })}
                    className="flex-1 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2.5 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
                  />
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={user.semester}
                    onChange={(e) =>
                      setUser({ ...user, semester: Number(e.target.value) || 1 })
                    }
                    className="w-16 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-2.5 py-2.5 text-center font-mono text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Bio &amp; Target Belajar
                </label>
                <span className="font-mono text-[10px] font-bold text-[#52525B]">
                  {(user.bio || "").length} / 250 karakter
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={250}
                value={user.bio}
                onChange={(e) => setUser({ ...user, bio: e.target.value })}
                className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2.5 font-note text-base text-[#111111] outline-none focus:bg-[#FFF0E5]"
              />
            </div>
          </div>

          {/* Card 2: Kalibrasi Vektor Belajar AI (768-Dimensi) */}
          <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-6 shadow-brutal space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#111111]/15 pb-3">
              <div>
                <h2 className="text-base font-bold text-[#111111]">
                  Kalibrasi Vektor Belajar AI (768-Dimensi)
                </h2>
                <p className="font-note text-sm text-[#52525B]">
                  Menentukan proyeksi embedding ke ruang pencocokan teman UPNVJT
                </p>
              </div>
              <span className="rounded-md border-[1.5px] border-[#111111] bg-[#FFF0E5] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#FF5D00]">
                ● pgvector Live
              </span>
            </div>

            {/* Mata Kuliah & Topik Target */}
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Mata Kuliah &amp; Topik Target
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {user.courses.map((c, i) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#111111] bg-[#FF5D00] px-3 py-1 text-xs font-bold text-white shadow-[2px_2px_0px_#111111]"
                  >
                    <span>{c}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setUser((prev) => ({
                          ...prev,
                          courses: prev.courses.filter((_, idx) => idx !== i),
                        }))
                      }
                      className="font-mono text-white/90 hover:text-[#111111]"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={newCourse}
                  onChange={(e) => setNewCourse(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCourse();
                    }
                  }}
                  placeholder="+ Tambah Topik / Mata Kuliah..."
                  className="flex-1 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2 text-xs font-bold outline-none focus:bg-[#FFF0E5]"
                />
                <button
                  type="button"
                  onClick={addCourse}
                  className="btn-brutal rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#111111] hover:bg-[#FFF0E5]"
                >
                  Tambah
                </button>
              </div>
            </div>

            {/* Mode & Lokasi Belajar Utama */}
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Mode &amp; Lokasi Belajar Utama
              </label>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {MODE_CARDS.map((card) => {
                  const active = activeModeId === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() =>
                        setUser((prev) => ({
                          ...prev,
                          study_mode: card.study_mode,
                          learning_style: {
                            ...prev.learning_style,
                            place: card.place,
                          },
                        }))
                      }
                      className={`rounded-xl border-2 border-[#111111] p-3.5 text-left transition ${
                        active
                          ? "bg-[#FFF0E5] shadow-brutal-xs"
                          : "bg-white hover:bg-[#FAF6EC]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#111111]">
                          {card.title}
                        </span>
                        <span
                          className={`h-4 w-4 shrink-0 rounded-full border-2 border-[#111111] flex items-center justify-center ${
                            active ? "bg-[#FF5D00]" : "bg-white"
                          }`}
                        >
                          {active && <Check className="h-2.5 w-2.5 text-white stroke-[3]" />}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] font-medium text-[#3F3F46]">
                        {card.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Kebiasaan & Ritme Fokus (Opsional, Input Mandiri User) */}
            <div>
              <div className="flex items-center justify-between">
                <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Kebiasaan &amp; Ritme Fokus
                </label>
                <span className="font-mono text-[10px] font-bold text-[#52525B]">
                  Opsional (Isi Sendiri)
                </span>
              </div>

              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={habitInput}
                  onChange={(e) => setHabitInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addHabit(habitInput);
                      setHabitInput("");
                    }
                  }}
                  placeholder="Tulis kebiasaan belajarmu sendiri..."
                  className="flex-1 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2 text-xs font-bold outline-none focus:bg-[#FFF0E5]"
                />
                <button
                  type="button"
                  onClick={() => {
                    addHabit(habitInput);
                    setHabitInput("");
                  }}
                  className="btn-brutal rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#111111] hover:bg-[#FFF0E5]"
                >
                  Tambah
                </button>
              </div>

              {user.interests.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {user.interests.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#111111] bg-[#FF5D00] px-3 py-1 text-xs font-bold text-white shadow-[2px_2px_0px_#111111]"
                    >
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => addHabit(item)}
                        className="font-mono text-white/90 hover:text-[#111111]"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {QUICK_HABITS.map((qh) => (
                  <button
                    key={qh}
                    type="button"
                    onClick={() => addHabit(qh)}
                    className="rounded-lg border-[1.5px] border-[#111111] bg-[#FAF6EC] px-2.5 py-1 text-[11px] font-bold text-[#3F3F46] hover:bg-[#FFF0E5]"
                  >
                    + {qh}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Card 3: Akun & Autentikasi Terbuka */}
          <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-6 shadow-brutal space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#111111]">
                Akun &amp; Autentikasi Terbuka
              </h2>
              <span className="rounded-md border-[1.5px] border-[#111111] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                Akses Terbuka • Non-.ac.id
              </span>
            </div>

            <div className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-4 py-3">
              <div className="font-mono text-[10px] font-bold uppercase text-[#52525B]">
                Email Terhubung
              </div>
              <div className="mt-0.5 font-mono text-xs font-bold text-[#111111]">
                {user.email}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowOnlineStatus((s) => !s)}
              className="flex w-full items-center justify-between gap-4 text-left pt-1"
            >
              <div>
                <div className="text-xs font-bold text-[#111111]">
                  Tampilkan Status Online ke Mahasiswa UPNVJT
                </div>
                <p className="font-note text-sm text-[#52525B]">
                  Rekan lintas fakultas dapat melihat saat kamu membuka sesi fokus.
                </p>
              </div>
              <span
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-[#111111] transition ${
                  showOnlineStatus ? "bg-[#FF5D00]" : "bg-[#FAF6EC]"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full border border-[#111111] bg-white transition-transform ${
                    showOnlineStatus ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Right Column: Live Real-Time Preview & Vector Strength (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Card 1: Pratinjau Real-Time */}
          <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#52525B]">
                Pratinjau Real-Time
              </span>
              <span className="rounded-md border-[1.5px] border-[#111111] bg-[#FF5D00] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                Siap Dipasangkan
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-12 w-12 shrink-0 rounded-xl overflow-hidden border-2 border-[#111111] bg-[#FFF0E5] flex items-center justify-center font-mono text-sm font-bold text-[#FF5D00]">
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.full_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials || "UP"
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-[#111111] truncate">
                  {user.full_name}
                </div>
                <div className="font-mono text-[10px] font-bold text-[#3F3F46] truncate">
                  UPNVJT • {user.major} • Sem {user.semester}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {user.courses.slice(0, 3).map((c) => (
                <span
                  key={c}
                  className="rounded-md border border-[#111111] bg-[#FAF6EC] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]"
                >
                  {c}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between border-y-2 border-[#111111]/10 py-2 font-mono text-[10px] font-bold">
              <span>★ {Number(user.overall_rating || 4.95).toFixed(1)} Reliabilitas</span>
              <span className="text-[#16A34A]">0% Free-Ride</span>
            </div>

            <div className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-3 font-note text-sm leading-snug text-[#111111]">
              &ldquo;{user.bio || "Siap belajar bareng lintas fakultas UPNVJT!"}&rdquo;
            </div>
          </div>

          {/* Card 2: Kekuatan Vektor Profil AI */}
          <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#111111]">
                Kekuatan Vektor Profil AI
              </span>
              <span className="font-mono text-xs font-bold text-[#FF5D00]">
                {vectorStrength}% Optimal
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full border-[1.5px] border-[#111111] bg-[#FAF6EC]">
              <div
                className="h-full bg-[#FF5D00] transition-all duration-300"
                style={{ width: `${vectorStrength}%` }}
              />
            </div>

            <ul className="space-y-2 text-xs font-bold text-[#111111]">
              <li className="flex items-center gap-2">
                <span className="text-[#FF5D00]">✓</span>
                <span>Target mata kuliah terisi ({user.courses.length} topik)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-[#FF5D00]">✓</span>
                <span>Mode belajar ({user.study_mode}) aktif</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-[#FF5D00]">✓</span>
                <span>Identitas UPNVJT ({user.major}) terverifikasi</span>
              </li>
            </ul>

            <div className="rounded-xl border-2 border-[#111111] bg-[#FFF0E5] p-3.5 font-note text-sm leading-snug text-[#111111]">
              Dengan skor vektor <strong>{vectorStrength}%</strong>, algoritma
              semantic matching memperkirakan kamu akan menemukan partner sepadan
              di UPNVJT dalam waktu <strong>kurang dari 7 menit</strong>.
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
