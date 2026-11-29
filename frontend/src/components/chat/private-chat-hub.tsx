"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Search,
  Send,
  CalendarPlus,
  ArrowRight,
  ExternalLink,
  CheckCheck,
  ShieldCheck,
  Clock,
  FileText,
  BookOpen,
  Code,
  Paperclip,
} from "lucide-react";
import { APIClient } from "@/lib/api-client";
import { Match } from "@/types";
import { StreakBadge } from "@/components/layout/streak-badge";
import { GlobalCampusHub } from "@/components/chat/global-campus-hub";

interface ChatMessage {
  id: string;
  sender: "partner" | "me";
  text?: string;
  time: string;
  status?: string;
  inviteCard?: {
    title: string;
    subtitle: string;
    pomodoro: string;
    chips: string[];
    matchId: string;
    streakDays: number;
  };
}

interface PartnerThread {
  id: string;
  matchId: string;
  name: string;
  initials: string;
  avatarUrl?: string;
  faculty: string;
  major: string;
  batch: string;
  university: string;
  matchScore: number;
  streak: number;
  reliability: string;
  verifiedSessions: number;
  freeRiderRate: string;
  focusTopic: string;
  lastSeen: string;
  docTitle: string;
  docUpdated: string;
  todaySchedule: {
    title: string;
    time: string;
    location: string;
  };
  messages: ChatMessage[];
}

