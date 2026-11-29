"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import { APIClient } from "@/lib/api-client";

interface CreateRoomModalProps {
  open: boolean;
  onClose: () => void;
  defaultMatchId?: string;
}

const DEFAULT_CATEGORIES = ["Lomba", "Belajar"] as const;

const POMODORO_PRESETS = [
  { id: "25", label: "25/5 mnt", sub: "Klasik" },
  { id: "50", label: "50/10 mnt", sub: "Rekomendasi" },
  { id: "90", label: "90 mnt", sub: "Deep Work" },
];

const QUICK_PARTNERS = [
  "Nadia Putri • FIK (94%)",
  "Raka Pratama • FEB (89%)",
  "Alya Zahra • FAD (91%)",
];

export function CreateRoomModal({
  open,
  onClose,
  defaultMatchId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
}: CreateRoomModalProps) {
  const router = useRouter();
  const [roomName, setRoomName] = useState("");
  const [category, setCategory] = useState<"Lomba" | "Belajar">("Lomba");
  const [mode, setMode] = useState<"ONLINE" | "OFFLINE">("ONLINE");
  const [pomodoro, setPomodoro] = useState("50");
  const [partnerQuery, setPartnerQuery] = useState("");
  const [selectedPartners, setSelectedPartners] = useState<string[]>([
    QUICK_PARTNERS[0],
  ]);
  const [privacy, setPrivacy] = useState<"PRIVATE" | "OPEN">("PRIVATE");
  const [requireEval, setRequireEval] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!open || !mounted) return null;

  const togglePartner = (p: string) => {
    setSelectedPartners((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomName.trim()) return;
    setSubmitting(true);

    try {
      if (APIClient.getToken()) {
        await APIClient.post(`/workspace/${defaultMatchId}/schedules`, {
          title: `[${category}] ${roomName.trim()}`,
          scheduled_at: new Date(Date.now() + 3600 * 1000).toISOString(),
          study_mode: mode,
          location_details:
            mode === "ONLINE"
              ? "https://meet.google.com/upnvjt-study-room"
              : "Perpustakaan Pusat UPNVJT Lt. 2",
        }).catch(() => {});
      }
      onClose();
      router.push(`/workspace/${defaultMatchId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#111111]/65 backdrop-blur-sm p-4">
      <div className="flex w-full max-w-xl max-h-[88vh] flex-col overflow-hidden rounded-2xl border-[3px] border-[#111111] bg-[#FAF6EC] shadow-brutal-xl">
        {/* Fixed Header */}
        <div className="shrink-0 flex items-start justify-between gap-3 border-b-2 border-[#111111]/15 bg-[#FAF6EC] px-6 py-4">
          <div>
            <span className="inline-block rounded-md border-[1.5px] border-[#111111] bg-[#FF5D00] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
              Ruang Baru • UPNVJT
            </span>
            <h2 className="mt-2 text-xl font-bold text-[#111111]">
              Buat Ruang Belajar Baru
            </h2>
            <p className="font-note text-base text-[#3F3F46]">
              Siapkan catatan bersama, timer Pomodoro, dan evaluasi mutual UPNVJT.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="btn-brutal flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#111111]"
          >
            <X className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="flex flex-1 flex-col overflow-hidden">
          {/* Scrollable Body */}
          <div className="brutal-scroll flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {/* Nama Ruang Belajar (Input Mandiri User) */}
          <div>
            <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
              Nama Ruang Belajar
            </label>
            <input
              type="text"
              required
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              placeholder="Tulis nama ruang belajarmu sendiri..."
              className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-white px-3.5 py-2.5 text-xs font-bold text-[#111111] placeholder:text-[#71717A] outline-none focus:bg-[#FFF0E5]"
            />

            {/* Kategori Default: HANYA Lomba & Belajar */}
            <div className="mt-2.5 flex items-center gap-2">
              {DEFAULT_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-lg border-2 border-[#111111] px-3.5 py-1 font-mono text-xs font-bold transition ${
                      active
                        ? "bg-[#FF5D00] text-white shadow-[2px_2px_0px_#111111]"
                        : "bg-white text-[#111111] hover:bg-[#FFF0E5]"
                    }`}
                  >
                    {cat} {active ? "✓" : ""}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode & Durasi Pomodoro */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Mode &amp; Lokasi Belajar
              </label>
              <div className="mt-1.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode("ONLINE")}
                  className={`flex-1 rounded-xl border-2 border-[#111111] py-2 text-xs font-bold transition ${
                    mode === "ONLINE"
                      ? "bg-[#FF5D00] text-white shadow-[2px_2px_0px_#111111]"
                      : "bg-white text-[#111111]"
                  }`}
                >
                  Online (GMeet)
                </button>
                <button
                  type="button"
                  onClick={() => setMode("OFFLINE")}
                  className={`flex-1 rounded-xl border-2 border-[#111111] py-2 text-xs font-bold transition ${
                    mode === "OFFLINE"
                      ? "bg-[#FF5D00] text-white shadow-[2px_2px_0px_#111111]"
                      : "bg-white text-[#111111]"
                  }`}
                >
                  Tatap Muka
                </button>
              </div>
              <div className="mt-2 rounded-lg border-[1.5px] border-[#111111] bg-[#FFF0E5] px-2.5 py-1 font-mono text-[10px] font-bold text-[#111111] truncate">
                {mode === "ONLINE"
                  ? "Tautan: meet.google.com/upnvjt-room"
                  : "Lokasi: Perpustakaan Pusat UPNVJT Lt. 2"}
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Durasi Fokus Pomodoro
              </label>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {POMODORO_PRESETS.map((p) => {
                  const active = pomodoro === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPomodoro(p.id)}
                      className={`rounded-xl border-2 border-[#111111] p-2 text-center transition ${
                        active
                          ? "bg-[#FFF0E5] shadow-[2px_2px_0px_#111111]"
                          : "bg-white"
                      }`}
                    >
                      <div className="font-mono text-[11px] font-bold text-[#111111]">
                        {p.label}
                      </div>
                      <div className="text-[9px] font-bold text-[#52525B]">
                        {p.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Undang Partner Belajar */}
          <div>
            <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
              Undang Partner Belajar UPNVJT
            </label>
            <input
              type="text"
              value={partnerQuery}
              onChange={(e) => setPartnerQuery(e.target.value)}
              placeholder="Cari nama atau prodi di UPNVJT..."
              className="mt-1.5 w-full rounded-xl border-2 border-[#111111] bg-white px-3.5 py-2 text-xs font-bold text-[#111111] placeholder:text-[#71717A] outline-none focus:bg-[#FFF0E5]"
            />

            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_PARTNERS.filter((p) =>
                p.toLowerCase().includes(partnerQuery.toLowerCase())
              ).map((p) => {
                const active = selectedPartners.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePartner(p)}
                    className={`rounded-lg border-[1.5px] border-[#111111] px-2.5 py-1 font-mono text-[10px] font-bold transition ${
                      active
                        ? "bg-[#FF5D00] text-white"
                        : "bg-white text-[#111111] hover:bg-[#FFF0E5]"
                    }`}
                  >
                    {active ? "✓ " : "+ "}
                    {p}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-bold text-[#111111]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="roomPrivacy"
                  checked={privacy === "PRIVATE"}
                  onChange={() => setPrivacy("PRIVATE")}
                  className="accent-[#FF5D00]"
                />
                <span>Privat (Khusus Undangan)</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="roomPrivacy"
                  checked={privacy === "OPEN"}
                  onChange={() => setPrivacy("OPEN")}
                  className="accent-[#FF5D00]"
                />
                <span>Terbuka untuk Mahasiswa UPNVJT</span>
              </label>
            </div>
          </div>

          {/* Wajib Evaluasi Mutual Pasca-Sesi */}
          <button
            type="button"
            onClick={() => setRequireEval((r) => !r)}
            className="flex w-full items-center justify-between gap-3 rounded-xl border-2 border-[#111111] bg-[#FFF0E5] p-3.5 text-left"
          >
            <div>
              <div className="text-xs font-bold text-[#111111]">
                Wajib Evaluasi Mutual Pasca-Sesi
              </div>
              <div className="font-note text-sm text-[#3F3F46]">
                Setiap anggota wajib mengisi rating kontribusi agar streak terkunci.
              </div>
            </div>
            <span
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-[#111111] transition ${
                requireEval ? "bg-[#FF5D00]" : "bg-white"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full border border-[#111111] bg-white transition-transform ${
                  requireEval ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </span>
          </button>

          </div>

          {/* Fixed Footer Buttons */}
          <div className="shrink-0 flex items-center justify-end gap-2.5 border-t-2 border-[#111111]/15 bg-[#FAF6EC] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-brutal rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#111111]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting || !roomName.trim()}
              className="btn-brutal inline-flex items-center gap-1.5 rounded-xl bg-[#FF5D00] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#E55300] disabled:opacity-50"
            >
              <span>{submitting ? "Membuat..." : "Buat & Masuk ke Ruang"}</span>
              <ArrowRight className="h-4 w-4 stroke-[2.5]" />
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
