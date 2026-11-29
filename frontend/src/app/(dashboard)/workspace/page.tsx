"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { APIClient } from "@/lib/api-client";
import { CreateRoomModal } from "@/components/workspace/create-room-modal";
import { Match, StudySchedule } from "@/types";

type TabKey = "ACTIVE" | "UPCOMING" | "ARCHIVE";

const WEEK_DAYS = [
  { day: "Sen", date: "19" },
  { day: "Sel", date: "20" },
  { day: "Rab", date: "21", active: true },
  { day: "Kam", date: "22" },
  { day: "Jum", date: "23" },
  { day: "Sab", date: "24" },
  { day: "Min", date: "25" },
];

export default function WorkspaceHubPage() {
  const [tab, setTab] = useState<TabKey>("ACTIVE");
  const [matches, setMatches] = useState<Match[]>([]);
  const [schedules, setSchedules] = useState<StudySchedule[]>([]);
  const [createOpen, setCreateOpen] = useState(false);

  // Quick Schedule Form State
  const [partner, setPartner] = useState("Nadia Putri • Sistem Informasi (FIK)");
  const [topic, setTopic] = useState("");
  const [quickMode, setQuickMode] = useState<"ONLINE" | "OFFLINE">("ONLINE");
  const [duration, setDuration] = useState("50");
  const [sending, setSending] = useState(false);
  const [sentOk, setSentOk] = useState(false);

  const primaryMatchId =
    matches[0]?.id || "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

  useEffect(() => {
    if (!APIClient.getToken()) return;
    APIClient.get<Match[]>("/matches")
      .then((list) => {
        if (list && list.length > 0) {
          setMatches(list);
          return APIClient.get<StudySchedule[]>(
            `/workspace/${list[0].id}/schedules`
          );
        }
        return [];
      })
      .then((scheds) => {
        if (scheds) setSchedules(scheds);
      })
      .catch(() => {});
  }, []);

  const handleQuickSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setSending(true);
    setSentOk(false);
    try {
      if (APIClient.getToken()) {
        const created = await APIClient.post<StudySchedule>(
          `/workspace/${primaryMatchId}/schedules`,
          {
            title: topic.trim(),
            scheduled_at: new Date(Date.now() + 7200 * 1000).toISOString(),
            study_mode: quickMode,
            location_details:
              quickMode === "ONLINE"
                ? "Google Meet + Workspace UPNVJT"
                : "Perpustakaan Pusat UPNVJT Lt. 2",
          }
        ).catch(() => null);
        if (created) {
          setSchedules((prev) => [created, ...prev]);
        }
      }
      setTopic("");
      setSentOk(true);
      setTimeout(() => setSentOk(false), 2500);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-block rounded-md border-2 border-[#111111] bg-[#FFF0E5] px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FF5D00] shadow-brutal-xs">
            Manajemen Sesi &amp; Akuntabilitas Sinkron • UPN &ldquo;Veteran&rdquo; Jawa Timur
          </div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
            Ruang &amp; Jadwal Belajar
          </h1>
          <p className="mt-1 font-note text-lg text-[#3F3F46]">
            Kelola ruang fokus langsung, koordinasi sprint lomba, dan jadwal
            belajar terverifikasi antar-prodi UPNVJT.
          </p>
        </div>

        <div className="rounded-xl border-2 border-[#111111] bg-white px-4 py-2.5 shadow-brutal-xs">
          <div className="font-mono text-[9px] font-bold uppercase text-[#52525B]">
            Indeks Akuntabilitas
          </div>
          <div className="font-mono text-sm font-bold text-[#111111]">
            <span className="text-[#FF5D00]">★</span> 99.4% Sesi Tepat Waktu
          </div>
        </div>
      </div>

      {/* Filter Tabs + Create Room Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { key: "ACTIVE" as const, label: "Ruang Aktif (3)" },
            {
              key: "UPCOMING" as const,
              label: `Jadwal Mendatang (${Math.max(schedules.length, 2)})`,
            },
            { key: "ARCHIVE" as const, label: "Arsip Catatan (12)" },
          ].map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`rounded-xl border-2 border-[#111111] px-4 py-2 font-mono text-xs font-bold transition ${
                  active
                    ? "bg-[#FF5D00] text-white shadow-brutal-xs"
                    : "bg-white text-[#111111] hover:bg-[#FFF0E5]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="btn-brutal rounded-xl bg-[#FF5D00] px-4 py-2 font-mono text-xs font-bold text-white hover:bg-[#E55300]"
        >
          + Buat Ruang Belajar
        </button>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Main Column: Study Rooms & Schedules (8 Cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Dynamic Schedules Created by User */}
          {schedules.map((sched) => (
            <div
              key={sched.id}
              className="rounded-2xl border-[2.5px] border-[#111111] bg-[#FFF0E5] p-5 shadow-brutal"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md border-[1.5px] border-[#111111] bg-[#FF5D00] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                  TERJADWAL BARU
                </span>
                <span className="font-mono text-[11px] font-bold text-[#111111]">
                  {sched.study_mode} • {sched.location_details}
                </span>
              </div>
              <h3 className="mt-3 text-lg font-bold text-[#111111]">
                {sched.title}
              </h3>
              <div className="mt-4 flex justify-end">
                <Link
                  href={`/workspace/${primaryMatchId}`}
                  className="btn-brutal inline-flex items-center gap-1.5 rounded-xl bg-[#FF5D00] px-4 py-2 text-xs font-bold text-white hover:bg-[#E55300]"
                >
                  <span>Masuk ke Ruang</span>
                  <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
                </Link>
              </div>
            </div>
          ))}

          {/* Room Card 1: Featured Live Session */}
          {(tab === "ACTIVE" || tab === "ARCHIVE") && (
            <div className="rounded-2xl border-[3px] border-[#111111] bg-[#FFF0E5] p-6 shadow-brutal-lg space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md border-[1.5px] border-[#111111] bg-[#FF5D00] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    ● SEDANG BERLANGSUNG
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[#111111]">
                    UPNVJT (Fasilkom × FEB)
                  </span>
                </div>
                <span className="rounded-md border border-[#111111] bg-white px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                  Pomodoro 50/10
                </span>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded border border-[#111111] bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-[#FF5D00]">
                    Lomba
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[#52525B]">
                    Sprint 03 — Arsitektur &amp; pgvector
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-bold text-[#111111]">
                  Persiapan Lomba STACK 2026 — Arsitektur Web &amp; API
                </h2>
                <p className="mt-1 font-note text-base text-[#27272A]">
                  Optimasi kueri Postgres pgvector, sinkronisasi SSE real-time, dan
                  persiapan demo bersama tim UPNVJT.
                </p>
              </div>

              <div className="rounded-xl border-2 border-[#111111] bg-white p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-bold">
                  <span className="text-[#111111]">
                    Nadia Putri (SI) • Dimas R. (Sains Data)
                  </span>
                  <span className="text-[#FF5D00]">Target Sprint 78% Selesai</span>
                </div>
                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full border-[1.5px] border-[#111111] bg-[#FAF6EC]">
                  <div className="h-full w-[78%] bg-[#FF5D00]" />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-bold text-[#111111]">
                    Hari ini, 19.30–21.00 WIB • Google Meet + Workspace
                  </span>
                  <span className="rounded-md border border-[#111111] bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                    Anti-Mangkir Terverifikasi
                  </span>
                </div>

                <Link
                  href={`/workspace/${primaryMatchId}`}
                  className="btn-brutal inline-flex items-center gap-1.5 rounded-xl bg-[#FF5D00] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#E55300]"
                >
                  <span>Masuk ke Ruang</span>
                  <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                </Link>
              </div>
            </div>
          )}

          {/* Room Card 2: Upcoming Today */}
          {(tab === "ACTIVE" || tab === "UPCOMING") && (
            <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md border border-[#111111] bg-[#FAF6EC] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                  TERJADWAL • HARI INI 21.00 WIB
                </span>
                <span className="font-mono text-[10px] font-bold text-[#52525B]">
                  Ruang Fokus Pomodoro 50/10
                </span>
              </div>

              <h3 className="text-lg font-bold text-[#111111]">
                Sprint Latihan UTS Teori Probabilitas
              </h3>
              <p className="font-note text-base text-[#3F3F46]">
                Review distribusi Poisson, variabel acak kontinu, dan latihan bank
                soal UTS bersama Raka Pratama (Manajemen FEB).
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#111111]/10 pt-3">
                <span className="font-mono text-[11px] font-bold text-[#52525B]">
                  Online • Ruang Fokus Virtual UPNVJT
                </span>
                <Link
                  href={`/workspace/${primaryMatchId}`}
                  className="btn-brutal rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#111111] hover:bg-[#FFF0E5]"
                >
                  Buka Catatan Persiapan
                </Link>
              </div>
            </div>
          )}

          {/* Room Card 3: Scheduled Tomorrow */}
          {(tab === "ACTIVE" || tab === "UPCOMING" || tab === "ARCHIVE") && (
            <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md border border-[#111111] bg-[#FAF6EC] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                  TERJADWAL • BESOK 13.00 WIB
                </span>
                <span className="rounded-md border border-[#111111] bg-[#FFF0E5] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#FF5D00]">
                  Tatap Muka Kampus
                </span>
              </div>

              <h3 className="text-lg font-bold text-[#111111]">
                Review Algoritma &amp; Struktur Data
              </h3>
              <p className="font-note text-base text-[#3F3F46]">
                Bahas Graph Traversal (BFS/DFS), Dynamic Programming, dan desain UI
                bersama Alya Zahra (DKV FAD).
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#111111]/10 pt-3">
                <span className="font-mono text-[11px] font-bold text-[#52525B]">
                  Perpustakaan Pusat UPNVJT Lt. 2 (Ruang Diskusi)
                </span>
                <Link
                  href={`/workspace/${primaryMatchId}`}
                  className="btn-brutal rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#111111] hover:bg-[#FFF0E5]"
                >
                  Detail Jadwal &amp; Lokasi
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Weekly Agenda & Quick Schedule Form (4 Cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Agenda Minggu Ini */}
          <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#111111]">
                  Agenda Minggu Ini
                </h2>
                <p className="font-mono text-[10px] font-bold text-[#52525B]">
                  UPN &ldquo;Veteran&rdquo; Jawa Timur
                </p>
              </div>
              <span className="rounded border border-[#111111] bg-[#FAF6EC] px-2 py-0.5 font-mono text-[10px] font-bold">
                WIB (UTC+7)
              </span>
            </div>

            {/* 7-Day Strip */}
            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEK_DAYS.map((d) => (
                <div
                  key={d.date}
                  className={`rounded-lg border-[1.5px] py-1.5 ${
                    d.active
                      ? "border-[#111111] bg-[#FF5D00] text-white shadow-[2px_2px_0px_#111111]"
                      : "border-transparent bg-[#FAF6EC] text-[#111111]"
                  }`}
                >
                  <div className="font-mono text-[9px] font-bold">{d.day}</div>
                  <div className="font-mono text-xs font-bold">{d.date}</div>
                </div>
              ))}
            </div>

            {/* Today's Timeline */}
            <div className="space-y-2.5 border-t-2 border-[#111111]/10 pt-3">
              <div className="rounded-xl border border-[#111111]/25 bg-[#FAF6EC] p-2.5 opacity-75">
                <div className="font-mono text-[10px] font-bold text-[#52525B]">
                  14.00 – 15.30 WIB • Selesai
                </div>
                <div className="text-xs font-bold text-[#111111] line-through">
                  Sesi Review Grafik Lab FIK
                </div>
              </div>

              <div className="rounded-xl border-2 border-[#111111] bg-[#FFF0E5] p-3">
                <div className="flex items-center justify-between font-mono text-[10px] font-bold">
                  <span className="text-[#FF5D00]">19.30 – 21.00 WIB</span>
                  <span className="rounded bg-[#FF5D00] px-1.5 py-0.5 text-[9px] text-white">
                    LIVE FOCUS
                  </span>
                </div>
                <div className="mt-1 text-xs font-bold text-[#111111]">
                  Persiapan Lomba STACK 2026
                </div>
              </div>

              <div className="rounded-xl border-2 border-[#111111] bg-white p-3">
                <div className="font-mono text-[10px] font-bold text-[#52525B]">
                  21.00 – 22.00 WIB
                </div>
                <div className="mt-0.5 text-xs font-bold text-[#111111]">
                  Sprint UTS Teori Probabilitas
                </div>
              </div>
            </div>
          </div>

          {/* Jadwalkan Sesi Baru */}
          <form
            onSubmit={handleQuickSchedule}
            className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal space-y-4"
          >
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#FF5D00]">
                Akselerasi Sesi
              </span>
              <h2 className="mt-1 text-base font-bold text-[#111111]">
                Jadwalkan Sesi Baru
              </h2>
              <p className="font-note text-sm text-[#3F3F46]">
                Kirim undangan belajar sinkron ke sesama mahasiswa UPNVJT.
              </p>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-bold uppercase text-[#111111]">
                Pilih Partner UPNVJT
              </label>
              <select
                value={partner}
                onChange={(e) => setPartner(e.target.value)}
                className="mt-1 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3 py-2 text-xs font-bold text-[#111111] outline-none"
              >
                <option>Nadia Putri • Sistem Informasi (FIK)</option>
                <option>Raka Pratama • Manajemen (FEB)</option>
                <option>Alya Zahra • DKV (FAD)</option>
                <option>Arif Kurniawan • Teknik Industri (FT)</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-bold uppercase text-[#111111]">
                Topik / Mata Kuliah
              </label>
              <input
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Contoh: Latihan Soal Teori Probabilitas..."
                className="mt-1 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3 py-2 text-xs font-bold text-[#111111] placeholder:text-[#71717A] outline-none focus:bg-[#FFF0E5]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] font-bold uppercase text-[#111111]">
                Mode &amp; Lokasi
              </label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setQuickMode("ONLINE")}
                  className={`rounded-xl border-2 border-[#111111] py-2 text-xs font-bold ${
                    quickMode === "ONLINE"
                      ? "bg-[#FF5D00] text-white"
                      : "bg-[#FAF6EC] text-[#111111]"
                  }`}
                >
                  Online (GMeet)
                </button>
                <button
                  type="button"
                  onClick={() => setQuickMode("OFFLINE")}
                  className={`rounded-xl border-2 border-[#111111] py-2 text-xs font-bold ${
                    quickMode === "OFFLINE"
                      ? "bg-[#FF5D00] text-white"
                      : "bg-[#FAF6EC] text-[#111111]"
                  }`}
                >
                  Perpus UPNVJT
                </button>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-bold uppercase text-[#111111]">
                Durasi Pomodoro
              </label>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {["25", "50", "90"].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    className={`rounded-lg border-2 border-[#111111] py-1.5 font-mono text-[11px] font-bold ${
                      duration === d
                        ? "bg-[#FFF0E5] text-[#FF5D00]"
                        : "bg-white text-[#111111]"
                    }`}
                  >
                    {d} Mnt
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={sending}
              className="btn-brutal w-full rounded-xl bg-[#FF5D00] py-3 text-xs font-bold text-white hover:bg-[#E55300] disabled:opacity-50"
            >
              {sending
                ? "Mengirim..."
                : sentOk
                ? "✓ Undangan Jadwal Terkirim!"
                : "Kirim Undangan Jadwal →"}
            </button>
          </form>
        </div>
      </div>

      <CreateRoomModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        defaultMatchId={primaryMatchId}
      />
    </div>
  );
}
