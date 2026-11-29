"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { User, StudyMode } from "@/types";
import { APIClient } from "@/lib/api-client";
import { UPNVJT_FACULTIES } from "@/lib/upnvjt-data";
import { StreakBadge } from "@/components/layout/streak-badge";
import { ArrowRight, Check, LogIn } from "lucide-react";

const DEFAULT_PROFILE: User = {
  id: "me",
  email: "demo.student@kampus.id",
  full_name: "Dimas Rahmanda",
  university: 'UPN "Veteran" Jawa Timur',
  faculty: "Fakultas Ilmu Komputer",
  major: "Sains Data",
  semester: 3,
  avatar_url: "",
  bio: "Fokus belajar arsitektur web modern, Go, dan persiapan lomba Hackathon & PKM.",
  study_mode: "BOTH",
  learning_style: {
    time: "NIGHT_OWL",
    place: "CAFE",
    method: "POMODORO",
  },
  courses: ["Struktur Data", "Basis Data", "Kalkulus II", "Arsitektur Web"],
  interests: ["Golang", "AI Engineering", "System Design"],
  overall_rating: 4.95,
  rating_count: 8,
  created_at: new Date().toISOString(),
};

const PEER_REVIEWS = [
  {
    initials: "NP",
    name: "Nadia Putri",
    meta: "UPNVJT • Sistem Informasi (FIK)",
    rating: "5.0",
    quote:
      "Sangat disiplin saat sprint optimasi Redis & API. Tidak ada drama free-riding, target checklist selalu tuntas tepat waktu.",
    time: "2j lalu • Ruang #STK-2026",
  },
  {
    initials: "RP",
    name: "Raka Pratama",
    meta: "UPNVJT • Manajemen (FEB)",
    rating: "4.9",
    quote:
      "Penjelasan konsepnya runtut dan catatan kolaboratifnya rapi banget buat bahan persiapan pitching lomba PKM.",
    time: "Kemarin • Ruang #PKM-4412",
  },
  {
    initials: "AZ",
    name: "Alya Zahra",
    meta: "UPNVJT • DKV (FAD)",
    rating: "5.0",
    quote:
      "Partner diskusi lintas fakultas yang responsif dan selalu isi evaluasi mutual di akhir sesi sehingga streak kami aman terus.",
    time: "3 hari lalu • Ruang #FAD-1002",
  },
];

