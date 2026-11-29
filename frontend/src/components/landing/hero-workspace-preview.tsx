"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Flame,
  Check,
  CheckCircle2,
  Circle,
  Lock,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";
import { useLandingLive } from "./landing-live-provider";

interface PreviewTask {
  id: string;
  title: string;
  status: "done" | "progress" | "todo";
  ownerLabel: string;
}

const INITIAL_TASKS: PreviewTask[] = [
  {
    id: "t1",
    title: "Review Algoritma Dijkstra & Bellman-Ford",
    status: "done",
    ownerLabel: "Selesai • Nadia",
  },
  {
    id: "t2",
    title: "Implementasi Priority Queue di Golang",
    status: "progress",
    ownerLabel: "Sedang Dikerjakan",
  },
  {
    id: "t3",
    title: "Latihan 5 Kasus Struktur Data & Graf",
    status: "todo",
    ownerLabel: "Tandai Selesai",
  },
];

const INITIAL_SECONDS = 24 * 60 + 18;
const TOTAL_SECONDS = 25 * 60;

export function HeroWorkspacePreview() {
  const { overview } = useLandingLive();
  const [tasks, setTasks] = useState<PreviewTask[]>(INITIAL_TASKS);
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);
  const [timerRunning, setTimerRunning] = useState(false);
  const [streakDays, setStreakDays] = useState(5);
  const [evaluatedToday, setEvaluatedToday] = useState(false);

  useEffect(() => {
    const fw = overview?.featured_workspace;
    if (!fw) return;

    if (fw.tasks && fw.tasks.length > 0) {
      setTasks(
        fw.tasks.map((t) => ({
          id: t.id,
          title: t.title,
          status: t.status,
          ownerLabel: t.owner_label,
        }))
      );
    }
    if (!evaluatedToday && typeof fw.current_streak === "number") {
      setStreakDays(fw.current_streak);
    }
  }, [overview, evaluatedToday]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : TOTAL_SECONDS));
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        if (task.status === "done") {
          return {
            ...task,
            status: "todo",
            ownerLabel: "Tandai Selesai",
          };
        }
        return {
          ...task,
          status: "done",
          ownerLabel: "Selesai • Kamu",
        };
      })
    );
  };

  const handleQuickEvaluate = () => {
    if (!evaluatedToday) {
      setEvaluatedToday(true);
      setStreakDays((d) => d + 1);
    }
  };

  const completedCount = tasks.filter((t) => t.status === "done").length;
  const progressPercent = Math.round((completedCount / tasks.length) * 100);

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference * (1 - (TOTAL_SECONDS - secondsLeft) / TOTAL_SECONDS);

  const fw = overview?.featured_workspace;
  const matchId = fw?.match_id || "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const partnerTitle = fw?.partner_title || "Nadia Putri (SI) & Dimas R. (Sains Data)";
  const sessionMeta =
    fw?.session_meta || "Struktur Data & Graf • Perpustakaan Pusat UPNVJT";
  const matchScore = fw?.match_score || 94;
  const noteSnippet =
    fw?.note_snippet ||
    "Pertemuan Minggu 19.30 WIB via Google Meet — bahas 2 soal UTS Graf dan verifikasi kompleksitas O(V log V).";
  const dbLabel =
    overview?.storage_mode === "vercel_postgres"
      ? "Tersinkron ke Vercel Postgres & pgvector"
      : overview
      ? "Terhubung ke Backend API (Mode Preview)"
      : "Tersimpan otomatis ke PostgreSQL & Redis";

  return (
    <div className="relative mx-auto max-w-4xl">
      {/* Brutalist Browser Window Frame */}
      <div className="rounded-xl border-[3px] border-[#111111] bg-white shadow-brutal-xl overflow-hidden">
        {/* Browser Chrome Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-[2.5px] border-[#111111] bg-[#FFF0E5] px-4 py-2.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border-[1.5px] border-[#111111] bg-[#FF5D00]" />
              <span className="h-3 w-3 rounded-full border-[1.5px] border-[#111111] bg-white" />
              <span className="h-3 w-3 rounded-full border-[1.5px] border-[#111111] bg-[#4ADE80]" />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-md border-2 border-[#111111] bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#111111]">
              <Lock className="h-3 w-3 text-[#111111]" />
              <span>app.friendzone.id/workspace</span>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] font-bold">
            <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-[#111111] bg-[#4ADE80] px-2.5 py-0.5 text-[#111111]">
              <span className="h-2 w-2 rounded-full border border-[#111111] bg-white animate-pulse" />
              {matchScore}% AI Match • {overview?.sse_active ? "SSE Aktif" : "Live Preview"}
            </span>
          </div>
        </div>

        {/* Inside Workspace Body */}
        <div className="p-4 sm:p-5 bg-[#FAF6EC]">
          {/* Partner Session Header Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border-2 border-[#111111] bg-white px-4 py-3 shadow-brutal-xs">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2 shrink-0">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#FF5D00] font-mono text-xs font-bold text-white">
                  NP
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#FFF0E5] font-mono text-xs font-bold text-[#111111]">
                  DR
                </div>
              </div>
              <div className="text-left">
                <div className="text-xs sm:text-sm font-bold text-[#111111]">
                  {partnerTitle}
                </div>
                <div className="flex items-center gap-1.5 font-note text-sm text-[#3F3F46]">
                  <span className="h-2 w-2 rounded-full border border-[#111111] bg-[#4ADE80]" />
                  <span>{sessionMeta}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              <Link
                href={`/workspace/${matchId}`}
                className="btn-brutal inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#111111]"
              >
                Buka Workspace
              </Link>
              <button
                type="button"
                onClick={handleQuickEvaluate}
                className={`btn-brutal inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${
                  evaluatedToday
                    ? "bg-[#4ADE80] text-[#111111]"
                    : "bg-[#FF5D00] text-white hover:bg-[#E55300]"
                }`}
              >
                {evaluatedToday ? (
                  <>
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    Streak +1 Tercatat
                  </>
                ) : (
                  "Evaluasi Sesi"
                )}
              </button>
            </div>
          </div>

          {/* 2-Column Split: Focus Timer + Collaborative Checklist */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Left Column: Pomodoro & Streak */}
            <div className="md:col-span-4 rounded-xl border-2 border-[#111111] bg-white p-4 shadow-brutal-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Fokus Pomodoro
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    aria-label={timerRunning ? "Jeda timer" : "Mulai timer"}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border-2 border-[#111111] bg-[#FF5D00] text-white hover:bg-[#E55300]"
                  >
                    {timerRunning ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setSecondsLeft(INITIAL_SECONDS);
                    }}
                    aria-label="Reset timer"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border-2 border-[#111111] bg-white text-[#111111] hover:bg-[#FAF6EC]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Circular SVG Ring */}
              <div className="my-4 flex flex-col items-center justify-center">
                <div className="relative flex h-28 w-28 items-center justify-center">
                  <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r={ringRadius}
                      fill="none"
                      stroke="#E5DFCF"
                      strokeWidth="8"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r={ringRadius}
                      fill="none"
                      stroke="#FF5D00"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono text-xl font-bold tracking-tight text-[#111111] tabular-nums">
                      {minutes}:{seconds}
                    </span>
                    <span className="font-hand text-sm font-bold text-[#3F3F46]">
                      {timerRunning ? "Berjalan!" : "Sesi Fokus"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Streak Card */}
              <div className="flex items-center gap-2.5 rounded-lg border-2 border-[#111111] bg-[#FFF0E5] px-3 py-2 text-left shadow-brutal-xs">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-2 border-[#111111] bg-[#FF5D00] text-white">
                  <Flame className="h-4 w-4 fill-white text-white" />
                </div>
                <div>
                  <div className="font-mono text-xs font-bold text-[#111111]">
                    {streakDays} Hari Streak
                  </div>
                  <div className="font-hand text-sm font-bold leading-none text-[#111111]">
                    Anti free-rider terjaga
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Notion-like Collaborative Checklist */}
            <div className="md:col-span-8 rounded-xl border-2 border-[#111111] bg-white p-4 shadow-brutal-xs flex flex-col justify-between text-left">
              <div>
                {/* Header + Progress Bar */}
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b-2 border-[#111111]">
                  <div className="flex items-center gap-2">
                    <span className="inline-block h-2.5 w-2.5 rounded-full border border-[#111111] bg-[#4ADE80]" />
                    <span className="text-xs font-bold text-[#111111]">
                      Target Belajar Pekan Ini
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold text-[#111111]">
                      {completedCount}/{tasks.length}
                    </span>
                    <div className="h-2.5 w-16 overflow-hidden rounded-full border-[1.5px] border-[#111111] bg-[#FAF6EC]">
                      <div
                        className="h-full bg-[#4ADE80] transition-all duration-300"
                        style={{ width: `${Math.max(progressPercent, 15)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Interactive Task Rows */}
                <div className="mt-3 space-y-2">
                  {tasks.map((task) => {
                    const isDone = task.status === "done";
                    const isProgress = task.status === "progress";
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className="flex w-full items-center justify-between gap-2 rounded-lg border-2 border-[#111111] bg-[#FAF6EC] px-3 py-2 text-left transition hover:bg-[#FEF9C3]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isDone ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A34A] stroke-[2.5]" />
                          ) : isProgress ? (
                            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FFE600]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />
                            </span>
                          ) : (
                            <Circle className="h-4 w-4 shrink-0 text-[#111111]" />
                          )}
                          <span
                            className={`truncate text-xs font-bold ${
                              isDone
                                ? "text-[#71717A] line-through"
                                : "text-[#111111]"
                            }`}
                          >
                            {task.title}
                          </span>
                        </div>

                        <span
                          className={`shrink-0 rounded border-[1.5px] border-[#111111] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111] ${
                            isDone
                              ? "bg-[#4ADE80]"
                              : isProgress
                              ? "bg-[#FFE600]"
                              : "bg-white"
                          }`}
                        >
                          {task.ownerLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Embedded Shared Note Box (Handwritten Sticky Note Style) */}
                <div className="mt-3 rounded-lg border-2 border-[#111111] bg-[#FFF0E5] px-3.5 py-2.5">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                    Catatan Bersama (ala Notion)
                  </div>
                  <p className="mt-1 font-note text-base leading-snug text-[#111111]">
                    {noteSnippet}
                  </p>
                </div>
              </div>

              {/* Bottom Sync Bar */}
              <div className="mt-3 flex items-center justify-between border-t-2 border-[#111111] pt-2 font-mono text-[10px] font-bold text-[#3F3F46]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full border border-[#111111] bg-[#4ADE80]" />
                  {dbLabel}
                </span>
                <span className="text-[#111111]">
                  {overview?.stats.total_students
                    ? `${overview.stats.total_students} mahasiswa`
                    : "2 mahasiswa aktif"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