const INITIAL_THREADS: PartnerThread[] = [
  {
    id: "nadia",
    matchId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    name: "Nadia Putri",
    initials: "NP",
    faculty: "FIK",
    major: "Sistem Informasi",
    batch: "'25",
    university: 'UPN "Veteran" Jawa Timur',
    matchScore: 96,
    streak: 12,
    reliability: "5.0",
    verifiedSessions: 41,
    freeRiderRate: "0.0%",
    focusTopic: "Distributed Systems & AI Vector",
    lastSeen: "Baru saja",
    docTitle: "Target Belajar Bab 4: Struktur Data & Graf",
    docUpdated: "Terakhir diedit 5 menit lalu oleh Nadia",
    todaySchedule: {
      title: "Sprint Pengujian Latensi P99 Redis",
      time: "20.00 WIB (50 Menit)",
      location: "Google Meet + Workspace STACK",
    },
    messages: [
      {
        id: "m1",
        sender: "partner",
        text: "Halo! Aku lihat target kita sama-sama persiapan lomba STACK 2026 & optimasi backend Golang. Malam ini mau sesi fokus 50 menit?",
        time: "19.40 WIB",
      },
      {
        id: "m2",
        sender: "me",
        text: "Halo Nadia! Pas banget, aku juga lagi ngerjain arsitektur API-nya. Yuk langsung buka ruang kolaborasi jam 20.00 WIB.",
        time: "19.41 WIB",
        status: "Terkirim & Dibaca",
      },
      {
        id: "m3",
        sender: "me",
        time: "19.41 WIB",
        inviteCard: {
          title: "Undangan Ruang Kolaborasi",
          subtitle: "Sprint STACK 2026 • Live Sync Workspace",
          pomodoro: "Pomodoro 50/10",
          chips: ["50 Menit Pomodoro", "Catatan Sinkron", "Anti-Mangkir Terkunci"],
          matchId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          streakDays: 12,
        },
      },
      {
        id: "m4",
        sender: "partner",
        text: "Oke sip, undangannya udah aku terima. Kita mulai sprint Redis jam 20.00 ya!",
        time: "19.42 WIB",
      },
    ],
  },
  {
    id: "raka",
    matchId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    name: "Raka Pratama",
    initials: "RP",
    faculty: "FTI",
    major: "Teknik Industri",
    batch: "'25",
    university: 'UPN "Veteran" Jawa Timur',
    matchScore: 94,
    streak: 7,
    reliability: "4.92",
    verifiedSessions: 26,
    freeRiderRate: "0.0%",
    focusTopic: "Teori Probabilitas & Pemodelan Stokastik",
    lastSeen: "14m lalu",
    docTitle: "Rangkuman Distribusi Poisson & Latihan UTS",
    docUpdated: "Terakhir diedit 1 jam lalu oleh Raka",
    todaySchedule: {
      title: "Sprint Latihan UTS Teori Probabilitas",
      time: "21.00 WIB (50 Menit)",
      location: "Google Meet UPNVJT",
    },
    messages: [
      {
        id: "r1",
        sender: "partner",
        text: "Makasih rangkuman Teori Probabilitas kemarin! Malam ini lanjut bahas 5 soal distribusi kontinu ya?",
        time: "18.50 WIB",
      },
      {
        id: "r2",
        sender: "me",
        text: "Sama-sama Raka! Siap, nanti jam 21.00 WIB kita bahas bareng di ruang belajar.",
        time: "19.05 WIB",
        status: "Terkirim & Dibaca",
      },
    ],
  },
  {
    id: "alya",
    matchId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    name: "Alya Zahra",
    initials: "AZ",
    faculty: "FAD",
    major: "Desain Komunikasi Visual",
    batch: "'25",
    university: 'UPN "Veteran" Jawa Timur',
    matchScore: 91,
    streak: 105,
    reliability: "4.98",
    verifiedSessions: 34,
    freeRiderRate: "0.0%",
    focusTopic: "UI/UX Design System & Prototyping",
    lastSeen: "1j lalu",
    docTitle: "Audit Komponen Brutalist & User Flow",
    docUpdated: "Terakhir diedit 3 jam lalu oleh Alya",
    todaySchedule: {
      title: "Review Wireframe & Micro-Interaction",
      time: "Besok 15.00 WIB",
      location: "Perpustakaan Pusat UPNVJT Lt. 2",
    },
    messages: [
      {
        id: "a1",
        sender: "partner",
        text: "Aku sudah rapihin token warna dan komponen tombol untuk tim lomba kita. Besok ketemu di Perpus Pusat Lt. 2 ya?",
        time: "17.20 WIB",
      },
    ],
  },
  {
    id: "dimas-a",
    matchId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    name: "Dimas Alfafizi",
    initials: "DA",
    faculty: "FTI",
    major: "Teknik Kimia",
    batch: "'26",
    university: 'UPN "Veteran" Jawa Timur',
    matchScore: 89,
    streak: 5,
    reliability: "4.88",
    verifiedSessions: 19,
    freeRiderRate: "0.0%",
    focusTopic: "Kalkulus II & Neraca Massa",
    lastSeen: "2j lalu",
    docTitle: "Latihan Integral Lipat & Neraca Energi",
    docUpdated: "Terakhir diedit kemarin",
    todaySchedule: {
      title: "Silent Co-Working 90 Menit",
      time: "Besok 19.00 WIB",
      location: "Ruang Baca Perpustakaan Pusat",
    },
    messages: [
      {
        id: "d1",
        sender: "partner",
        text: "Besok malam jadi silent co-working 90 menit buat beresin tugas Kalkulus II?",
        time: "16.10 WIB",
      },
    ],
  },
];

interface PrivateChatHubProps {
  initialTab?: "private" | "global";
}

