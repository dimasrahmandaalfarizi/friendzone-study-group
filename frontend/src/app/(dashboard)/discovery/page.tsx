"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SwipeDeck } from "@/components/discovery/swipe-deck";
import { CandidateCard as CandidateCardType, Match, SwipeResponse } from "@/types";
import { APIClient } from "@/lib/api-client";
import { UPNVJT_FACULTIES } from "@/lib/upnvjt-data";
import { StreakBadge } from "@/components/layout/streak-badge";
import { ArrowRight, LogIn } from "lucide-react";

const SAMPLE_CANDIDATES: CandidateCardType[] = [
  {
    id: "22222222-2222-4222-8222-222222222222",
    email: "nadia@kampus.id",
    full_name: "Nadia Putri",
    university: 'UPN "Veteran" Jawa Timur',
    faculty: "Ilmu Komputer",
    major: "Sistem Informasi (FIK)",
    semester: 3,
    avatar_url: "",
    bio: "Lagi cari teman lintas fakultas yang fokus belajar Basis Data & persiapan Hackathon STACK 2026!",
    study_mode: "BOTH",
    learning_style: { time: "NIGHT_OWL", place: "CAFE", method: "POMODORO" },
    courses: ["Basis Data", "Algoritma Pemrograman", "Statistika"],
    interests: ["UI/UX Design", "Machine Learning"],
    match_score: 96,
    overall_rating: 4.95,
    rating_count: 14,
    created_at: new Date().toISOString(),
  },
  {
    id: "55555555-5555-4555-8555-555555555555",
    email: "raka.pratama@upnjatim.ac.id",
    full_name: "Raka Pratama",
    university: 'UPN "Veteran" Jawa Timur',
    faculty: "Ekonomi dan Bisnis",
    major: "Manajemen (FEB)",
    semester: 4,
    avatar_url: "",
    bio: "Persiapan tim PKM-K & Business Case Competition. Cari partner Fasilkom/FAD buat kolaborasi produk.",
    study_mode: "OFFLINE",
    learning_style: { time: "FLEXIBLE", place: "CAMPUS", method: "DISCUSSION" },
    courses: ["Manajemen Keuangan", "Kewirausahaan Digital"],
    interests: ["Business Model", "Pitching"],
    match_score: 94,
    overall_rating: 4.9,
    rating_count: 11,
    created_at: new Date().toISOString(),
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    email: "alya.zahra@upnjatim.ac.id",
    full_name: "Alya Zahra",
    university: 'UPN "Veteran" Jawa Timur',
    faculty: "Arsitektur dan Desain",
    major: "Desain Komunikasi Visual (FAD)",
    semester: 3,
    avatar_url: "",
    bio: "Fokus UI/UX Research & Prototyping Figma. Terbuka untuk kolaborasi proyek maupun lomba nasional.",
    study_mode: "BOTH",
    learning_style: { time: "NIGHT_OWL", place: "CAFE", method: "POMODORO" },
    courses: ["Desain Antarmuka", "Tipografi", "Riset Pengguna"],
    interests: ["Figma", "UI/UX Design"],
    match_score: 92,
    overall_rating: 4.92,
    rating_count: 10,
    created_at: new Date().toISOString(),
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    email: "arif@kampus.id",
    full_name: "Arif Kurniawan",
    university: 'UPN "Veteran" Jawa Timur',
    faculty: "Teknik",
    major: "Teknik Industri (FT)",
    semester: 5,
    avatar_url: "",
    bio: "Latihan soal riset operasi & statistika industri. Sesi hening 50 menit di Perpustakaan Pusat UPNVJT atau GMeet.",
    study_mode: "ONLINE",
    learning_style: { time: "EARLY_BIRD", place: "LIBRARY", method: "SPRINT" },
    courses: ["Riset Operasi", "Statistika Industri"],
    interests: ["Supply Chain", "Data Analytics"],
    match_score: 89,
    overall_rating: 4.88,
    rating_count: 9,
    created_at: new Date().toISOString(),
  },
];

