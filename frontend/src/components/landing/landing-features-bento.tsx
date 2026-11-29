"use client";

import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { useLandingLive } from "./landing-live-provider";

const FALLBACK_CANDIDATES = [
  {
    id: "f1",
    full_name: "Nadia Putri",
    university: 'UPN "Veteran" Jawa Timur',
    major: "Sistem Informasi (Fasilkom)",
    study_mode: "BOTH" as const,
    learning_style: {
      time: "NIGHT_OWL" as const,
      place: "CAFE" as const,
      method: "POMODORO" as const,
    },
    courses: ["Basis Data", "Algoritma"],
    overall_rating: 4.95,
    match_score: 94,
  },
  {
    id: "f2",
    full_name: "Raka Pratama",
    university: 'UPN "Veteran" Jawa Timur',
    major: "Manajemen (FEB)",
    study_mode: "OFFLINE" as const,
    learning_style: {
      time: "FLEXIBLE" as const,
      place: "CAMPUS" as const,
      method: "DISCUSSION" as const,
    },
    courses: ["Manajemen Keuangan", "PKM-K"],
    overall_rating: 4.9,
    match_score: 89,
  },
];

export function LandingFeaturesBento() {
  const { overview } = useLandingLive();
  const candidates =
    overview?.featured_candidates && overview.featured_candidates.length >= 2
      ? overview.featured_candidates.slice(0, 2)
      : FALLBACK_CANDIDATES;

  const avgRating = overview?.stats?.avg_rating
    ? overview.stats.avg_rating.toFixed(2)
    : "4.95";
  const totalStudents = overview?.stats?.total_students ?? 6;
  const totalUniversities = overview?.stats?.total_universities ?? 4;
  const recentChat = overview?.recent_chat;

  return (
    <section
      id="fitur"
      className="border-t-[2.5px] border-[#111111] bg-[#FAF6EC] px-4 py-20 sm:px-6 sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        {/* Left-Aligned Header */}
        <div className="max-w-2xl">
          <div className="inline-block -rotate-1 rounded-md border-2 border-[#111111] bg-[#FF5D00] px-3 py-0.5 font-hand text-lg font-bold text-white shadow-brutal-xs">
            Fitur Utama
          </div>

          <h2 className="mt-4 text-3xl font-bold tracking-[-0.025em] leading-[1.15] text-[#111111] sm:text-4xl">
            Dibuat untuk belajar bareng yang serius,{" "}
            <span className="marker-orange">bukan sekadar basa-basi.</span>
          </h2>

          <p className="mt-3.5 font-note text-lg leading-relaxed text-[#3F3F46]">
            Dari pencocokan profil sampai ruang catatan bersama, semua dibuat agar
            sesi belajarmu benar-benar jalan.
          </p>
        </div>

        {/* 2x2 Brutalist Bento Grid */}
        <div className="relative mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Card 1: AI Semantic Matching */}
          <div className="flex flex-col justify-between rounded-xl border-[2.5px] border-[#111111] bg-white p-6 shadow-brutal transition-transform hover:-translate-y-0.5">
            <div>
              <span className="inline-block rounded-md border-2 border-[#111111] bg-[#FF5D00] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                AI Semantic Matching
              </span>

              <h3 className="mt-4 text-xl font-bold tracking-tight text-[#111111]">
                Pencocokan Teman Belajar AI Semantik
              </h3>
              <p className="mt-1.5 font-note text-base leading-snug text-[#3F3F46]">
                Google text-embedding-004 &amp; pgvector memetakan mata kuliah, gaya
                belajar, dan jadwal luang untuk menemukan partner yang cocok.
              </p>

              {/* Micro-UI: Side-by-side Candidate Match Cards */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {candidates.map((cand, idx) => {
                  const isFirst = idx === 0;
                  const modeLabel =
                    cand.study_mode === "BOTH"
                      ? "Daring / Luring"
                      : cand.study_mode === "ONLINE"
                      ? "Daring"
                      : "Luring";
                  return (
                    <div
                      key={cand.id}
                      className={`rounded-lg border-2 border-[#111111] p-3.5 shadow-brutal-xs ${
                        isFirst ? "bg-[#FFF0E5]" : "bg-[#FAF6EC]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded border-[1.5px] border-[#111111] px-2 py-0.5 font-mono text-[10px] font-bold ${
                            isFirst
                              ? "bg-[#FF5D00] text-white"
                              : "bg-white text-[#111111]"
                          }`}
                        >
                          {cand.match_score}% MATCH
                        </span>
                        <span className="font-mono text-[10px] font-bold text-[#111111]">
                          {modeLabel}
                        </span>
                      </div>
                      <div className="mt-2.5 text-sm font-bold text-[#111111] truncate">
                        {cand.full_name}
                      </div>
                      <div className="text-[11px] font-medium text-[#27272A] truncate">
                        {cand.major} • {cand.university}
                      </div>
                      <div className="mt-1.5 font-mono text-[10px] font-bold text-[#3F3F46] truncate">
                        {cand.courses?.[0] || "Struktur Data"} •{" "}
                        {cand.learning_style?.method || "Pomodoro"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <Link
              href="/discovery"
              className="mt-5 flex items-center justify-between border-t-2 border-[#111111] pt-3.5 font-mono text-xs font-bold text-[#111111] hover:text-[#FF5D00]"
            >
              <span>Cosine similarity 768-dimensi (pgvector)</span>
              <ArrowRight className="h-4 w-4 stroke-[2.5]" />
            </Link>
          </div>

          {/* Card 2: Cross-Faculty Collaboration UPNVJT */}
          <div className="flex flex-col justify-between rounded-xl border-[2.5px] border-[#111111] bg-white p-6 shadow-brutal transition-transform hover:-translate-y-0.5">
            <div>
              <span className="inline-block rounded-md border-2 border-[#111111] bg-[#FFF0E5] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Lintas Fakultas &amp; Prodi
              </span>

              <h3 className="mt-4 text-xl font-bold tracking-tight text-[#111111]">
                Kolaborasi Lintas Fakultas &amp; Prodi UPNVJT
              </h3>
              <p className="mt-1.5 font-note text-base leading-snug text-[#3F3F46]">
                Runtuhkan sekat antar-gedung fakultas di UPN &ldquo;Veteran&rdquo; Jawa Timur.
                Satukan mahasiswa Fasilkom, FEB, FAD, FT, FISIP, FP, dan FH dalam satu tim.
              </p>

              {/* Micro-UI: Faculty Rows */}
              <div className="mt-5 space-y-2.5">
                <div className="flex items-center justify-between rounded-lg border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2.5 shadow-brutal-xs">
                  <span className="text-xs font-bold text-[#111111]">
                    Fasilkom × FEB × FAD • Tim Lomba &amp; Riset
                  </span>
                  <span className="rounded border-[1.5px] border-[#111111] bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                    AKTIF
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2.5 shadow-brutal-xs">
                  <span className="text-xs font-bold text-[#111111]">
                    7 Fakultas &amp; 27+ Prodi UPNVJT Terhubung
                  </span>
                  <span className="rounded border-[1.5px] border-[#111111] bg-[#FF5D00] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                    TERBUKA
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 border-t-2 border-[#111111] pt-3.5 font-hand text-base font-bold text-[#111111]">
              Mendukung SDG 4 (Pendidikan Berkualitas) &amp; SDG 10
            </div>
          </div>

          {/* Card 3: Anti Free-Rider Accountability */}
          <div
            id="keunggulan"
            className="flex flex-col justify-between rounded-xl border-[2.5px] border-[#111111] bg-white p-6 shadow-brutal transition-transform hover:-translate-y-0.5"
          >
            <div>
              <span className="inline-block rounded-md border-2 border-[#111111] bg-[#FF5D00] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                Anti Free-Rider
              </span>

              <h3 className="mt-4 text-xl font-bold tracking-tight text-[#111111]">
                Akuntabilitas Anti-Free-Rider
              </h3>
              <p className="mt-1.5 font-note text-base leading-snug text-[#3F3F46]">
                Chat Streak hanya bertambah lewat evaluasi belajar dua arah dan sistem
                peer-rating 1–5 bintang untuk menekan social loafing.
              </p>

              {/* Micro-UI: Reputation Progress Card */}
              <div className="mt-5 rounded-lg border-2 border-[#111111] bg-[#FFF0E5] p-4 shadow-brutal-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                    Skor Komitmen &amp; Reputasi
                  </span>
                  <span className="inline-flex items-center gap-1 rounded border-[1.5px] border-[#111111] bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#111111]">
                    <Star className="h-3.5 w-3.5 fill-[#FF5D00] text-[#FF5D00]" />
                    {avgRating} / 5.0
                  </span>
                </div>

                <div className="mt-3 h-3 w-full overflow-hidden rounded-full border-2 border-[#111111] bg-white">
                  <div className="h-full w-[92%] bg-[#FF5D00] border-r-2 border-[#111111]" />
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="text-[#111111]">
                    65% penurunan free-rider (Donia et al.)
                  </span>
                  <span className="font-mono text-[#3F3F46]">
                    {totalStudents} profil
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 border-t-2 border-[#111111] pt-3.5 font-hand text-base font-bold text-[#111111]">
              Menjawab keluhan 94.9% mahasiswa korban ghosting tim
            </div>
          </div>

          {/* Card 4: Notion-like Canvas & Live Streaming */}
          <div className="flex flex-col justify-between rounded-xl border-[2.5px] border-[#111111] bg-white p-6 shadow-brutal transition-transform hover:-translate-y-0.5">
            <div>
              <span className="inline-block rounded-md border-2 border-[#111111] bg-[#FFF0E5] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Workspace &amp; Streaming
              </span>

              <h3 className="mt-4 text-xl font-bold tracking-tight text-[#111111]">
                Kanvas ala Notion &amp; Streaming Langsung
              </h3>
              <p className="mt-1.5 font-note text-base leading-snug text-[#3F3F46]">
                Kelola to-do list, rangkuman materi bersama, agenda belajar, dan
                obrolan global real-time berbasis Server-Sent Events (SSE).
              </p>

              {/* Micro-UI: Collaborative Note & Live SSE Snippet */}
              <div className="mt-5 rounded-lg border-2 border-[#111111] bg-[#FAF6EC] p-4 shadow-brutal-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                    {recentChat ? "Live Global Stream" : "Catatan Kolaboratif"}
                  </span>
                  <span className="rounded border-[1.5px] border-[#111111] bg-[#FF5D00] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                    SSE LIVE
                  </span>
                </div>
                <div className="mt-2.5 rounded-lg border-2 border-[#111111] bg-white px-3 py-2.5 font-mono text-xs leading-relaxed text-[#111111]">
                  {recentChat ? (
                    <>
                      <span className="font-bold bg-[#FFF0E5] text-[#FF5D00] px-1">
                        @{recentChat.sender_name}:
                      </span>{" "}
                      {recentChat.message}
                    </>
                  ) : (
                    <>
                      <span className="font-bold bg-[#FFF0E5] text-[#FF5D00] px-1">
                        # Target Bab 4: Graf &amp; Dijkstra
                      </span>{" "}
                      — Selesai 4 soal latihan, lanjut diskusi via Google Meet Sabtu
                      19.30 WIB.
                    </>
                  )}
                </div>
              </div>
            </div>

            <Link
              href="/global-chat"
              className="mt-5 flex items-center justify-between border-t-2 border-[#111111] pt-3.5 font-mono text-xs font-bold text-[#111111] hover:text-[#FF5D00]"
            >
              <span>Buka obrolan real-time Global Stream</span>
              <ArrowRight className="h-4 w-4 stroke-[2.5]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