export function PrivateChatHub({ initialTab = "private" }: PrivateChatHubProps) {
  const [activeTab, setActiveTab] = useState<"private" | "global">(initialTab);
  const [threads, setThreads] = useState<PartnerThread[]>(INITIAL_THREADS);
  const [selectedId, setSelectedId] = useState<string>("nadia");
  const [searchQuery, setSearchQuery] = useState("");
  const [draft, setDraft] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Merge real matched partners if authenticated
  useEffect(() => {
    if (!APIClient.getToken()) return;
    APIClient.get<Match[]>("/matches")
      .then((matches) => {
        if (!matches || matches.length === 0) return;
        setThreads((prev) => {
          const updated = [...prev];
          matches.forEach((m) => {
            const partner = m.user_b || m.user_a;
            if (!partner?.full_name) return;
            const existingIdx = updated.findIndex(
              (t) =>
                t.matchId === m.id ||
                t.name.toLowerCase() === partner.full_name.toLowerCase()
            );
            const initials = partner.full_name
              .split(" ")
              .map((w: string) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();
            if (existingIdx >= 0) {
              updated[existingIdx] = {
                ...updated[existingIdx],
                matchId: m.id,
                streak: m.current_streak || updated[existingIdx].streak,
                matchScore: m.match_score || updated[existingIdx].matchScore,
                avatarUrl: partner.avatar_url || undefined,
              };
            } else {
              updated.push({
                id: m.id,
                matchId: m.id,
                name: partner.full_name,
                initials,
                avatarUrl: partner.avatar_url || undefined,
                faculty: partner.faculty || "UPNVJT",
                major: partner.major || "Informatika",
                batch: "'25",
                university: partner.university || 'UPN "Veteran" Jawa Timur',
                matchScore: m.match_score || 92,
                streak: m.current_streak || 3,
                reliability: String(partner.overall_rating || "4.9"),
                verifiedSessions: partner.rating_count || 12,
                freeRiderRate: "0.0%",
                focusTopic: partner.bio || "Kolaborasi Belajar Terstruktur",
                lastSeen: "Aktif",
                docTitle: `Catatan Bersama: ${partner.full_name}`,
                docUpdated: "Sinkronisasi real-time aktif",
                todaySchedule: {
                  title: "Sesi Fokus Pomodoro 50/10",
                  time: "20.00 WIB",
                  location: "Google Meet + Workspace",
                },
                messages: [
                  {
                    id: `init-${m.id}`,
                    sender: "partner",
                    text: `Halo! Kita sudah cocok ${m.match_score || 92}%. Yuk atur jadwal belajar bareng di workspace!`,
                    time: "Hari ini",
                  },
                ],
              });
            }
          });
          return updated;
        });
      })
      .catch(() => {});
  }, []);

  const filteredThreads = threads.filter((t) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.major.toLowerCase().includes(q) ||
      t.faculty.toLowerCase().includes(q)
    );
  });

  const activeThread =
    threads.find((t) => t.id === selectedId) || threads[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeThread?.messages.length, selectedId]);

  const nowTimeWIB = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return `${hh}.${mm} WIB`;
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "me",
      text,
      time: nowTimeWIB(),
      status: "Terkirim",
    };

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? { ...t, lastSeen: "Baru saja", messages: [...t.messages, newMsg] }
          : t
      )
    );
    setDraft("");
  };

  const handleSendInviteCard = () => {
    const inviteMsg: ChatMessage = {
      id: `invite-${Date.now()}`,
      sender: "me",
      time: nowTimeWIB(),
      inviteCard: {
        title: "Undangan Ruang Kolaborasi",
        subtitle: `${activeThread.todaySchedule.title} • Live Sync`,
        pomodoro: "Pomodoro 50/10",
        chips: ["50 Menit Pomodoro", "Catatan Sinkron", "Anti-Mangkir Terkunci"],
        matchId: activeThread.matchId,
        streakDays: activeThread.streak,
      },
    };

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? { ...t, lastSeen: "Baru saja", messages: [...t.messages, inviteMsg] }
          : t
      )
    );
  };

  if (activeTab === "global") {
    return (
      <GlobalCampusHub
        privateCount={threads.length}
        onSwitchToPrivate={() => setActiveTab("private")}
        onGreetPartner={(partnerId) => {
          setSelectedId(partnerId);
          setActiveTab("private");
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Breadcrumb / Context Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="font-mono text-xs font-bold text-[#666666]">
          UPNVJT &rsaquo;{" "}
          <span className="text-[#111111] font-black">Pesan Pribadi Partner</span>
        </div>
        <span className="rounded-lg border-2 border-[#111111] bg-[#FFF0E5] px-2.5 py-0.5 font-mono text-[10px] font-black text-[#FF5D00]">
          SINKRONISASI RUANG BELAJAR AKTIF
        </span>
      </div>

      {/* 3-Column Private Chat Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Switcher, Search & Active Threads (3 cols) */}
        <aside className="lg:col-span-3 rounded-3xl border-[2.5px] border-[#111111] bg-white p-4 shadow-brutal flex flex-col gap-4">
          {/* Switcher: Pesan Pribadi vs Kanal Global */}
          <div className="grid grid-cols-2 gap-1 rounded-2xl border-2 border-[#111111] bg-[#FAF6EC] p-1">
            <button
              type="button"
              onClick={() => setActiveTab("private")}
              className="rounded-xl border-2 border-[#111111] bg-[#FF5D00] py-2 px-2 text-[11px] font-black text-white shadow-brutal-xs"
            >
              Pesan Pribadi ({threads.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("global")}
              className="rounded-xl py-2 px-2 text-[11px] font-black text-[#111111] hover:bg-white transition"
            >
              Kanal Global
            </button>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#666666]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama partner atau prodi..."
              className="w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] pl-8 pr-3 py-2 text-xs font-bold text-[#111111] placeholder:text-[#888888] outline-none focus:bg-white"
            />
          </div>

          {/* Section Label */}
          <div className="flex items-center justify-between px-1">
            <span className="font-mono text-[10px] font-black uppercase tracking-wider text-[#666666]">
              OBROLAN AKTIF
            </span>
            <span className="font-mono text-[10px] font-bold text-[#FF5D00]">
              {filteredThreads.length} Partner Belajar
            </span>
          </div>

          {/* Thread List */}
          <div className="space-y-2.5 max-h-[460px] overflow-y-auto brutal-scroll pr-1">
            {filteredThreads.map((thread) => {
              const isSelected = thread.id === activeThread.id;
              const lastMsg = thread.messages[thread.messages.length - 1];
              const previewText = lastMsg?.inviteCard
                ? `Undangan: ${lastMsg.inviteCard.title}`
                : lastMsg?.text || "Mulai obrolan...";

              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => setSelectedId(thread.id)}
                  className={`w-full text-left rounded-2xl border-2 border-[#111111] p-3 transition ${
                    isSelected
                      ? "bg-[#FFF0E5] shadow-brutal-xs"
                      : "bg-[#FAF6EC] hover:bg-white"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {thread.avatarUrl ? (
                      <img
                        src={thread.avatarUrl}
                        alt={thread.name}
                        className="h-10 w-10 shrink-0 rounded-xl border-2 border-[#111111] object-cover"
                      />
                    ) : (
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] text-xs font-black ${
                          isSelected
                            ? "bg-[#FF5D00] text-white"
                            : "bg-white text-[#111111]"
                        }`}
                      >
                        {thread.initials}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-black text-[#111111]">
                          {thread.name}
                        </span>
                        <span className="shrink-0 font-mono text-[9px] font-bold text-[#666666]">
                          {thread.lastSeen}
                        </span>
                      </div>

                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span className="rounded border border-[#111111] bg-white px-1.5 py-0.2 font-mono text-[9px] font-black text-[#111111]">
                          {thread.faculty}
                        </span>
                        <span className="truncate text-[10px] font-bold text-[#555555]">
                          {thread.major} {thread.batch}
                        </span>
                        <StreakBadge days={thread.streak} variant="inline" />
                      </div>

                      <p className="mt-1 truncate text-[11px] font-medium text-[#444444]">
                        {previewText}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sync Status Footer */}
          <div className="mt-1 flex items-center justify-between border-t-2 border-[#111111]/15 pt-3 font-mono text-[10px] font-bold text-[#555555]">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#15803D]" />
              Sinkronisasi P2P Aktif
            </span>
            <span className="text-[#FF5D00]">Latency: 14ms</span>
          </div>
        </aside>

        {/* CENTER COLUMN: Active Conversation (6 cols) */}
        <section className="lg:col-span-6 rounded-3xl border-[2.5px] border-[#111111] bg-white shadow-brutal overflow-hidden flex flex-col h-[680px]">
          {/* Chat Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#111111] bg-[#FAF6EC] px-5 py-4">
            <div className="flex items-center gap-3 min-w-0">
              {activeThread.avatarUrl ? (
                <img
                  src={activeThread.avatarUrl}
                  alt={activeThread.name}
                  className="h-11 w-11 shrink-0 rounded-xl border-2 border-[#111111] object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FF5D00] text-sm font-black text-white shadow-brutal-xs">
                  {activeThread.initials}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-black text-[#111111]">
                    {activeThread.name}
                  </h2>
                  <span className="rounded-lg border border-[#111111] bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-black text-[#15803D]">
                    {activeThread.matchScore}% Cocok AI
                  </span>
                </div>
                <p className="truncate font-mono text-[11px] font-bold text-[#555555]">
                  {activeThread.university} • {activeThread.major} {activeThread.batch}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <StreakBadge days={activeThread.streak} variant="pill" showLabel />
              <Link
                href={`/workspace/${activeThread.matchId}`}
                className="btn-brutal inline-flex items-center gap-1.5 rounded-xl bg-[#FF5D00] hover:bg-[#E55300] px-3.5 py-2 text-xs font-black text-white"
              >
                <span>Mulai Ruang Belajar</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Message Stream */}
          <div className="flex-1 overflow-y-auto brutal-scroll bg-[#FAF6EC]/60 p-5 space-y-4">
            <div className="flex justify-center">
              <span className="rounded-full border-2 border-[#111111] bg-white px-3 py-0.5 font-mono text-[10px] font-black text-[#555555]">
                Hari ini
              </span>
            </div>

            {activeThread.messages.map((msg) => {
              if (msg.inviteCard) {
                return (
                  <div key={msg.id} className="flex justify-center py-1">
                    <div className="w-full max-w-md rounded-2xl border-[2.5px] border-[#111111] bg-white p-4 shadow-brutal">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FFF0E5] text-[#FF5D00]">
                            <Clock className="h-4 w-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-black text-[#111111]">
                              {msg.inviteCard.title}
                            </h4>
                            <p className="font-mono text-[10px] font-bold text-[#666666]">
                              {msg.inviteCard.subtitle}
                            </p>
                          </div>
                        </div>
                        <span className="rounded-lg border border-[#111111] bg-[#FFF0E5] px-2 py-0.5 font-mono text-[10px] font-black text-[#FF5D00]">
                          {msg.inviteCard.pomodoro}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {msg.inviteCard.chips.map((chip) => (
                          <span
                            key={chip}
                            className="rounded-lg border border-[#111111] bg-[#FAF6EC] px-2 py-1 font-mono text-[10px] font-bold text-[#111111]"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>

                      <Link
                        href={`/workspace/${msg.inviteCard.matchId}`}
                        className="btn-brutal mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FF5D00] hover:bg-[#E55300] py-2.5 text-xs font-black text-white"
                      >
                        <span>Masuk ke Ruang Sekarang</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>

                      <div className="mt-2.5 flex items-center justify-center gap-1.5 font-mono text-[10px] font-bold text-[#666666]">
                        <span>Sesi dihitung otomatis ke streak akuntabilitas</span>
                        <StreakBadge
                          days={msg.inviteCard.streakDays}
                          variant="inline"
                        />
                      </div>
                    </div>
                  </div>
                );
              }

              const isMe = msg.sender === "me";
              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${
                    isMe ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isMe && (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[#111111] bg-white text-[10px] font-black text-[#111111]">
                      {activeThread.initials}
                    </div>
                  )}

                  <div
                    className={`max-w-[78%] space-y-1 ${
                      isMe ? "items-end text-right" : "items-start text-left"
                    }`}
                  >
                    <div
                      className={`rounded-2xl border-2 border-[#111111] px-4 py-2.5 text-xs font-medium leading-relaxed text-[#111111] shadow-brutal-xs ${
                        isMe ? "bg-[#FFF0E5]" : "bg-white"
                      }`}
                    >
                      {msg.text}
                    </div>
                    <div className="flex items-center gap-1.5 px-1 font-mono text-[10px] font-bold text-[#666666] justify-end">
                      <span>{msg.time}</span>
                      {isMe && msg.status && (
                        <span className="inline-flex items-center gap-0.5 text-[#15803D]">
                          <CheckCheck className="h-3 w-3" />
                          {msg.status}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="flex items-center gap-2 pt-1 font-mono text-[10px] font-bold text-[#666666]">
              <span className="h-2 w-2 rounded-full bg-[#FF5D00] animate-pulse" />
              <span>{activeThread.name} sedang aktif di ruang belajar...</span>
            </div>
            <div ref={messagesEndRef} />
          </div>

          {/* Message Composer */}
          <form
            onSubmit={handleSendMessage}
            className="border-t-2 border-[#111111] bg-white p-4 space-y-3"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Ketik pesan ke ${activeThread.name}...`}
              className="w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2.5 text-xs font-medium text-[#111111] placeholder:text-[#777777] outline-none focus:bg-white"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setDraft((d) => `${d} [Lampiran Catatan]`.trim())
                  }
                  className="rounded-lg border-2 border-[#111111] bg-[#FAF6EC] p-1.5 text-[#111111] hover:bg-[#FFF0E5]"
                  title="Sematkan catatan"
                >
                  <Paperclip className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDraft((d) => `${d} \`\`\`\n\n\`\`\``.trim())}
                  className="rounded-lg border-2 border-[#111111] bg-[#FAF6EC] p-1.5 text-[#111111] hover:bg-[#FFF0E5]"
                  title="Blok kode"
                >
                  <Code className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleSendInviteCard}
                  className="btn-brutal inline-flex items-center gap-1.5 rounded-xl bg-[#FFF0E5] hover:bg-[#FFE4D1] px-3 py-1.5 text-[11px] font-black text-[#FF5D00]"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  <span>+ Kirim Jadwal Belajar</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={!draft.trim()}
                className="btn-brutal inline-flex items-center gap-1.5 rounded-xl bg-[#FF5D00] hover:bg-[#E55300] px-4 py-2 text-xs font-black text-white disabled:opacity-40"
              >
                <span>Kirim</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </section>

        {/* RIGHT COLUMN: Partner Info, Accountability, Docs & Today's Schedule (3 cols) */}
        <aside className="lg:col-span-3 space-y-4">
          {/* Card 1: Partner Identity */}
          <div className="rounded-3xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal text-center">
            <div className="relative mx-auto w-fit">
              {activeThread.avatarUrl ? (
                <img
                  src={activeThread.avatarUrl}
                  alt={activeThread.name}
                  className="h-16 w-16 rounded-2xl border-2 border-[#111111] object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#111111] bg-[#FFF0E5] text-xl font-black text-[#FF5D00]">
                  {activeThread.initials}
                </div>
              )}
              <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-[#111111] bg-[#15803D]" />
            </div>

            <div className="mt-3 flex items-center justify-center gap-1.5">
              <h3 className="text-sm font-black text-[#111111]">
                {activeThread.name}
              </h3>
              <ShieldCheck className="h-4 w-4 text-[#15803D]" />
            </div>
            <p className="text-[11px] font-bold text-[#555555]">
              {activeThread.university}
            </p>
            <p className="font-mono text-[10px] font-bold text-[#777777]">
              {activeThread.major} {activeThread.batch} • {activeThread.faculty}
            </p>

            <div className="mt-3 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3 py-2 text-[11px] font-bold text-[#111111]">
              Fokus: {activeThread.focusTopic}
            </div>
          </div>

          {/* Card 2: Accountability Metrics */}
          <div className="rounded-3xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-black uppercase tracking-wider text-[#555555]">
                METRIK AKUNTABILITAS
              </span>
              <span className="rounded-lg border border-[#111111] bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-black text-[#15803D]">
                Terpercaya
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border-2 border-[#111111] bg-[#FAF6EC] p-3">
                <div className="text-[10px] font-bold text-[#666666]">
                  Reliabilitas
                </div>
                <div className="mt-0.5 text-lg font-black text-[#111111]">
                  {activeThread.reliability} ★
                </div>
                <div className="font-mono text-[9px] font-bold text-[#666666]">
                  {activeThread.verifiedSessions} sesi
                </div>
              </div>
              <div className="rounded-2xl border-2 border-[#111111] bg-[#FAF6EC] p-3">
                <div className="text-[10px] font-bold text-[#666666]">
                  Tingkat Mangkir
                </div>
                <div className="mt-0.5 text-lg font-black text-[#15803D]">
                  {activeThread.freeRiderRate}
                </div>
                <div className="font-mono text-[9px] font-bold text-[#666666]">
                  Anti free-rider
                </div>
              </div>
            </div>

            <div className="rounded-2xl border-2 border-[#111111] bg-[#FFF0E5] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black text-[#111111]">
                  Streak Bersama
                </span>
                <StreakBadge days={activeThread.streak} variant="inline" />
              </div>
              <div className="h-2 w-full rounded-full border border-[#111111] bg-white overflow-hidden">
                <div className="h-full w-4/5 bg-[#FF5D00]" />
              </div>
              <p className="text-[10px] font-medium leading-snug text-[#444444]">
                Selesaikan sesi malam ini untuk membuka streak Hari ke-
                {activeThread.streak + 1}.
              </p>
            </div>
          </div>

          {/* Card 3: Collaborative Document */}
          <div className="rounded-3xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-black uppercase tracking-wider text-[#555555]">
                DOKUMEN KOLABORATIF
              </span>
              <FileText className="h-4 w-4 text-[#FF5D00]" />
            </div>

            <div className="rounded-2xl border-2 border-[#111111] bg-[#FAF6EC] p-3">
              <div className="flex items-start gap-2.5">
                <span className="shrink-0 rounded-lg border border-[#111111] bg-white px-2 py-1 font-mono text-[10px] font-black text-[#FF5D00]">
                  .MD
                </span>
                <div className="min-w-0">
                  <h4 className="truncate text-xs font-black text-[#111111]">
                    {activeThread.docTitle}
                  </h4>
                  <p className="mt-0.5 text-[10px] font-medium text-[#666666]">
                    {activeThread.docUpdated}
                  </p>
                </div>
              </div>
              <Link
                href={`/workspace/${activeThread.matchId}`}
                className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-black text-[#FF5D00] hover:underline"
              >
                <span>Buka Catatan</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Card 4: Today's Confirmed Schedule */}
          <div className="rounded-3xl border-[2.5px] border-[#111111] bg-[#FFF0E5] p-5 shadow-brutal-xs space-y-2.5">
            <div className="font-mono text-[10px] font-black uppercase tracking-wider text-[#FF5D00]">
              JADWAL TERKONFIRMASI HARI INI
            </div>
            <h4 className="text-xs font-black text-[#111111]">
              {activeThread.todaySchedule.title}
            </h4>
            <div className="space-y-1 font-mono text-[10px] font-bold text-[#444444]">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#FF5D00]" />
                <span>{activeThread.todaySchedule.time}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-[#111111]" />
                <span>{activeThread.todaySchedule.location}</span>
              </div>
            </div>
            <Link
              href={`/workspace/${activeThread.matchId}`}
              className="btn-brutal mt-1 flex w-full items-center justify-center rounded-xl bg-white py-2 text-[11px] font-black text-[#111111] hover:bg-[#FAF6EC]"
            >
              Lihat Detail di Workspace
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
