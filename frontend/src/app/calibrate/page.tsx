"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { APIClient } from "@/lib/api-client";
import { BrandLogoIcon } from "@/components/layout/brand-logo";
import { FOCUS_TOPICS, UPNVJT_FACULTIES } from "@/lib/upnvjt-data";
import { StudyMode, User } from "@/types";

const STUDY_METHODS: Array<{
  id: string;
  title: string;
  desc: string;
  study_mode: StudyMode;
  place: "CAMPUS" | "HOME" | "LIBRARY";
}> = [
  {
    id: "hybrid",
    title: "Hybrid Mode",
    desc: "Fleksibel GMeet dan Perpustakaan UPNVJT",
    study_mode: "BOTH",
    place: "CAMPUS",
  },
  {
    id: "online",
    title: "Online Fokus",
    desc: "Sesi Pomodoro Google Meet & Silent Room",
    study_mode: "ONLINE",
    place: "HOME",
  },
  {
    id: "perpus",
    title: "Perpus UPNVJT",
    desc: "Tatap Muka di Ruang Diskusi Lt. 2",
    study_mode: "OFFLINE",
    place: "LIBRARY",
  },
];

const RHYTHM_OPTIONS: Array<{
  label: string;
  time?: "NIGHT_OWL" | "EARLY_BIRD" | "FLEXIBLE";
  method?: "POMODORO" | "SPRINT" | "DISCUSSION";
}> = [
  { label: "Deep Work 50/10", method: "POMODORO" },
  { label: "Night Owl", time: "NIGHT_OWL" },
  { label: "Pagi Ceria", time: "EARLY_BIRD" },
  { label: "Silent Co-Working", method: "SPRINT" },
  { label: "Diskusi Intensif", method: "DISCUSSION" },
];

const ANGKATAN_OPTIONS = [
  { label: "Angkatan 2026", short: "'26", semester: 1 },
  { label: "Angkatan 2025", short: "'25", semester: 3 },
  { label: "Angkatan 2024", short: "'24", semester: 5 },
  { label: "Angkatan 2023", short: "'23", semester: 7 },
];

