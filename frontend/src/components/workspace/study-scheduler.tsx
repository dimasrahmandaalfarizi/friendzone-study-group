"use client";

import { useState, useEffect } from "react";
import { StudySchedule, StudyMode } from "@/types";
import { Calendar, Clock, MapPin, Plus } from "lucide-react";
import { APIClient } from "@/lib/api-client";
import { formatDate, formatTime } from "@/lib/utils";

interface StudySchedulerProps {
  matchId: string;
  initialSchedules: StudySchedule[];
}

export function StudyScheduler({
  matchId,
  initialSchedules,
}: StudySchedulerProps) {
  const [schedules, setSchedules] = useState<StudySchedule[]>(initialSchedules);

  useEffect(() => {
    setSchedules(initialSchedules);
  }, [initialSchedules]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [mode, setMode] = useState<StudyMode>("ONLINE");
  const [location, setLocation] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !dateTime) return;

    setIsSubmitting(true);
    try {
      if (!APIClient.getToken()) {
        await APIClient.loginDemoAccount();
      }
      const created = await APIClient.post<StudySchedule>(
        `/workspace/${matchId}/schedules`,
        {
          title,
          scheduled_at: new Date(dateTime).toISOString(),
          study_mode: mode,
          location,
        }
      );

      setSchedules((prev) => [...prev, created]);
      setShowAddForm(false);
      setTitle("");
      setDateTime("");
      setLocation("");
    } catch (err) {
      console.error("Failed to add schedule", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-3xl border-[2.5px] border-[#111111] bg-white p-6 shadow-brutal">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FFF0E5] text-[#FF5D00] font-black">
            <Calendar className="h-5 w-5" />
          </div>
          <h3 className="text-base font-black text-[#111111]">
            Agenda Belajar
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-brutal inline-flex items-center gap-1 rounded-xl bg-[#FAF6EC] hover:bg-[#FFF0E5] px-3.5 py-1.5 text-xs font-black text-[#111111]"
        >
          <Plus className="h-4 w-4" />
          {showAddForm ? "Tutup" : "Jadwal Baru"}
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddSchedule}
          className="mb-6 rounded-2xl bg-[#FAF6EC] p-4 border-2 border-[#111111] space-y-3 shadow-brutal-xs"
        >
          <div>
            <label className="font-mono text-[11px] font-black text-[#555555] uppercase tracking-wider">
              Topik Sesi
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Latihan Soal Kalkulus II"
              className="mt-1 w-full rounded-xl border-2 border-[#111111] bg-white px-3 py-2 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-mono text-[11px] font-black text-[#555555] uppercase tracking-wider">
                Waktu
              </label>
              <input
                type="datetime-local"
                required
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="mt-1 w-full rounded-xl border-2 border-[#111111] bg-white px-3 py-2 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
              />
            </div>
            <div>
              <label className="font-mono text-[11px] font-black text-[#555555] uppercase tracking-wider">
                Mode
              </label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as StudyMode)}
                className="mt-1 w-full rounded-xl border-2 border-[#111111] bg-white px-3 py-2 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
              >
                <option value="ONLINE">Daring (Google Meet)</option>
                <option value="OFFLINE">Luring (Perpus / Kafe)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-mono text-[11px] font-black text-[#555555] uppercase tracking-wider">
              Lokasi / Tautan
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="https://meet.google.com/xxx atau Perpustakaan Pusat UPNVJT"
              className="mt-1 w-full rounded-xl border-2 border-[#111111] bg-white px-3 py-2 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-brutal w-full rounded-xl bg-[#FF5D00] hover:bg-[#E55300] py-2.5 text-xs font-black text-white"
          >
            {isSubmitting ? "Menyimpan..." : "Tambahkan ke Kalender Bersama"}
          </button>
        </form>
      )}

      {/* Schedule Items */}
      {schedules.length === 0 ? (
        <p className="text-center py-6 text-xs font-bold text-[#666666]">
          Belum ada jadwal sesi belajar bersama. Buat yang pertama!
        </p>
      ) : (
        <div className="space-y-2.5">
          {schedules.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#111111] bg-[#FAF6EC] p-4 shadow-brutal-xs"
            >
              <div className="min-w-0">
                <h4 className="text-xs font-black text-[#111111]">
                  {item.title}
                </h4>
                <div className="mt-1.5 flex flex-wrap items-center gap-3 font-mono text-[11px] font-bold text-[#555555]">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#FF5D00]" />
                    {formatDate(item.scheduled_at)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#111111]" />
                    {formatTime(item.scheduled_at)}
                  </span>
                  {item.location_details && (
                    <span className="flex items-center gap-1 truncate max-w-[160px]">
                      <MapPin className="h-3.5 w-3.5 text-[#15803D] shrink-0" />
                      <span className="truncate">{item.location_details}</span>
                    </span>
                  )}
                </div>
              </div>

              <span className="shrink-0 rounded-xl bg-white border-2 border-[#111111] px-2.5 py-1 font-mono text-[10px] font-black text-[#111111]">
                {item.study_mode === "ONLINE" ? "DARING" : "LURING"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
