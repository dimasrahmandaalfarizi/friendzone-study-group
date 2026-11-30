"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Search,
  Send,
  Pin,
  FileText,
  Bookmark,
  ExternalLink,
  Plus,
  Paperclip,
  Code,
  Flame,
  Users,
} from "lucide-react";
import { useGlobalChatSSE } from "@/hooks/use-sse";
import { GlobalChatMessage } from "@/types";
import { APIClient } from "@/lib/api-client";
import { formatTime } from "@/lib/utils";
import { CreateRoomModal } from "@/components/workspace/create-room-modal";

const SSE_URL =
  process.env.NEXT_PUBLIC_SSE_URL || "/api/v1/chat/global/stream";

interface GlobalChannel {
  id: string;
  slug: string;
  title: string;
  description: string;
  badgeText: string;
  badgeHot?: boolean;
}

const CHANNELS: GlobalChannel[] = [
  {
    id: "lintas-prodi",
    slug: "percakapan-lintas-prodi",
    title: "Umum Percakapan Lintas Prodi",
    description:
      "Tanya cepat, cari partner belajar dadakan, dan bagikan catatan lintas prodi UPNVJT.",
    badgeText: "84 online",
  },
  {
    id: "cari-tim-lomba",
    slug: "cari-tim-lomba",
    title: "Cari Tim Lomba & Hackathon",
    description:
      "Rekrut anggota tim lintas fakultas untuk STACK 2026, Gemastik, dan PKM.",
    badgeText: "12 pesan baru",
    badgeHot: true,
  },
  {
    id: "tanya-matkul",
    slug: "tanya-matkul-saintek",
    title: "Tanya Matkul Saintek & Bisnis",
    description:
      "Diskusi soal Kalkulus, Probabilitas, Basis Data, hingga Manajemen Operasional.",
    badgeText: "46 online",
  },
  {
    id: "diskusi-coding",
    slug: "diskusi-coding-ai",
    title: "Diskusi Coding, Golang & AI",
    description:
      "Bedah arsitektur backend, pgvector, Next.js, dan optimasi query Postgres.",
    badgeText: "62 online",
  },
  {
    id: "info-beasiswa",
    slug: "info-beasiswa-riset",
    title: "Info Beasiswa & Riset Kampus",
    description:
      "Berbagi info hibah riset mahasiswa, asisten lab, dan beasiswa aktif.",
    badgeText: "29 online",
  },
];

const PRODI_FILTERS = [
  "Semua",
  "Informatika",
  "Sistem Informasi",
  "Sains Data",
  "Teknik Industri",
  "Teknik Kimia",
  "DKV",
  "Manajemen",
];

interface StarterPost {
  id: string;
  channelId: string;
  name: string;
  initials: string;
  prodiBadge: string;
  timeAgo: string;
  text: string;
  tags?: string[];
  attachment?: {
    filename: string;
    meta: string;
    matchId: string;
  };
}

const STARTER_POSTS: StarterPost[] = [
  {
    id: "sp-1",
    channelId: "lintas-prodi",
    name: "Clarissa Tan",
    initials: "CT",
    prodiBadge: "UPN Veteran Jatim • Sains Data '25",
    timeAgo: "5m lalu",
    text: "Baru aja upload rangkuman konsep Vector Embedding & Cosine Similarity di catatan publik, silakan dipakai buat referensi!",
    attachment: {
      filename: "Catatan_Vector_AI.md",
      meta: "48 KB • 12 Halaman Terverifikasi",
      matchId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    },
  },
  {
    id: "sp-2",
    channelId: "lintas-prodi",
    name: "Fahri Ramadhan",
    initials: "FR",
    prodiBadge: "UPN Veteran Jatim • Informatika '25",
    timeAgo: "9m lalu",
    text: "Butuh 1 partner lagi buat review kode backend Golang sebelum jam 22.00 WIB, syarat wajib saling isi rating pasca-sesi ya.",
    tags: ["#Golang", "#CodeReview", "#SalingVerifikasi"],
  },
  {
    id: "sp-3",
    channelId: "cari-tim-lomba",
    name: "Nadia Putri",
    initials: "NP",
    prodiBadge: "UPN Veteran Jatim • Sistem Informasi '25",
    timeAgo: "3m lalu",
    text: "Tim STACK 2026 kami butuh 1 anak DKV / UI-UX untuk finalisasi pitch deck & komponen Figma. Sesi sprint tiap 19.30 WIB!",
    tags: ["#STACK2026", "#UIUX", "#CariTim"],
  },
  {
    id: "sp-4",
    channelId: "tanya-matkul",
    name: "Raka Pratama",
    initials: "RP",
    prodiBadge: "UPN Veteran Jatim • Teknik Industri '25",
    timeAgo: "12m lalu",
    text: "Ada yang punya bank soal UTS Teori Probabilitas tahun lalu? Yuk gabung sesi bahas bareng malam ini jam 21.00 WIB.",
    tags: ["#TeoriProbabilitas", "#UTS"],
  },
  {
    id: "sp-5",
    channelId: "diskusi-coding",
    name: "Dimas Alfafizi",
    initials: "DA",
    prodiBadge: "UPN Veteran Jatim • Teknik Kimia '26",
    timeAgo: "15m lalu",
    text: "Lagi eksplorasi Python + Pandas buat olah data praktikum neraca massa. Ada yang mau diskusi bareng?",
    tags: ["#Python", "#DataAnalysis"],
  },
  {
    id: "sp-6",
    channelId: "info-beasiswa",
    name: "Alya Zahra",
    initials: "AZ",
    prodiBadge: "UPN Veteran Jatim • DKV '25",
    timeAgo: "22m lalu",
    text: "Pendaftaran Hibah Riset Kreatif Mahasiswa UPNVJT buka sampai akhir bulan ini. Proposal bisa kolaborasi lintas fakultas!",
    tags: ["#HibahRiset", "#UPNVJT"],
  },
];