const QUICK_RADAR_SESSIONS = [
  {
    title: "Sprint Teori Probabilitas",
    meta: "Mulai 10m lagi • 3 slot tersisa",
    href: "/workspace/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  },
  {
    title: "Bedah API Golang & pgvector",
    meta: "2/4 slot terisi • Google Meet",
    href: "/workspace/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  },
  {
    title: "Co-Working Perpustakaan Pusat",
    meta: "Lantai 2 • Silent 50m",
    href: "/workspace/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  },
];

const ACTIVE_CLUSTERS = [
  {
    initials: "NP",
    name: "Nadia Putri",
    place: "Lab Komputasi FIK",
    badge: "Fokus",
  },
  {
    initials: "RP",
    name: "Raka Pratama",
    place: "Co-Working FEB / Gazebo",
    badge: "Diskusi",
  },
  {
    initials: "AK",
    name: "Arif Kurniawan",
    place: "Perpustakaan Pusat Lt. 2",
    badge: "Hening",
  },
];

export default function DiscoveryPage() {
  const router = useRouter();
  const [candidates, setCandidates] = useState<CandidateCardType[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [connectingDemo, setConnectingDemo] = useState(false);
  const [studyMode, setStudyMode] = useState<"BOTH" | "ONLINE" | "OFFLINE">("BOTH");
  const [facultyFilter, setFacultyFilter] = useState("ALL");
  const [courseQuery, setCourseQuery] = useState("");
  const [sortBy, setSortBy] = useState<"MATCH" | "RATING">("MATCH");
  const [viewMode, setViewMode] = useState<"GRID" | "DECK">("GRID");
  const [invitingId, setInvitingId] = useState<string | null>(null);

  const loadCandidates = useCallback(async () => {
    setLoading(true);
    try {
      if (!APIClient.getToken()) {
        setNeedsAuth(true);
        setCandidates(SAMPLE_CANDIDATES);
        return;
      }

      const [data, matchList] = await Promise.all([
        APIClient.get<CandidateCardType[]>(
          `/discovery/candidates?scope=campus&mode=${studyMode}`
        ),
        APIClient.get<Match[]>("/matches").catch(() => []),
      ]);
      setNeedsAuth(false);
      setMatches(matchList || []);
      setCandidates(data && data.length > 0 ? data : SAMPLE_CANDIDATES);
    } catch {
      setNeedsAuth(!APIClient.getToken());
      setCandidates(SAMPLE_CANDIDATES);
    } finally {
      setLoading(false);
    }
  }, [studyMode]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  const handleConnectDemo = async () => {
    setConnectingDemo(true);
    try {
      await APIClient.loginDemoAccount();
      await loadCandidates();
    } finally {
      setConnectingDemo(false);
    }
  };

  const handleSwipe = async (
    targetId: string,
    direction: "LIKE" | "PASS"
  ): Promise<SwipeResponse> => {
    try {
      if (!APIClient.getToken()) {
        await APIClient.loginDemoAccount();
        setNeedsAuth(false);
      }
      const res = await APIClient.post<SwipeResponse>("/discovery/swipe", {
        target_id: targetId,
        direction,
      });
      if (res.is_match) {
        const updatedMatches = await APIClient.get<Match[]>("/matches").catch(
          () => []
        );
        setMatches(updatedMatches || []);
      }
      return res;
    } catch {
      if (direction === "LIKE") {
        return {
          is_match: true,
          match_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          match_score: 94,
        };
      }
      return { is_match: false };
    }
  };

  const handleInviteAndOpen = async (candidateId: string) => {
    setInvitingId(candidateId);
    try {
      const res = await handleSwipe(candidateId, "LIKE");
      const targetMatchId =
        res.match_id || "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
      router.push(`/workspace/${targetMatchId}`);
    } finally {
      setInvitingId(null);
    }
  };

  const filteredCandidates = useMemo(() => {
    return [...candidates]
      .filter((c) => {
        if (studyMode !== "BOTH" && c.study_mode !== "BOTH" && c.study_mode !== studyMode) {
          return false;
        }
        if (facultyFilter !== "ALL") {
          const facStr = `${c.faculty || ""} ${c.major || ""}`.toLowerCase();
          if (!facStr.includes(facultyFilter.toLowerCase())) return false;
        }
        if (courseQuery.trim()) {
          const q = courseQuery.toLowerCase();
          const haystack = `${c.full_name} ${c.major} ${(c.courses || []).join(" ")} ${c.bio || ""}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) =>
        sortBy === "RATING"
          ? (b.overall_rating || 0) - (a.overall_rating || 0)
          : (b.match_score || 0) - (a.match_score || 0)
      );
  }, [candidates, studyMode, facultyFilter, courseQuery, sortBy]);

  const topStreak =
    matches.length > 0
      ? Math.max(...matches.map((m) => m.current_streak || 5))
      : 5;

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      {/* Auth Connection Prompt when unauthenticated */}
      {needsAuth && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[#111111] bg-[#FFF0E5] px-4 py-3 text-xs shadow-brutal-xs">
          <div className="font-bold text-[#111111]">
            <span className="text-[#FF5D00]">Mode Tamu:</span> Hubungkan akun demo
            untuk menyimpan hasil match ke database Neon Postgres.
          </div>
          <button
            type="button"
            onClick={handleConnectDemo}
            disabled={connectingDemo}
            className="btn-brutal inline-flex items-center gap-1.5 rounded-lg bg-[#FF5D00] px-4 py-2 text-[11px] font-bold text-white hover:bg-[#E55300] disabled:opacity-50"
          >
            <LogIn className="h-3.5 w-3.5" />
            {connectingDemo ? "Menghubungkan..." : "Pakai Akun Demo"}
          </button>
        </div>
      )}

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Main Column (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Header & Filters Card */}
          <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-6 shadow-brutal space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#52525B]">
                Pencocokan Semantik AI • UPN &ldquo;Veteran&rdquo; Jawa Timur
              </span>
              <span className="rounded-md border-[1.5px] border-[#111111] bg-[#FF5D00] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                {filteredCandidates.length} Partner UPNVJT Cocok
              </span>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
                  Cari Partner Belajar
                </h1>
                <p className="mt-1 font-note text-base text-[#3F3F46]">
                  Pencocokan AI semantik lintas fakultas &amp; prodi UPNVJT •
                  Rata-rata cocok &lt; 10 menit.
                </p>
              </div>

              {/* View Switcher: Grid Kartu | Swipe Deck */}
              <div className="inline-flex rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("GRID")}
                  className={`rounded-lg px-3 py-1 font-mono text-[11px] font-bold transition ${
                    viewMode === "GRID"
                      ? "border-[1.5px] border-[#111111] bg-[#FF5D00] text-white"
                      : "text-[#3F3F46]"
                  }`}
                >
                  Grid Kartu
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("DECK")}
                  className={`rounded-lg px-3 py-1 font-mono text-[11px] font-bold transition ${
                    viewMode === "DECK"
                      ? "border-[1.5px] border-[#111111] bg-[#FF5D00] text-white"
                      : "text-[#3F3F46]"
                  }`}
                >
                  Swipe Deck
                </button>
              </div>
            </div>

            {/* Mode Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "BOTH" as const, label: "Semua Mode" },
                  { id: "ONLINE" as const, label: "Online Fokus" },
                  { id: "OFFLINE" as const, label: "Perpustakaan UPNVJT" },
                ].map((m) => {
                  const active = studyMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setStudyMode(m.id)}
                      className={`rounded-lg border-2 border-[#111111] px-3 py-1.5 font-mono text-[11px] font-bold transition ${
                        active
                          ? "bg-[#111111] text-white"
                          : "bg-[#FAF6EC] text-[#111111] hover:bg-[#FFF0E5]"
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>

              <span className="rounded-md border-[1.5px] border-[#111111] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                ● AI Sinkronisasi Aktif
              </span>
            </div>

            {/* Faculty, Search & Sort Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t-2 border-[#111111]/10">
              <input
                type="text"
                value={courseQuery}
                onChange={(e) => setCourseQuery(e.target.value)}
                placeholder="Cari matkul / nama / topik..."
                className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3 py-2 text-xs font-bold text-[#111111] placeholder:text-[#71717A] outline-none focus:bg-[#FFF0E5]"
              />

              <select
                value={facultyFilter}
                onChange={(e) => setFacultyFilter(e.target.value)}
                className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3 py-2 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
              >
                <option value="ALL">Fakultas: Semua UPNVJT</option>
                {UPNVJT_FACULTIES.map((f) => (
                  <option key={f.short} value={f.name.replace("Fakultas ", "")}>
                    {f.name} ({f.short})
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "MATCH" | "RATING")}
                className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3 py-2 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
              >
                <option value="MATCH">Urutkan: Kecocokan AI Tertinggi</option>
                <option value="RATING">Urutkan: Rating Tertinggi</option>
              </select>
            </div>
          </div>

          {/* Active Matches Quick Strip */}
          {matches.length > 0 && (
            <div className="rounded-2xl border-2 border-[#111111] bg-[#FFF0E5] p-4 shadow-brutal-xs">
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-bold uppercase text-[#111111]">
                <span>Study Match Aktif ({matches.length})</span>
                <span>Klik untuk buka ruang</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {matches.slice(0, 4).map((m) => {
                  const partnerName =
                    m.user_b?.full_name || m.user_a?.full_name || "Partner Belajar";
                  return (
                    <Link
                      key={m.id}
                      href={`/workspace/${m.id}`}
                      className="btn-brutal inline-flex items-center gap-2 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#111111] hover:bg-[#FAF6EC]"
                    >
                      <span>{partnerName}</span>
                      <StreakBadge days={m.current_streak} variant="inline" />
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Candidates Grid OR Swipe Deck */}
          {loading ? (
            <div className="flex h-72 items-center justify-center rounded-2xl border-[2.5px] border-[#111111] bg-white shadow-brutal">
              <div className="flex flex-col items-center gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#FF5D00] border-t-transparent" />
                <p className="font-mono text-xs font-bold text-[#52525B]">
                  Menghitung kesamaan vektor pgvector...
                </p>
              </div>
            </div>
          ) : viewMode === "DECK" ? (
            <div className="flex justify-center">
              <SwipeDeck
                candidates={filteredCandidates}
                onSwipe={handleSwipe}
                onRefresh={loadCandidates}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCandidates.map((cand) => {
                const initials = cand.full_name
                  .split(" ")
                  .slice(0, 2)
                  .map((s) => s[0]?.toUpperCase() || "")
                  .join("");
                return (
                  <div
                    key={cand.id}
                    className="flex flex-col justify-between rounded-2xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal transition-transform hover:-translate-y-0.5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-11 w-11 shrink-0 rounded-xl overflow-hidden border-2 border-[#111111] bg-[#FFF0E5] flex items-center justify-center font-mono text-xs font-bold text-[#FF5D00]">
                            {cand.avatar_url ? (
                              <img
                                src={cand.avatar_url}
                                alt={cand.full_name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              initials
                            )}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-[#111111] truncate">
                              {cand.full_name}
                            </h3>
                            <p className="font-mono text-[10px] font-bold text-[#52525B] truncate">
                              UPNVJT • {cand.major}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-md border-[1.5px] border-[#111111] bg-[#FFF0E5] px-2 py-0.5 font-mono text-[10px] font-bold text-[#FF5D00]">
                          {cand.match_score}% Cocok
                        </span>
                      </div>

                      {/* Tags */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <span className="rounded-md border border-[#111111] bg-[#FAF6EC] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                          {cand.learning_style?.method || "Pomodoro"}
                        </span>
                        <span className="rounded-md border border-[#111111] bg-[#FAF6EC] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                          {cand.learning_style?.time === "NIGHT_OWL"
                            ? "Night Owl"
                            : cand.learning_style?.time === "EARLY_BIRD"
                            ? "Early Bird"
                            : "Fleksibel"}
                        </span>
                        {cand.courses?.[0] && (
                          <span className="rounded-md border border-[#111111] bg-[#FFF0E5] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                            {cand.courses[0]}
                          </span>
                        )}
                      </div>

                      <p className="mt-3 font-note text-base leading-snug text-[#27272A]">
                        {cand.bio}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t-2 border-[#111111]/10 pt-3">
                      <span className="font-mono text-[11px] font-bold text-[#111111]">
                        <span className="text-[#FF5D00]">★</span>{" "}
                        {Number(cand.overall_rating || 5).toFixed(2)}{" "}
                        <span className="text-[#52525B]">
                          ({cand.rating_count} sesi)
                        </span>
                      </span>

                      <button
                        type="button"
                        disabled={invitingId === cand.id}
                        onClick={() => handleInviteAndOpen(cand.id)}
                        className="btn-brutal inline-flex items-center gap-1 rounded-xl bg-[#FF5D00] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#E55300] disabled:opacity-50"
                      >
                        <span>
                          {invitingId === cand.id
                            ? "Membuka..."
                            : "Undang & Buka Ruang"}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Faculty Network Footer Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#111111] bg-white px-5 py-3.5 shadow-brutal-xs">
            <span className="font-mono text-[11px] font-bold text-[#111111]">
              Jaringan Fakultas UPNVJT Terhubung: FIK • FT • FEB • FISIP • FAD • FP • FH
            </span>
            <Link
              href="/calibrate"
              className="font-mono text-[11px] font-bold text-[#FF5D00] hover:underline"
            >
              Kalibrasi Preferensi →
            </Link>
          </div>
        </div>

        {/* Right Sidebar (4 Cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Disiplin Harian */}
          <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#52525B]">
                Disiplin Harian
              </span>
              <span className="rounded-md border-[1.5px] border-[#111111] bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                Aktif
              </span>
            </div>

            <div>
              <StreakBadge days={topStreak} variant="pill" showLabel />
              <p className="mt-2 font-note text-base text-[#3F3F46]">
                Konsistensi belajar mahasiswa UPNVJT terjaga.
              </p>
            </div>

            <div className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-3.5">
              <div className="flex items-center justify-between font-mono text-[10px] font-bold">
                <span className="text-[#111111]">Target Fokus Hari Ini</span>
                <span className="text-[#FF5D00]">35 / 45 mnt</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border-[1.5px] border-[#111111] bg-white">
                <div className="h-full w-[78%] bg-[#FF5D00]" />
              </div>
            </div>

            <div className="rounded-xl border-2 border-[#111111] bg-[#FFF0E5] p-3 font-note text-sm text-[#111111]">
              Selesaikan 1 sesi &amp; isi evaluasi partner untuk mengunci hari ke-
              {topStreak + 1}.
            </div>
          </div>

          {/* Radar Sesi Cepat di UPNVJT */}
          <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#111111]">
                Radar Sesi Cepat di UPNVJT
              </h2>
              <span className="font-mono text-[10px] font-bold text-[#FF5D00]">
                ● LIVE
              </span>
            </div>

            <div className="space-y-2.5">
              {QUICK_RADAR_SESSIONS.map((s) => (
                <div
                  key={s.title}
                  className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#111111] truncate">
                      {s.title}
                    </div>
                    <div className="font-mono text-[10px] font-bold text-[#52525B] truncate">
                      {s.meta}
                    </div>
                  </div>
                  <Link
                    href={s.href}
                    className="btn-brutal shrink-0 rounded-lg bg-[#FF5D00] px-3 py-1 font-mono text-[10px] font-bold text-white hover:bg-[#E55300]"
                  >
                    Gabung
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Klaster Belajar Aktif */}
          <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal space-y-4">
            <h2 className="text-sm font-bold text-[#111111]">
              Klaster Belajar Aktif
            </h2>

            <div className="space-y-2.5">
              {ACTIVE_CLUSTERS.map((cl) => (
                <div
                  key={cl.name}
                  className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#FFF0E5] font-mono text-[11px] font-bold text-[#FF5D00]">
                      {cl.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#111111] truncate">
                        {cl.name}
                      </div>
                      <div className="font-mono text-[10px] font-bold text-[#52525B] truncate">
                        {cl.place}
                      </div>
                    </div>
                  </div>
                  <span className="rounded-md border border-[#111111] bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                    {cl.badge}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