export default function CalibrateProfilePage() {
  const router = useRouter();
  const [userName, setUserName] = useState("Mahasiswa UPNVJT");
  const [faculty, setFaculty] = useState(UPNVJT_FACULTIES[0].name);
  const [major, setMajor] = useState(UPNVJT_FACULTIES[0].majors[0]);
  const [angkatan, setAngkatan] = useState(ANGKATAN_OPTIONS[1]);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([
    "Teori Probabilitas",
    "Pemrograman Web",
    "Lomba STACK 2026",
  ]);
  const [selectedModeId, setSelectedModeId] = useState<string>("hybrid");
  const [customHabits, setCustomHabits] = useState<string[]>([]);
  const [habitInput, setHabitInput] = useState("");
  const [selectedTime, setSelectedTime] = useState<"NIGHT_OWL" | "EARLY_BIRD" | "FLEXIBLE">("FLEXIBLE");
  const [selectedMethod, setSelectedMethod] = useState<"POMODORO" | "SPRINT" | "DISCUSSION">("DISCUSSION");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentFacultyObj = useMemo(
    () => UPNVJT_FACULTIES.find((f) => f.name === faculty) || UPNVJT_FACULTIES[0],
    [faculty]
  );

  useEffect(() => {
    const token = APIClient.getToken();
    if (!token) return;
    APIClient.get<User>("/profile/me")
      .then((u) => {
        if (u.full_name) setUserName(u.full_name);
        if (u.faculty) {
          const foundFac = UPNVJT_FACULTIES.find((f) => f.name === u.faculty);
          if (foundFac) {
            setFaculty(foundFac.name);
            if (u.major && foundFac.majors.includes(u.major)) {
              setMajor(u.major);
            } else {
              setMajor(foundFac.majors[0]);
            }
          }
        }
        if (u.courses && u.courses.length > 0) {
          setSelectedCourses(u.courses);
        }
        if (u.learning_style?.time) setSelectedTime(u.learning_style.time);
        if (u.learning_style?.method) setSelectedMethod(u.learning_style.method);
        if (u.study_mode === "ONLINE") setSelectedModeId("online");
        else if (u.study_mode === "OFFLINE") setSelectedModeId("perpus");
        else setSelectedModeId("hybrid");
      })
      .catch(() => {});
  }, []);

  const handleFacultyChange = (nextFaculty: string) => {
    setFaculty(nextFaculty);
    const fac = UPNVJT_FACULTIES.find((f) => f.name === nextFaculty);
    if (fac && fac.majors.length > 0) {
      setMajor(fac.majors[0]);
    }
  };

  const toggleCourse = (topic: string) => {
    setSelectedCourses((prev) =>
      prev.includes(topic)
        ? prev.filter((item) => item !== topic)
        : [...prev, topic]
    );
  };

  const addCustomHabit = () => {
    const val = habitInput.trim();
    if (!val) return;
    if (!customHabits.includes(val)) {
      setCustomHabits((prev) => [...prev, val]);
    }
    setHabitInput("");
  };

  const removeCustomHabit = (label: string) => {
    setCustomHabits((prev) => prev.filter((h) => h !== label));
  };

  const handleRhythmClick = (opt: (typeof RHYTHM_OPTIONS)[number]) => {
    if (customHabits.includes(opt.label)) {
      removeCustomHabit(opt.label);
    } else {
      setCustomHabits((prev) => [...prev, opt.label]);
      if (opt.time) setSelectedTime(opt.time);
      if (opt.method) setSelectedMethod(opt.method);
    }
  };

  const completionPct = useMemo(() => {
    let pct = 40;
    if (faculty && major) pct += 20;
    if (selectedCourses.length > 0) pct += 20;
    if (selectedModeId) pct += 20;
    return pct;
  }, [faculty, major, selectedCourses, selectedModeId]);

  const activeMode =
    STUDY_METHODS.find((m) => m.id === selectedModeId) || STUDY_METHODS[0];

  const handleSaveAndMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (!APIClient.getToken()) {
        await APIClient.loginDemoAccount();
      }

      await APIClient.put<User>("/profile/me", {
        university: 'UPN "Veteran" Jawa Timur',
        faculty,
        major,
        semester: angkatan.semester,
        courses: selectedCourses,
        interests: Array.from(new Set([...selectedCourses, ...customHabits])),
        study_mode: activeMode.study_mode,
        learning_style: {
          time: selectedTime,
          place: activeMode.place,
          method: selectedMethod,
        },
      });

      router.push("/discovery");
    } catch (err: any) {
      setError(err?.message || "Gagal menyimpan kalibrasi profil");
    } finally {
      setSaving(false);
    }
  };

  const initials = userName
    .split(" ")
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() || "")
    .join("");

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EC] text-[#111111]">
      {/* Top Brutalist Bar */}
      <header className="border-b-[2.5px] border-[#111111] bg-[#FAF6EC]/95 px-4 sm:px-8">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#111111] text-white shadow-[3px_3px_0px_#FF5D00] transition-transform group-hover:-rotate-6">
              <BrandLogoIcon className="h-5 w-5" />
            </div>
            <span className="flex items-center gap-2 text-lg font-bold tracking-tight">
              FRIENDZONE
              <span className="rounded-md border-[1.5px] border-[#111111] bg-[#FFF0E5] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                UPNVJT
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:inline-flex items-center gap-2 rounded-lg border-2 border-[#111111] bg-white px-3 py-1 font-mono text-[11px] font-bold shadow-brutal-xs">
              <span className="h-2 w-2 rounded-full border border-[#111111] bg-[#4ADE80]" />
              <span>UPN Campus Network</span>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#FF5D00] font-mono text-xs font-bold text-white shadow-brutal-xs">
              {initials || "UP"}
            </div>
          </div>
        </div>
      </header>

      {/* Split-Screen Calibration */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Panel: Calibration Form */}
        <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10 lg:border-r-[2.5px] lg:border-[#111111] bg-white">
          <form onSubmit={handleSaveAndMatch} className="w-full max-w-xl space-y-5">
            {/* Step Progress */}
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-wider">
                <span className="text-[#FF5D00]">
                  ● Langkah 1 dari 2 • Kalibrasi Profil AI
                </span>
                <span className="rounded border-[1.5px] border-[#111111] bg-[#FFF0E5] px-2 py-0.5 text-[#111111]">
                  {completionPct}% Selesai
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border-2 border-[#111111] bg-[#FAF6EC]">
                <div
                  className="h-full bg-[#FF5D00] transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
                Sesuaikan Profil &amp; Preferensi Belajarmu
              </h1>
              <p className="mt-1.5 font-note text-lg leading-snug text-[#3F3F46]">
                Pilih fakultas, program studi, mata kuliah target, dan ritme belajarmu
                agar AI mencocokkanmu dengan rekan UPN &ldquo;Veteran&rdquo; Jawa Timur
                yang paling pas.
              </p>
            </div>

            {error && (
              <div className="rounded-xl border-2 border-[#111111] bg-[#FFE4E6] p-3 text-xs font-bold text-[#E11D48]">
                {error}
              </div>
            )}

            {/* Institusi Kampus Fixed Badge */}
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#52525B]">
                Institusi Kampus
              </label>
              <div className="mt-1.5 flex items-center justify-between rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-4 py-3 shadow-brutal-xs">
                <div>
                  <div className="text-xs font-bold text-[#111111]">
                    UPN &ldquo;Veteran&rdquo; Jawa Timur (UPNVJT)
                  </div>
                  <div className="font-mono text-[10px] font-bold text-[#52525B]">
                    Ekosistem Lintas Fakultas &amp; Prodi
                  </div>
                </div>
                <span className="rounded-md border-[1.5px] border-[#111111] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                  Terverifikasi
                </span>
              </div>
            </div>

            {/* Fakultas, Prodi & Angkatan */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Fakultas
                </label>
                <select
                  value={faculty}
                  onChange={(e) => handleFacultyChange(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3 py-2.5 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
                >
                  {UPNVJT_FACULTIES.map((f) => (
                    <option key={f.name} value={f.name}>
                      {f.name} ({f.short})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Program Studi
                </label>
                <select
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3 py-2.5 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
                >
                  {currentFacultyObj.majors.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Angkatan
                </label>
                <select
                  value={angkatan.label}
                  onChange={(e) => {
                    const found = ANGKATAN_OPTIONS.find(
                      (a) => a.label === e.target.value
                    );
                    if (found) setAngkatan(found);
                  }}
                  className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3 py-2.5 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
                >
                  {ANGKATAN_OPTIONS.map((a) => (
                    <option key={a.label} value={a.label}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Mata Kuliah / Target Fokus */}
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Mata Kuliah / Target Fokus Semester Ini
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {FOCUS_TOPICS.map((topic) => {
                  const active = selectedCourses.includes(topic);
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => toggleCourse(topic)}
                      className={`inline-flex items-center gap-1 rounded-lg border-2 border-[#111111] px-3 py-1.5 text-xs font-bold transition ${
                        active
                          ? "bg-[#FF5D00] text-white shadow-[2px_2px_0px_#111111]"
                          : "bg-[#FAF6EC] text-[#111111] hover:bg-[#FFF0E5]"
                      }`}
                    >
                      <span>{topic}</span>
                      {active && <Check className="h-3 w-3 stroke-[3]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Metode & Lokasi Belajar Utama */}
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Metode &amp; Lokasi Belajar Utama
              </label>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {STUDY_METHODS.map((m) => {
                  const active = selectedModeId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedModeId(m.id)}
                      className={`rounded-xl border-2 border-[#111111] p-3 text-left transition ${
                        active
                          ? "bg-[#FFF0E5] shadow-brutal-xs"
                          : "bg-white hover:bg-[#FAF6EC]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#111111]">
                          {m.title}
                        </span>
                        <span
                          className={`h-4 w-4 rounded-full border-2 border-[#111111] flex items-center justify-center ${
                            active ? "bg-[#FF5D00]" : "bg-white"
                          }`}
                        >
                          {active && <Check className="h-2.5 w-2.5 text-white stroke-[3]" />}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] font-medium leading-snug text-[#3F3F46]">
                        {m.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Kebiasaan & Ritme Belajar (Opsional, Input Mandiri User) */}
            <div>
              <div className="flex items-center justify-between">
                <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Kebiasaan &amp; Ritme Belajar
                </label>
                <span className="font-mono text-[10px] font-bold text-[#52525B]">
                  Opsional
                </span>
              </div>

              {/* Input bebas kebiasaan belajar user */}
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={habitInput}
                  onChange={(e) => setHabitInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomHabit();
                    }
                  }}
                  placeholder="Tulis kebiasaan belajarmu sendiri (misal: Sambil dengerin Lo-Fi, Fokus malam)..."
                  className="flex-1 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2 text-xs font-bold text-[#111111] placeholder:text-[#71717A] outline-none focus:bg-[#FFF0E5]"
                />
                <button
                  type="button"
                  onClick={addCustomHabit}
                  className="btn-brutal rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#111111] hover:bg-[#FFF0E5]"
                >
                  Tambah
                </button>
              </div>

              {/* Custom & Quick Suggestions */}
              {customHabits.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {customHabits.map((habit) => (
                    <span
                      key={habit}
                      className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#111111] bg-[#FF5D00] px-3 py-1 text-xs font-bold text-white shadow-[2px_2px_0px_#111111]"
                    >
                      <span>{habit}</span>
                      <button
                        type="button"
                        onClick={() => removeCustomHabit(habit)}
                        className="ml-0.5 font-mono text-white/90 hover:text-[#111111]"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {RHYTHM_OPTIONS.map((opt) => {
                  const active = customHabits.includes(opt.label);
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => handleRhythmClick(opt)}
                      className={`inline-flex items-center gap-1 rounded-lg border-[1.5px] border-[#111111] px-2.5 py-1 text-[11px] font-bold transition ${
                        active
                          ? "bg-[#FFF0E5] text-[#FF5D00]"
                          : "bg-[#FAF6EC] text-[#3F3F46] hover:bg-[#FFF0E5]"
                      }`}
                    >
                      <span>+ {opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={saving}
              className="btn-brutal flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5D00] py-3.5 text-sm font-bold text-white hover:bg-[#E55300] disabled:opacity-50"
            >
              <span>
                {saving
                  ? "Menyimpan Vektor ke Postgres..."
                  : "Simpan & Temukan Partner Match"}
              </span>
              <ArrowRight className="h-4 w-4 stroke-[2.5]" />
            </button>
          </form>
        </div>

        {/* Right Panel: Live Vector Preview Card */}
        <div className="lg:col-span-5 flex items-center justify-center p-6 sm:p-10 bg-[#FAF6EC]">
          <div className="w-full max-w-md rounded-2xl border-[3px] border-[#111111] bg-white p-6 shadow-brutal-xl">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#52525B]">
                Pratinjau Kartu Vektor AI Kamu
              </span>
              <span className="rounded-md border-[1.5px] border-[#111111] bg-[#FFF0E5] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#FF5D00]">
                Siap Cocok • 768-dim
              </span>
            </div>

            {/* User Identity */}
            <div className="mt-5 flex items-center gap-3.5 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FF5D00] font-mono text-base font-bold text-white shadow-brutal-xs">
                {initials || "UP"}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#111111] truncate">
                  {userName}
                </div>
                <div className="font-mono text-[11px] font-bold text-[#3F3F46] truncate">
                  {currentFacultyObj.short} • {major} {angkatan.short}
                </div>
                <div className="mt-0.5 font-hand text-sm font-bold text-[#16A34A]">
                  ● Profil Siap Dipasangkan
                </div>
              </div>
            </div>

            {/* AI Compatibility Breakdown */}
            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#111111]">Kalkulasi Kecocokan AI</span>
                <span className="font-mono text-[#FF5D00]">94.6% Avg</span>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-bold text-[#3F3F46]">
                  <span>Relevansi Kurikulum ({selectedCourses[0] || "Target"})</span>
                  <span className="font-mono text-[#FF5D00]">98%</span>
                </div>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full border-[1.5px] border-[#111111] bg-[#FAF6EC]">
                  <div className="h-full w-[98%] bg-[#FF5D00]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-bold text-[#3F3F46]">
                  <span>Sinkronisasi Ritme ({selectedTime})</span>
                  <span className="font-mono text-[#FF5D00]">94%</span>
                </div>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full border-[1.5px] border-[#111111] bg-[#FAF6EC]">
                  <div className="h-full w-[94%] bg-[#FF5D00]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-bold text-[#3F3F46]">
                  <span>Kompatibilitas ({activeMode.title})</span>
                  <span className="font-mono text-[#FF5D00]">92%</span>
                </div>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full border-[1.5px] border-[#111111] bg-[#FAF6EC]">
                  <div className="h-full w-[92%] bg-[#FF5D00]" />
                </div>
              </div>
            </div>

            {/* Summary Callout */}
            <div className="mt-5 rounded-xl border-2 border-[#111111] bg-[#FFF0E5] p-3.5 font-note text-base leading-snug text-[#111111]">
              AI siap mencocokkanmu dengan mahasiswa lintas fakultas UPNVJT (
              <strong>{currentFacultyObj.short} × FEB × FIK × FAD</strong>) yang
              memiliki kecocokan &gt; 80% di {activeMode.title}.
            </div>

            <div className="mt-4 flex items-center justify-between border-t-2 border-[#111111]/15 pt-3 font-mono text-[10px] font-bold text-[#52525B]">
              <span>pgvector 768-dim Ready</span>
              <span>Rating 5.0 (Anti-Mangkir)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