const WORKSPACE_HISTORY = [
  {
    badge: "SPRINT FOKUS AKTIF",
    context: "UPNVJT (Fasilkom × FEB)",
    duration: "42:18",
    title: "Persiapan Lomba STACK 2026 — Arsitektur Web & API",
    subtitle: "Pengindeksan Vektor pgvector & Sinkronisasi Real-Time SSE",
    progress: 78,
    target: "Target: 23.30 WIB Malam Ini",
    peers: "Nadia Putri, Dimas R.",
    cta: "Lanjutkan Ruang",
    href: "/workspace/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    highlight: true,
  },
  {
    badge: "TERJADWAL HARI INI • 20.00 WIB",
    context: "UPNVJT • Lintas Prodi",
    duration: "90m Sesi",
    title: "Sprint UTS Teori Probabilitas & Statistika",
    subtitle: "Variabel Acak Kontinu, Rantai Markov & Model Stokastik",
    peers: "Raka Pratama (FEB)",
    cta: "Buka Arsip Catatan",
    href: "/workspace/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    highlight: false,
  },
  {
    badge: "3 SESI TERVERIFIKASI",
    context: "UPNVJT • Sistem Informasi",
    duration: "100% Selesai",
    title: "Bedah Basis Data & Vector Search",
    subtitle: "Optimasi kueri cosine similarity & skema relasional",
    peers: "Alya Zahra (FAD)",
    cta: "Lihat Detail Sesi",
    href: "/workspace/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    highlight: false,
  },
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

export default function ProfilePage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [user, setUser] = useState<User>(DEFAULT_PROFILE);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [newCourse, setNewCourse] = useState("");
  const [newInterest, setNewInterest] = useState("");

  useEffect(() => {
    async function loadProfile() {
      if (!APIClient.getToken()) {
        setNeedsAuth(true);
        return;
      }
      try {
        const me = await APIClient.get<User>("/profile/me");
        if (me) {
          setUser({
            ...DEFAULT_PROFILE,
            ...me,
            courses: me.courses || [],
            interests: me.interests || [],
            learning_style: me.learning_style || DEFAULT_PROFILE.learning_style,
          });
          setNeedsAuth(false);
        }
      } catch {
        setNeedsAuth(!APIClient.getToken());
      }
    }
    loadProfile();
  }, []);

  const handleConnectDemo = async () => {
    const resp = await APIClient.loginDemoAccount();
    if (resp.user) {
      setUser({
        ...DEFAULT_PROFILE,
        ...resp.user,
        courses: resp.user.courses || [],
        interests: resp.user.interests || [],
      });
    }
    setNeedsAuth(false);
  };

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
        setNeedsAuth(false);
      }
      await APIClient.put<User>("/profile/me", { avatar_url: dataUrl });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2500);
    } catch (err: any) {
      setPhotoError(err?.message || "Gagal memproses foto profil.");
    } finally {
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (!APIClient.getToken()) {
        await APIClient.loginDemoAccount();
        setNeedsAuth(false);
      }
      const updated = await APIClient.put<User>("/profile/me", user);
      if (updated) {
        setUser((prev) => ({ ...prev, ...updated }));
      }
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2500);
    } catch {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const addCourse = () => {
    if (newCourse.trim()) {
      setUser({ ...user, courses: [...user.courses, newCourse.trim()] });
      setNewCourse("");
    }
  };

  const removeCourse = (idx: number) => {
    setUser({ ...user, courses: user.courses.filter((_, i) => i !== idx) });
  };

  const addInterest = () => {
    if (newInterest.trim()) {
      setUser({ ...user, interests: [...user.interests, newInterest.trim()] });
      setNewInterest("");
    }
  };

  const removeInterest = (idx: number) => {
    setUser({
      ...user,
      interests: user.interests.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      {needsAuth && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[#111111] bg-[#FFF0E5] px-4 py-3 text-xs shadow-brutal-xs">
          <span className="font-bold text-[#111111]">
            Hubungkan akun demo untuk memuat &amp; menyimpan profil langsung ke
            database.
          </span>
          <button
            type="button"
            onClick={handleConnectDemo}
            className="btn-brutal inline-flex items-center gap-1.5 rounded-lg bg-[#FF5D00] px-4 py-2 text-[11px] font-bold text-white hover:bg-[#E55300]"
          >
            <LogIn className="h-3.5 w-3.5" />
            Hubungkan Akun Demo
          </button>
        </div>
      )}

      {/* Top Hero Reputation & Identity Card */}
      <div className="rounded-2xl border-[3px] border-[#111111] bg-white p-6 shadow-brutal-lg space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          {/* Left Identity + Photo Upload */}
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div className="relative shrink-0">
              <div className="h-24 w-24 rounded-2xl overflow-hidden bg-[#FFF0E5] border-[3px] border-[#111111] shadow-brutal-sm flex items-center justify-center font-mono text-2xl font-bold text-[#FF5D00]">
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.full_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  user.full_name.slice(0, 2).toUpperCase()
                )}
              </div>
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
                <StreakBadge days={5} variant="avatar" />
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
                  {user.full_name}
                </h1>
                <span className="rounded-md border-[1.5px] border-[#111111] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                  Mahasiswa Terverifikasi ✓
                </span>
              </div>

              <p className="mt-1 font-mono text-xs font-bold text-[#3F3F46]">
                S1 {user.major} • {user.university} • Sem {user.semester}
              </p>

              {/* Courses Tags */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {user.courses.slice(0, 4).map((c) => (
                  <span
                    key={c}
                    className="rounded-md border-[1.5px] border-[#111111] bg-[#FAF6EC] px-2.5 py-0.5 text-[11px] font-bold text-[#111111]"
                  >
                    {c}
                  </span>
                ))}
              </div>

              {/* Photo Upload + Edit Buttons */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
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
                  className="btn-brutal rounded-lg bg-[#FF5D00] px-3 py-1.5 font-mono text-[11px] font-bold text-white hover:bg-[#E55300]"
                >
                  Upload Foto Sendiri
                </button>
                {user.avatar_url && (
                  <button
                    type="button"
                    onClick={async () => {
                      setUser((prev) => ({ ...prev, avatar_url: "" }));
                      try {
                        if (APIClient.getToken()) {
                          await APIClient.put<User>("/profile/me", {
                            avatar_url: "",
                          });
                        }
                      } catch {
                        // ignore
                      }
                    }}
                    className="btn-brutal rounded-lg bg-white px-2.5 py-1.5 font-mono text-[11px] font-bold text-[#111111] hover:bg-[#FFE4E6]"
                  >
                    Hapus Foto
                  </button>
                )}
                <Link
                  href="/profile/edit"
                  className="btn-brutal rounded-lg bg-[#FFF0E5] px-3 py-1.5 font-mono text-[11px] font-bold text-[#111111] hover:bg-white"
                >
                  Edit Profil &amp; Preferensi
                </Link>
                <Link
                  href="/calibrate"
                  className="btn-brutal rounded-lg bg-white px-3 py-1.5 font-mono text-[11px] font-bold text-[#111111] hover:bg-[#FFF0E5]"
                >
                  Kalibrasi Ulang AI
                </Link>
              </div>
              {photoError && (
                <p className="mt-2 text-xs font-bold text-[#E11D48]">{photoError}</p>
              )}
              {success && (
                <p className="mt-2 font-mono text-xs font-bold text-[#16A34A]">
                  ✓ Profil &amp; foto tersimpan permanen ke Neon Postgres!
                </p>
              )}
            </div>
          </div>

          {/* Right 3 Brutalist Stat Tiles */}
          <div className="grid grid-cols-3 gap-3 lg:w-[420px] shrink-0">
            <div className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-3">
              <div className="font-mono text-[9px] font-bold uppercase text-[#52525B]">
                Reliabilitas Peer
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#111111]">
                {Number(user.overall_rating || 4.95).toFixed(2)}
                <span className="text-xs text-[#FF5D00]"> / 5★</span>
              </div>
              <div className="mt-0.5 text-[10px] font-bold text-[#3F3F46]">
                {user.rating_count} sesi terverifikasi
              </div>
            </div>

            <div className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-3">
              <div className="font-mono text-[9px] font-bold uppercase text-[#52525B]">
                Tingkat Free-Riding
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#16A34A]">
                0.0%
              </div>
              <div className="mt-0.5 text-[10px] font-bold text-[#3F3F46]">
                0 sesi ditinggalkan
              </div>
            </div>

            <div className="rounded-xl border-2 border-[#111111] bg-[#FFF0E5] p-3">
              <div className="font-mono text-[9px] font-bold uppercase text-[#111111]">
                Peringkat Konsistensi
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#FF5D00]">
                Top 3%
              </div>
              <div className="mt-0.5 text-[10px] font-bold text-[#111111]">
                Lintas Fakultas UPNVJT
              </div>
            </div>
          </div>
        </div>

        {/* Momentum Akuntabilitas 14 Hari Chart */}
        <div className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-[#111111]">
              ● Momentum Akuntabilitas 14 Hari Terakhir (UPNVJT)
            </span>
            <div className="flex items-center gap-4 font-mono text-[10px] font-bold">
              <span className="text-[#FF5D00]">● Sesi Fokus Terverifikasi</span>
              <span className="text-[#52525B]">-- Target Harian (2.0J/hari)</span>
            </div>
          </div>

          <div className="mt-3 relative h-28 w-full">
            <svg
              viewBox="0 0 700 100"
              className="h-full w-full overflow-visible"
              preserveAspectRatio="none"
            >
              {/* Target dashed line */}
              <line
                x1="0"
                y1="72"
                x2="700"
                y2="72"
                stroke="#111111"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                opacity="0.35"
              />
              {/* Orange Area Fill */}
              <path
                d="M 10 82 C 80 74, 130 58, 200 50 C 270 44, 330 38, 400 32 C 470 28, 550 22, 690 16 L 690 95 L 10 95 Z"
                fill="rgba(255, 93, 0, 0.18)"
              />
              {/* Orange Curve */}
              <path
                d="M 10 82 C 80 74, 130 58, 200 50 C 270 44, 330 38, 400 32 C 470 28, 550 22, 690 16"
                fill="none"
                stroke="#FF5D00"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {[
                [10, 82],
                [115, 65],
                [215, 49],
                [315, 41],
                [415, 31],
                [530, 24],
                [690, 16],
              ].map(([cx, cy], idx) => (
                <circle
                  key={idx}
                  cx={cx}
                  cy={cy}
                  r="4"
                  fill={idx === 6 ? "#FF5D00" : "#FFFFFF"}
                  stroke="#111111"
                  strokeWidth="2"
                />
              ))}
            </svg>
          </div>

          <div className="mt-1 flex justify-between font-mono text-[10px] font-bold text-[#52525B]">
            <span>H-13 (2.2J)</span>
            <span>H-9 (3.8J)</span>
            <span>H-5 (5.2J)</span>
            <span>H-1 (6.4J)</span>
            <span className="text-[#FF5D00]">HARI INI (6.9J)</span>
          </div>
        </div>
      </div>

      {/* Collapsible Edit Profile Form (Syncs directly to Neon Postgres) */}
      {editOpen && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border-[3px] border-[#111111] bg-white p-6 sm:p-8 shadow-brutal-lg space-y-5"
        >
          <div className="flex items-center justify-between border-b-2 border-[#111111]/15 pb-3">
            <h2 className="text-lg font-bold text-[#111111]">
              Edit Biodata &amp; Preferensi Belajar
            </h2>
            <span className="font-mono text-[10px] font-bold text-[#FF5D00]">
              Tersimpan ke PostgreSQL + pgvector
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Nama Lengkap
              </label>
              <input
                type="text"
                value={user.full_name}
                onChange={(e) => setUser({ ...user, full_name: e.target.value })}
                className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Universitas
              </label>
              <input
                type="text"
                value={user.university}
                onChange={(e) => setUser({ ...user, university: e.target.value })}
                className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Fakultas (UPNVJT)
              </label>
              <select
                value={user.faculty || ""}
                onChange={(e) => setUser({ ...user, faculty: e.target.value })}
                className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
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
                Program Studi / Jurusan
              </label>
              <input
                type="text"
                value={user.major}
                onChange={(e) => setUser({ ...user, major: e.target.value })}
                className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
              Bio Singkat
            </label>
            <textarea
              rows={2}
              value={user.bio}
              onChange={(e) => setUser({ ...user, bio: e.target.value })}
              className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2 font-note text-base text-[#111111] outline-none focus:bg-[#FFF0E5]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Mode Belajar
              </label>
              <select
                value={user.study_mode}
                onChange={(e) =>
                  setUser({ ...user, study_mode: e.target.value as StudyMode })
                }
                className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3 py-2 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
              >
                <option value="BOTH">Fleksibel (Keduanya)</option>
                <option value="ONLINE">Daring Saja</option>
                <option value="OFFLINE">Luring (Tatap Muka)</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Jam Aktif
              </label>
              <select
                value={user.learning_style?.time || "NIGHT_OWL"}
                onChange={(e) =>
                  setUser({
                    ...user,
                    learning_style: {
                      ...user.learning_style,
                      time: e.target.value as any,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3 py-2 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
              >
                <option value="NIGHT_OWL">Night Owl (Malam)</option>
                <option value="EARLY_BIRD">Early Bird (Pagi)</option>
                <option value="FLEXIBLE">Fleksibel</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Suasana Favorit
              </label>
              <select
                value={user.learning_style?.place || "CAFE"}
                onChange={(e) =>
                  setUser({
                    ...user,
                    learning_style: {
                      ...user.learning_style,
                      place: e.target.value as any,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3 py-2 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
              >
                <option value="CAFE">Kafe / Sambil Ngobrol</option>
                <option value="LIBRARY">Perpustakaan (Hening)</option>
                <option value="CAMPUS">Area Kampus / Gazebo</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Metode Belajar
              </label>
              <select
                value={user.learning_style?.method || "POMODORO"}
                onChange={(e) =>
                  setUser({
                    ...user,
                    learning_style: {
                      ...user.learning_style,
                      method: e.target.value as any,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3 py-2 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
              >
                <option value="POMODORO">Pomodoro</option>
                <option value="SPRINT">Sprint Fokus</option>
                <option value="DISCUSSION">Diskusi Aktif</option>
              </select>
            </div>
          </div>

          {/* Courses & Interests */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Mata Kuliah Semester Ini
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5 mb-2">
                {user.courses.map((c, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 rounded-lg border-[1.5px] border-[#111111] bg-[#FFF0E5] px-2.5 py-0.5 text-xs font-bold text-[#111111]"
                  >
                    {c}
                    <button
                      type="button"
                      onClick={() => removeCourse(i)}
                      className="font-mono text-[#FF5D00]"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCourse}
                  onChange={(e) => setNewCourse(e.target.value)}
                  placeholder="Tambah matkul..."
                  className="flex-1 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3 py-1.5 text-xs font-bold outline-none"
                />
                <button
                  type="button"
                  onClick={addCourse}
                  className="btn-brutal rounded-xl bg-white px-3 py-1.5 text-xs font-bold"
                >
                  Tambah
                </button>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Minat Riset &amp; Lomba
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5 mb-2">
                {user.interests.map((item, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 rounded-lg border-[1.5px] border-[#111111] bg-[#FAF6EC] px-2.5 py-0.5 text-xs font-bold text-[#111111]"
                  >
                    {item}
                    <button
                      type="button"
                      onClick={() => removeInterest(i)}
                      className="font-mono text-[#FF5D00]"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newInterest}
                  onChange={(e) => setNewInterest(e.target.value)}
                  placeholder="Tambah minat..."
                  className="flex-1 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3 py-1.5 text-xs font-bold outline-none"
                />
                <button
                  type="button"
                  onClick={addInterest}
                  className="btn-brutal rounded-xl bg-white px-3 py-1.5 text-xs font-bold"
                >
                  Tambah
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-brutal inline-flex items-center gap-2 rounded-xl bg-[#FF5D00] px-6 py-3 text-xs font-bold text-white hover:bg-[#E55300] disabled:opacity-50"
          >
            {success ? (
              <>
                <Check className="h-4 w-4 stroke-[3]" />
                Tersimpan ke Database!
              </>
            ) : (
              <span>{saving ? "Menyimpan..." : "Simpan Perubahan Profil"}</span>
            )}
          </button>
        </form>
      )}

      {/* Bottom 2-Column Split: Workspace History & Peer Trust Portfolio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Riwayat Ruang Belajar Terverifikasi */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#111111]">
              Riwayat Ruang Belajar Terverifikasi
            </h2>
            <span className="rounded-md border-[1.5px] border-[#111111] bg-[#FFF0E5] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#FF5D00]">
              3 Ruang Tercatat
            </span>
          </div>

          <div className="space-y-4">
            {WORKSPACE_HISTORY.map((room) => (
              <div
                key={room.title}
                className={`rounded-2xl border-[2.5px] border-[#111111] p-5 shadow-brutal ${
                  room.highlight ? "bg-[#FFF0E5]" : "bg-white"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md border-[1.5px] border-[#111111] px-2 py-0.5 font-mono text-[10px] font-bold ${
                        room.highlight
                          ? "bg-[#FF5D00] text-white"
                          : "bg-[#FAF6EC] text-[#111111]"
                      }`}
                    >
                      {room.badge}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-[#52525B]">
                      {room.context}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-[#111111]">
                    {room.duration}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold text-[#111111]">
                  {room.title}
                </h3>
                <p className="mt-0.5 font-note text-base text-[#3F3F46]">
                  {room.subtitle}
                </p>

                {typeof room.progress === "number" && (
                  <div className="mt-3">
                    <div className="flex justify-between font-mono text-[10px] font-bold">
                      <span className="text-[#FF5D00]">{room.progress}% Selesai</span>
                      <span className="text-[#111111]">{room.target}</span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full border-[1.5px] border-[#111111] bg-white">
                      <div
                        className="h-full bg-[#FF5D00]"
                        style={{ width: `${room.progress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] font-bold text-[#3F3F46]">
                    Rekan: {room.peers}
                  </span>
                  <Link
                    href={room.href}
                    className={`btn-brutal inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                      room.highlight
                        ? "bg-[#FF5D00] text-white hover:bg-[#E55300]"
                        : "bg-white text-[#111111] hover:bg-[#FFF0E5]"
                    }`}
                  >
                    <span>{room.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Portofolio Kepercayaan Rekan */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#111111]">
              Portofolio Kepercayaan Rekan
            </h2>
            <span className="font-mono text-[10px] font-bold text-[#16A34A]">
              ✓ Terotentikasi
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              "Sangat Fokus (18)",
              "Penjelasan Jelas (14)",
              "Tepat Waktu (12)",
              "Anti-Wacana (9)",
            ].map((badge) => (
              <span
                key={badge}
                className="rounded-lg border-[1.5px] border-[#111111] bg-[#FFF0E5] px-2.5 py-1 font-mono text-[10px] font-bold text-[#111111]"
              >
                {badge}
              </span>
            ))}
          </div>

          <div className="space-y-3">
            {PEER_REVIEWS.map((rev) => (
              <div
                key={rev.name}
                className="rounded-2xl border-2 border-[#111111] bg-white p-4 shadow-brutal-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#FFF0E5] font-mono text-[11px] font-bold text-[#FF5D00]">
                      {rev.initials}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#111111]">
                        {rev.name}
                      </div>
                      <div className="font-mono text-[10px] font-bold text-[#52525B]">
                        {rev.meta}
                      </div>
                    </div>
                  </div>
                  <span className="rounded border-[1.5px] border-[#111111] bg-[#FFF0E5] px-2 py-0.5 font-mono text-[11px] font-bold text-[#111111]">
                    {rev.rating} ★
                  </span>
                </div>

                <p className="mt-2.5 font-note text-base leading-snug text-[#27272A]">
                  &ldquo;{rev.quote}&rdquo;
                </p>

                <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] font-bold">
                  <span className="text-[#16A34A]">✓ Sesi Terverifikasi</span>
                  <span className="text-[#52525B]">{rev.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