const TRENDING_TOPICS = [
  {
    rank: 1,
    title: "Persiapan Lomba STACK 2026",
    subtitle: "Kategori Hackathon & UI/UX",
    count: "42 Diskusi",
  },
  {
    rank: 2,
    title: "UTS Teori Probabilitas",
    subtitle: "Fakultas Teknik & FIK",
    count: "31 Diskusi",
  },
  {
    rank: 3,
    title: "Backend Golang & Redis",
    subtitle: "Arsitektur Microservices",
    count: "28 Diskusi",
  },
  {
    rank: 4,
    title: "Latihan Algoritma & Graf",
    subtitle: "Dynamic Programming & Tree",
    count: "19 Diskusi",
  },
];

const ONLINE_PEERS = [
  {
    id: "dimas-a",
    name: "Dimas Alfafizi",
    initials: "DA",
    meta: "UPN Jatim Tek. Kimia '26 • Kalkulus II",
  },
  {
    id: "nadia",
    name: "Nadia Putri",
    initials: "NP",
    meta: "UPN Jatim Sisfo '25 • Distributed Systems",
  },
  {
    id: "raka",
    name: "Raka Pratama",
    initials: "RP",
    meta: "UPN Jatim TI '25 • Probabilitas",
  },
];

interface GlobalCampusHubProps {
  privateCount: number;
  onSwitchToPrivate: () => void;
  onGreetPartner: (partnerId: string) => void;
}

