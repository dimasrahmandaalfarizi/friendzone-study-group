"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Bell, Check } from "lucide-react";

type NotifCategory = "ALL" | "MATCH" | "ROOM" | "STREAK" | "NOTE";

interface NotificationItem {
  id: string;
  category: Exclude<NotifCategory, "ALL">;
  dayGroup: "HARI INI" | "KEMARIN";
  badge: string;
  title: string;
  body: string;
  timeAgo: string;
  unread: boolean;
  highlight?: boolean;
  metaTags?: string[];
  matchScore?: number;
  matchVectorLabel?: string;
  quote?: string;
  primaryAction?: { label: string; href: string };
  secondaryAction?: { label: string; href?: string };
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    category: "STREAK",
    dayGroup: "HARI INI",
    badge: "KRUSIAL",
    title: "Kunci Streak Hari ke-5: Isi Evaluasi Pasca-Sesi!",
    body: "Sesi fokus 50 menit bersama Nadia Putri (UPN Jatim • Sistem Informasi) baru saja selesai. Berikan rating kontribusi mutual agar streak belajarmu tidak terputus.",
    timeAgo: "Baru saja",
    unread: true,
    highlight: true,
    metaTags: ["Sprint STACK 2026 • 50:00", "Pair Score 94%", "Tenggat: 23:59 WIB"],
    primaryAction: {
      label: "Beri Rating Sekarang",
      href: "/workspace/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    },
    secondaryAction: { label: "Nanti Saja" },
  },
  {
    id: "n2",
    category: "MATCH",
    dayGroup: "HARI INI",
    badge: "AI MATCH",
    title: "Kecocokan AI Baru: 96% Sinergi Belajar",
    body: "Raka Pratama (UPN Jatim • Manajemen FEB) memiliki jadwal belajar malam & target Lomba PKM-K / STACK 2026 yang selaras dengan profil vektormu.",
    timeAgo: "12 menit lalu",
    unread: true,
    matchScore: 96,
    matchVectorLabel: "Vektor Kesamaan: 0.962",
    primaryAction: { label: "Sapa di Chat", href: "/global-chat" },
    secondaryAction: { label: "Lihat Profil", href: "/discovery" },
  },
  {
    id: "n3",
    category: "ROOM",
    dayGroup: "HARI INI",
    badge: "RUANG KOLABORASI",
    title: "Undangan Ruang: Latihan UTS Teori Probabilitas",
    body: "Arif Kurniawan (UPN Jatim • Teknik Industri FT) mengundangmu bergabung ke ruang fokus bersama dengan catatan kolaboratif & timer Pomodoro.",
    timeAgo: "34 menit lalu",
    unread: true,
    metaTags: ["3 Mahasiswa UPNVJT Hadir", "Tersisa 12 Menit"],
    primaryAction: {
      label: "Terima & Masuk Ruang",
      href: "/workspace/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    },
    secondaryAction: { label: "Tolak" },
  },
  {
    id: "n4",
    category: "NOTE",
    dayGroup: "HARI INI",
    badge: "MENTION CATATAN",
    title: "Alya Zahra menyebutmu di catatan bersama",
    body: "Dokumen: 'Rencana Pitch Deck & Riset Pengguna UPNVJT'",
    timeAgo: "1 jam lalu",
    unread: false,
    quote:
      "Tolong cek bagian arsitektur pgvector dan jadwal uji coba Perpus Pusat di paragraf bawah ya.",
    primaryAction: {
      label: "Buka Baris Catatan",
      href: "/workspace/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    },
  },
  {
    id: "n5",
    category: "STREAK",
    dayGroup: "KEMARIN",
    badge: "ENDORSEMENT PORTOFOLIO",
    title: "Ulasan Portofolio: 5.0 ★ dari Siti Rahma",
    body: "Siti Rahma (UPN Jatim • Ilmu Komunikasi FISIP) menambahkan lencana kehormatan ke portofolio akuntabilitas belajarmu setelah sprint selesai.",
    timeAgo: "Kemarin, 21:15 WIB",
    unread: false,
    metaTags: ["Sangat Fokus", "Komunikator Jelas", "ID #REP-8823"],
  },
];

const ONLINE_PEERS = [
  {
    initials: "NP",
    name: "Nadia Putri",
    meta: "Sistem Informasi (FIK)",
    actionLabel: "Gabung",
    href: "/workspace/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  },
  {
    initials: "RP",
    name: "Raka Pratama",
    meta: "Manajemen (FEB)",
    actionLabel: "Sapa",
    href: "/global-chat",
  },
  {
    initials: "AZ",
    name: "Alya Zahra",
    meta: "DKV (FAD)",
    actionLabel: "Match",
    href: "/discovery",
  },
];

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [filter, setFilter] = useState<NotifCategory>("ALL");
  const [prefs, setPrefs] = useState({
    streakAlert: true,
    aiMatchAlert: true,
    roomMentionAlert: true,
    facultyDigest: false,
  });

  const unreadCount = items.filter((i) => i.unread).length;

  const markAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const dismissItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const filteredItems = items.filter((item) =>
    filter === "ALL" ? true : item.category === filter
  );

  const todayItems = filteredItems.filter((i) => i.dayGroup === "HARI INI");
  const yesterdayItems = filteredItems.filter((i) => i.dayGroup === "KEMARIN");

  const tabs: Array<{ key: NotifCategory; label: string; count: number }> = [
    { key: "ALL", label: "Semua", count: items.length },
    {
      key: "MATCH",
      label: "Kecocokan AI",
      count: items.filter((i) => i.category === "MATCH").length,
    },
    {
      key: "ROOM",
      label: "Undangan Ruang",
      count: items.filter((i) => i.category === "ROOM").length,
    },
    {
      key: "STREAK",
      label: "Streak & Evaluasi",
      count: items.filter((i) => i.category === "STREAK").length,
    },
    {
      key: "NOTE",
      label: "Catatan & Mention",
      count: items.filter((i) => i.category === "NOTE").length,
    },
  ];

  const renderCard = (item: NotificationItem) => (
    <div
      key={item.id}
      className={`rounded-2xl border-[2.5px] border-[#111111] p-5 shadow-brutal transition-transform hover:-translate-y-0.5 ${
        item.highlight ? "bg-[#FFF0E5]" : "bg-white"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`rounded-md border-[1.5px] border-[#111111] px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
              item.highlight || item.category === "MATCH"
                ? "bg-[#FF5D00] text-white"
                : "bg-[#FAF6EC] text-[#111111]"
            }`}
          >
            {item.badge}
          </span>
          {item.unread && (
            <span className="h-2.5 w-2.5 rounded-full border border-[#111111] bg-[#FF5D00]" />
          )}
        </div>
        <span className="font-mono text-[11px] font-bold text-[#52525B]">
          {item.timeAgo}
        </span>
      </div>

      <h3 className="mt-3 text-base font-bold text-[#111111]">{item.title}</h3>
      <p className="mt-1 font-note text-base leading-snug text-[#27272A]">
        {item.body}
      </p>

      {/* AI Match Similarity Bar */}
      {item.matchScore && (
        <div className="mt-3 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-3">
          <div className="flex items-center justify-between font-mono text-[11px] font-bold">
            <span className="text-[#111111]">Kecocokan Profil Lintas Fakultas</span>
            <span className="text-[#FF5D00]">{item.matchVectorLabel}</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border-[1.5px] border-[#111111] bg-white">
            <div
              className="h-full bg-[#FF5D00]"
              style={{ width: `${item.matchScore}%` }}
            />
          </div>
        </div>
      )}

      {/* Mention Quote Box */}
      {item.quote && (
        <div className="mt-3 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2.5 font-note text-base text-[#111111]">
          &ldquo;{item.quote}&rdquo;
        </div>
      )}

      {/* Meta Chips */}
      {item.metaTags && item.metaTags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.metaTags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border-[1.5px] border-[#111111] bg-white px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      {(item.primaryAction || item.secondaryAction) && (
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {item.primaryAction && (
            <Link
              href={item.primaryAction.href}
              className="btn-brutal inline-flex items-center gap-1.5 rounded-xl bg-[#FF5D00] px-4 py-2 text-xs font-bold text-white hover:bg-[#E55300]"
            >
              <span>{item.primaryAction.label}</span>
              <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
            </Link>
          )}
          {item.secondaryAction &&
            (item.secondaryAction.href ? (
              <Link
                href={item.secondaryAction.href}
                className="btn-brutal rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#111111] hover:bg-[#FFF0E5]"
              >
                {item.secondaryAction.label}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => dismissItem(item.id)}
                className="btn-brutal rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#111111] hover:bg-[#FAF6EC]"
              >
                {item.secondaryAction.label}
              </button>
            ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-md border-2 border-[#111111] bg-[#FFF0E5] px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111] shadow-brutal-xs">
            <span className="h-2 w-2 rounded-full border border-[#111111] bg-[#FF5D00]" />
            <span>Realtime Feed • UPN &ldquo;Veteran&rdquo; Jawa Timur</span>
          </div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
            Pusat Notifikasi
          </h1>
          <p className="mt-1 font-note text-lg text-[#3F3F46]">
            Pembaruan kecocokan AI, undangan ruang belajar, dan pengingat streak
            mahasiswa lintas fakultas UPNVJT.
          </p>
        </div>

        <button
          type="button"
          onClick={markAllRead}
          className="btn-brutal inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#111111] hover:bg-[#FFF0E5]"
        >
          <Check className="h-4 w-4 text-[#FF5D00] stroke-[2.5]" />
          <span>
            Tandai semua sudah dibaca {unreadCount > 0 ? `(${unreadCount})` : ""}
          </span>
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const active = filter === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setFilter(t.key)}
              className={`inline-flex items-center gap-2 rounded-xl border-2 border-[#111111] px-3.5 py-2 text-xs font-bold transition ${
                active
                  ? "bg-[#FF5D00] text-white shadow-brutal-xs"
                  : "bg-white text-[#111111] hover:bg-[#FFF0E5]"
              }`}
            >
              <span>{t.label}</span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                  active
                    ? "bg-white text-[#111111]"
                    : "border border-[#111111] bg-[#FAF6EC] text-[#111111]"
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Feed (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {todayItems.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
                  ● Hari Ini • {todayItems.length} Aktivitas
                </span>
              </div>
              <div className="space-y-4">{todayItems.map(renderCard)}</div>
            </div>
          )}

          {yesterdayItems.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#52525B]">
                  ● Kemarin • {yesterdayItems.length} Aktivitas
                </span>
              </div>
              <div className="space-y-4">{yesterdayItems.map(renderCard)}</div>
            </div>
          )}

          {filteredItems.length === 0 && (
            <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-8 text-center shadow-brutal">
              <Bell className="mx-auto h-8 w-8 text-[#FF5D00] mb-2" />
              <div className="text-base font-bold text-[#111111]">
                Tidak ada notifikasi di kategori ini
              </div>
              <p className="mt-1 font-note text-base text-[#3F3F46]">
                Semua aktivitas sudah beres atau dibaca.
              </p>
            </div>
          )}
        </div>

        {/* Right Sidebar (4 Cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Menunggu Tindakanmu */}
          <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#111111]">
                Menunggu Tindakanmu
              </h2>
              <span className="rounded-md border-[1.5px] border-[#111111] bg-[#FFF0E5] px-2 py-0.5 font-mono text-[10px] font-bold text-[#FF5D00]">
                2 Tertunda
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-xl border-2 border-[#111111] bg-[#FFF0E5] p-3.5">
                <div className="flex items-center justify-between font-mono text-[10px] font-bold">
                  <span className="text-[#FF5D00]">● Evaluasi Sesi Tertunda</span>
                  <span className="text-[#111111]">Tenggat 2 jam</span>
                </div>
                <div className="mt-1 text-xs font-bold text-[#111111]">
                  Nadia Putri • Sprint STACK 2026
                </div>
                <Link
                  href="/workspace/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
                  className="btn-brutal mt-2.5 flex w-full items-center justify-center gap-1 rounded-lg bg-[#FF5D00] py-2 text-xs font-bold text-white hover:bg-[#E55300]"
                >
                  <span>Isi Evaluasi (5 ★)</span>
                  <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
                </Link>
              </div>

              <div className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-3.5">
                <div className="flex items-center justify-between font-mono text-[10px] font-bold">
                  <span className="text-[#111111]">● Undangan Ruang Aktif</span>
                  <span className="text-[#52525B]">Sisa 12m</span>
                </div>
                <div className="mt-1 text-xs font-bold text-[#111111]">
                  Arif Kurniawan • Latihan Probabilitas
                </div>
                <Link
                  href="/workspace/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
                  className="btn-brutal mt-2.5 flex w-full items-center justify-center rounded-lg bg-white py-2 text-xs font-bold text-[#111111] hover:bg-[#FFF0E5]"
                >
                  Gabung Sesi
                </Link>
              </div>
            </div>
          </div>

          {/* Preferensi Notifikasi Real-Time */}
          <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal">
            <h2 className="text-sm font-bold text-[#111111]">
              Preferensi Notifikasi Real-Time
            </h2>
            <p className="mt-0.5 font-note text-sm text-[#3F3F46]">
              Sinkronisasi instan via Server-Sent Events (SSE).
            </p>

            <div className="mt-4 space-y-3">
              {[
                {
                  key: "streakAlert" as const,
                  label: "Peringatan Perlindungan Streak",
                },
                {
                  key: "aiMatchAlert" as const,
                  label: "Notifikasi Kecocokan AI (> 90%)",
                },
                {
                  key: "roomMentionAlert" as const,
                  label: "Undangan Ruang & Mention Catatan",
                },
                {
                  key: "facultyDigest" as const,
                  label: "Ringkasan Aktivitas Fakultas UPNVJT",
                },
              ].map((pref) => {
                const enabled = prefs[pref.key];
                return (
                  <button
                    key={pref.key}
                    type="button"
                    onClick={() =>
                      setPrefs((prev) => ({
                        ...prev,
                        [pref.key]: !prev[pref.key],
                      }))
                    }
                    className="flex w-full items-center justify-between gap-3 text-left"
                  >
                    <span className="text-xs font-bold text-[#111111]">
                      {pref.label}
                    </span>
                    <span
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-[#111111] transition ${
                        enabled ? "bg-[#FF5D00]" : "bg-[#FAF6EC]"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full border border-[#111111] bg-white transition-transform ${
                          enabled ? "translate-x-5" : "translate-x-0.5"
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between border-t-2 border-[#111111]/15 pt-3 font-mono text-[10px] font-bold">
              <span className="text-[#16A34A]">● Gateway SSE UPNVJT Aktif</span>
              <span className="text-[#52525B]">11ms latency</span>
            </div>
          </div>

          {/* Rekan UPN Jatim Online */}
          <div className="rounded-2xl border-[2.5px] border-[#111111] bg-white p-5 shadow-brutal">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#111111]">
                Rekan UPN Jatim Online
              </h2>
              <Link
                href="/discovery"
                className="font-mono text-[11px] font-bold text-[#FF5D00] hover:underline"
              >
                Lihat Semua
              </Link>
            </div>

            <div className="mt-4 space-y-2.5">
              {ONLINE_PEERS.map((peer) => (
                <div
                  key={peer.name}
                  className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#FF5D00] font-mono text-[11px] font-bold text-white">
                      {peer.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#111111] truncate">
                        {peer.name}
                      </div>
                      <div className="font-mono text-[10px] font-bold text-[#52525B] truncate">
                        {peer.meta}
                      </div>
                    </div>
                  </div>
                  <Link
                    href={peer.href}
                    className="btn-brutal shrink-0 rounded-lg bg-white px-2.5 py-1 font-mono text-[10px] font-bold text-[#111111] hover:bg-[#FFF0E5]"
                  >
                    {peer.actionLabel}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