export function GlobalCampusHub({
  privateCount,
  onSwitchToPrivate,
  onGreetPartner,
}: GlobalCampusHubProps) {
  const { messages: sseMessages, isConnected, setInitialMessages } =
    useGlobalChatSSE(SSE_URL);

  const [activeChannelId, setActiveChannelId] = useState("lintas-prodi");
  const [channelSearch, setChannelSearch] = useState("");
  const [selectedProdi, setSelectedProdi] = useState("Semua");
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [savedNotes, setSavedNotes] = useState<string[]>([]);
  const [localPosts, setLocalPosts] = useState<StarterPost[]>(STARTER_POSTS);
  const [createRoomOpen, setCreateRoomOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    APIClient.get<GlobalChatMessage[]>("/chat/global/recent")
      .then((recent) => setInitialMessages(recent))
      .catch(() => {});
  }, [setInitialMessages]);

  const activeChannel =
    CHANNELS.find((c) => c.id === activeChannelId) || CHANNELS[0];

  const filteredChannels = CHANNELS.filter((c) => {
    const q = channelSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.slug.toLowerCase().includes(q) || c.title.toLowerCase().includes(q)
    );
  });

  const channelStarterPosts = localPosts.filter((p) => {
    const matchesChannel = p.channelId === activeChannelId;
    const matchesProdi =
      selectedProdi === "Semua" ||
      p.prodiBadge.toLowerCase().includes(selectedProdi.toLowerCase());
    return matchesChannel && matchesProdi;
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [channelStarterPosts.length, sseMessages.length, activeChannelId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text || isSending) return;

    setIsSending(true);
    try {
      if (!APIClient.getToken()) {
        await APIClient.loginDemoAccount();
      }
      await APIClient.post("/chat/global/send", { message: text });
      setInputText("");
    } catch {
      // Fallback optimistic local append so demo interaction always works cleanly
      setLocalPosts((prev) => [
        ...prev,
        {
          id: `local-${Date.now()}`,
          channelId: activeChannelId,
          name: "Dimas Rahmanda",
          initials: "DR",
          prodiBadge: "UPN Veteran Jatim • Informatika '25",
          timeAgo: "Baru saja",
          text,
        },
      ]);
      setInputText("");
    } finally {
      setIsSending(false);
    }
  };

  const toggleSaveNote = (id: string) => {
    setSavedNotes((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <>
      <div className="space-y-4">
        {/* Top Context Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="font-mono text-xs font-bold text-[#666666]">
            UPNVJT &rsaquo;{" "}
            <span className="text-[#111111] font-black">
              Obrolan Kampus Global
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#111111] bg-white px-2.5 py-0.5 font-mono text-[10px] font-black text-[#111111]">
              <span
                className={`h-2 w-2 rounded-full ${
                  isConnected ? "bg-[#15803D]" : "bg-[#FF5D00]"
                }`}
              />
              142 Mahasiswa Online • SSE Real-Time
            </span>
          </div>
        </div>

        {/* 3-Column Global Chat Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT COLUMN: Switcher, Channels & Prodi Filter (3 cols) */}
          <aside className="lg:col-span-3 rounded-3xl border-[2.5px] border-[#111111] bg-white p-4 shadow-brutal space-y-4">
            {/* Switcher: Pesan Pribadi vs Kanal Global */}
            <div className="grid grid-cols-2 gap-1 rounded-2xl border-2 border-[#111111] bg-[#FAF6EC] p-1">
              <button
                type="button"
                onClick={onSwitchToPrivate}
                className="rounded-xl py-2 px-2 text-[11px] font-black text-[#111111] hover:bg-white transition"
              >
                Pesan Pribadi ({privateCount})
              </button>
              <button
                type="button"
                className="rounded-xl border-2 border-[#111111] bg-[#FF5D00] py-2 px-2 text-[11px] font-black text-white shadow-brutal-xs"
              >
                Kanal Global
              </button>
            </div>

            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-black leading-tight text-[#111111]">
                Kanal Diskusi Kampus UPNVJT
              </h2>
              <button
                type="button"
                onClick={() => setCreateRoomOpen(true)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#FAF6EC] text-[#111111] hover:bg-[#FFF0E5]"
                title="Buat Ruang Belajar"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Search Channels */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#666666]" />
              <input
                type="text"
                value={channelSearch}
                onChange={(e) => setChannelSearch(e.target.value)}
                placeholder="Cari topik atau kanal..."
                className="w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] pl-8 pr-3 py-2 text-xs font-bold text-[#111111] placeholder:text-[#888888] outline-none focus:bg-white"
              />
            </div>

            {/* Channel List */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <span className="font-mono text-[10px] font-black uppercase tracking-wider text-[#666666]">
                  KANAL UTAMA
                </span>
                <span className="font-mono text-[10px] font-bold text-[#FF5D00]">
                  142 Aktif
                </span>
              </div>

              <div className="space-y-1.5">
                {filteredChannels.map((ch) => {
                  const isActive = ch.id === activeChannelId;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActiveChannelId(ch.id)}
                      className={`w-full flex items-center justify-between gap-2 rounded-xl border-2 border-[#111111] px-3 py-2 text-left transition ${
                        isActive
                          ? "bg-[#FFF0E5] shadow-brutal-xs"
                          : "bg-[#FAF6EC] hover:bg-white"
                      }`}
                    >
                      <span
                        className={`truncate text-xs font-black ${
                          isActive ? "text-[#FF5D00]" : "text-[#111111]"
                        }`}
                      >
                        # {ch.slug}
                      </span>
                      <span
                        className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[9px] font-black ${
                          ch.badgeHot
                            ? "border border-[#111111] bg-[#FF5D00] text-white"
                            : "text-[#666666]"
                        }`}
                      >
                        {ch.badgeText}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Prodi Filter */}
            <div className="space-y-2 border-t-2 border-[#111111]/15 pt-3">
              <div className="flex items-center justify-between px-1">
                <span className="font-mono text-[10px] font-black uppercase tracking-wider text-[#666666]">
                  FILTER PRODI
                </span>
                {selectedProdi !== "Semua" && (
                  <button
                    type="button"
                    onClick={() => setSelectedProdi("Semua")}
                    className="font-mono text-[10px] font-black text-[#FF5D00] hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PRODI_FILTERS.map((prodi) => {
                  const active = selectedProdi === prodi;
                  return (
                    <button
                      key={prodi}
                      type="button"
                      onClick={() => setSelectedProdi(prodi)}
                      className={`rounded-lg border-2 border-[#111111] px-2.5 py-1 text-[10px] font-black transition ${
                        active
                          ? "bg-[#FF5D00] text-white shadow-brutal-xs"
                          : "bg-[#FAF6EC] text-[#111111] hover:bg-[#FFF0E5]"
                      }`}
                    >
                      {prodi}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* CENTER COLUMN: Live Channel Feed + SSE (6 cols) */}
          <section className="lg:col-span-6 rounded-3xl border-[2.5px] border-[#111111] bg-white shadow-brutal overflow-hidden flex flex-col h-[680px]">
            {/* Channel Header */}
            <div className="border-b-2 border-[#111111] bg-[#FAF6EC] px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-black text-[#111111]">
                    # {activeChannel.title}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-lg border border-[#111111] bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-black text-[#15803D]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
                    Live Kampus
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-lg border-2 border-[#111111] bg-[#FFF0E5] px-2 py-0.5 font-mono text-[10px] font-black text-[#FF5D00]">
                    <Pin className="h-3 w-3" />3 pin
                  </span>
                  <span className="rounded-lg border-2 border-[#111111] bg-white px-2 py-0.5 font-mono text-[10px] font-black text-[#111111]">
                    {isConnected ? "SSE LIVE" : "SYNC"}
                  </span>
                </div>
              </div>
              <p className="mt-1 text-xs font-medium text-[#555555]">
                {activeChannel.description}
              </p>
            </div>

            {/* Stream Messages */}
            <div className="flex-1 overflow-y-auto brutal-scroll bg-[#FAF6EC]/60 p-5 space-y-4">
              {channelStarterPosts.map((post) => {
                const isSaved = savedNotes.includes(post.id);
                return (
                  <div
                    key={post.id}
                    className="flex items-start gap-3 rounded-2xl border-2 border-[#111111] bg-white p-4 shadow-brutal-xs"
                  >
                    <div className="relative shrink-0">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FF5D00] text-xs font-black text-white">
                        {post.initials}
                      </div>
                      <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#15803D]" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black text-[#111111]">
                          {post.name}
                        </span>
                        <span className="rounded-md border border-[#111111] bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-bold text-[#15803D]">
                          {post.prodiBadge}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-[#777777]">
                          {post.timeAgo}
                        </span>
                      </div>

                      <p className="text-xs font-medium leading-relaxed text-[#222222]">
                        {post.text}
                      </p>

                      {post.tags && (
                        <div className="flex flex-wrap gap-1.5">
                          {post.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-lg border border-[#111111] bg-[#FAF6EC] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {post.attachment && (
                        <div className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-3 space-y-2.5">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#FFF0E5] text-[#FF5D00]">
                              <FileText className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="truncate text-xs font-black text-[#111111]">
                                {post.attachment.filename}
                              </div>
                              <div className="font-mono text-[10px] font-bold text-[#666666]">
                                {post.attachment.meta}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleSaveNote(post.id)}
                              className={`inline-flex items-center gap-1 rounded-lg border-2 border-[#111111] px-2.5 py-1 text-[10px] font-black transition ${
                                isSaved
                                  ? "bg-[#FF5D00] text-white"
                                  : "bg-white text-[#111111] hover:bg-[#FFF0E5]"
                              }`}
                            >
                              <Bookmark className="h-3 w-3" />
                              <span>{isSaved ? "Tersimpan" : "Simpan"}</span>
                            </button>
                            <Link
                              href={`/workspace/${post.attachment.matchId}`}
                              className="inline-flex items-center gap-1 rounded-lg border-2 border-[#111111] bg-white px-2.5 py-1 text-[10px] font-black text-[#111111] hover:bg-[#FFF0E5]"
                            >
                              <span>Buka Catatan</span>
                              <ExternalLink className="h-3 w-3" />
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Real-time SSE Messages from Backend */}
              {activeChannelId === "lintas-prodi" &&
                sseMessages.map((msg) => {
                  const initials = (msg.sender_name || "M")
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <div
                      key={msg.id}
                      className="flex items-start gap-3 rounded-2xl border-2 border-[#111111] bg-white p-4 shadow-brutal-xs"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#111111] text-xs font-black text-white">
                        {initials}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-black text-[#111111]">
                            {msg.sender_name || "Mahasiswa UPNVJT"}
                          </span>
                          <span className="rounded-md border border-[#111111] bg-[#FFF0E5] px-2 py-0.5 font-mono text-[10px] font-bold text-[#FF5D00]">
                            SSE Live
                          </span>
                          <span className="font-mono text-[10px] font-bold text-[#777777]">
                            {formatTime(msg.created_at)}
                          </span>
                        </div>
                        <p className="text-xs font-medium leading-relaxed text-[#222222]">
                          {msg.message}
                        </p>
                      </div>
                    </div>
                  );
                })}

              <div className="flex items-center gap-2 pt-1 font-mono text-[10px] font-bold text-[#666666]">
                <span className="h-2 w-2 rounded-full bg-[#FF5D00] animate-pulse" />
                <span>Nadia Putri (Sistem Informasi) sedang mengetik...</span>
              </div>
              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className="border-t-2 border-[#111111] bg-white p-4 space-y-3"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Tulis pertanyaan atau ajak belajar bareng ke seluruh kampus..."
                className="w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2.5 text-xs font-medium text-[#111111] placeholder:text-[#777777] outline-none focus:bg-white"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setInputText((t) => `${t} [Catatan]`.trim())
                    }
                    className="rounded-lg border-2 border-[#111111] bg-[#FAF6EC] p-1.5 text-[#111111] hover:bg-[#FFF0E5]"
                    title="Lampirkan catatan"
                  >
                    <Paperclip className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setInputText((t) => `${t} \`\`\`\n\n\`\`\``.trim())
                    }
                    className="rounded-lg border-2 border-[#111111] bg-[#FAF6EC] p-1.5 text-[#111111] hover:bg-[#FFF0E5]"
                    title="Blok kode"
                  >
                    <Code className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreateRoomOpen(true)}
                    className="btn-brutal inline-flex items-center gap-1.5 rounded-xl bg-[#FFF0E5] hover:bg-[#FFE4D1] px-3 py-1.5 text-[11px] font-black text-[#FF5D00]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Buat Undangan Ruang</span>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isSending || !inputText.trim()}
                  className="btn-brutal inline-flex items-center gap-1.5 rounded-xl bg-[#FF5D00] hover:bg-[#E55300] px-4 py-2 text-xs font-black text-white disabled:opacity-40"
                >
                  <span>{isSending ? "Mengirim..." : "Kirim"}</span>
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </section>

          {/* RIGHT COLUMN: Trending Topics & Online Peers (3 cols) */}
          <aside className="lg:col-span-3 space-y-4">
            {/* Topik Ramai Hari Ini */}
            <div className="rounded-3xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#FFF0E5] text-[#FF5D00]">
                    <Flame className="h-4 w-4" />
                  </div>
                  <h3 className="text-xs font-black text-[#111111]">
                    Topik Ramai Hari Ini
                  </h3>
                </div>
                <span className="font-mono text-[10px] font-bold text-[#666666]">
                  24 Jam
                </span>
              </div>

              <div className="space-y-2">
                {TRENDING_TOPICS.map((topic) => (
                  <div
                    key={topic.rank}
                    className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#111111] bg-[#FAF6EC] p-3"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-black text-[#111111]">
                        {topic.rank}. {topic.title}
                      </div>
                      <div className="truncate text-[10px] font-medium text-[#666666]">
                        {topic.subtitle}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-lg border border-[#111111] bg-[#FFF0E5] px-2 py-0.5 font-mono text-[9px] font-black text-[#FF5D00]">
                      {topic.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Partner Online Siap Belajar */}
            <div className="rounded-3xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#DCFCE7] text-[#15803D]">
                    <Users className="h-4 w-4" />
                  </div>
                  <h3 className="text-xs font-black text-[#111111]">
                    Partner Online
                  </h3>
                </div>
                <span className="font-mono text-[10px] font-black text-[#15803D]">
                  18 Rekan
                </span>
              </div>

              <div className="space-y-2">
                {ONLINE_PEERS.map((peer) => (
                  <div
                    key={peer.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#111111] bg-[#FAF6EC] p-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative shrink-0">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FF5D00] text-[11px] font-black text-white">
                          {peer.initials}
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-white bg-[#15803D]" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-black text-[#111111]">
                          {peer.name}
                        </div>
                        <div className="truncate text-[10px] font-medium text-[#666666]">
                          {peer.meta}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onGreetPartner(peer.id)}
                      className="btn-brutal shrink-0 rounded-lg bg-white hover:bg-[#FFF0E5] px-2.5 py-1 text-[10px] font-black text-[#111111]"
                    >
                      Sapa
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      <CreateRoomModal
        open={createRoomOpen}
        onClose={() => setCreateRoomOpen(false)}
        defaultMatchId="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
      />
    </>
  );
}
