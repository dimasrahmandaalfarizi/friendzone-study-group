"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { NotionEditor } from "@/components/workspace/notion-editor";
import { StudyScheduler } from "@/components/workspace/study-scheduler";
import { StreakEvalDialog } from "@/components/workspace/streak-eval-dialog";
import { TaskNote, StudySchedule, Match, User } from "@/types";
import { APIClient } from "@/lib/api-client";
import { ShieldCheck, LogIn } from "lucide-react";
import { StreakBadge } from "@/components/layout/streak-badge";

export default function WorkspacePage() {
  const params = useParams();
  const matchId = params.matchId as string;

  const [note, setNote] = useState<TaskNote | null>(null);
  const [schedules, setSchedules] = useState<StudySchedule[]>([]);
  const [matchData, setMatchData] = useState<Match | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [connectingDemo, setConnectingDemo] = useState(false);

  const loadWorkspace = useCallback(async () => {
    try {
      if (!APIClient.getToken()) {
        setNeedsAuth(true);
      } else {
        setNeedsAuth(false);
        const [me, detail, noteData, schedData] = await Promise.all([
          APIClient.get<User>("/profile/me").catch(() => null),
          APIClient.get<Match>(`/workspace/${matchId}`).catch(() => null),
          APIClient.get<TaskNote>(`/workspace/${matchId}/notes`),
          APIClient.get<StudySchedule[]>(`/workspace/${matchId}/schedules`),
        ]);
        if (me) setCurrentUser(me);
        if (detail) setMatchData(detail);
        setNote(noteData);
        setSchedules(schedData || []);
        return;
      }
    } catch (e) {
      console.error("Workspace load fallback:", e);
    }

    // Fallback preview state when unauthenticated
    setNote({
      id: "sample-note-1",
      match_id: matchId,
      title: "Target Belajar Bab 4: Struktur Data & Graf",
      content: [
        { id: "1", type: "heading", content: "Agenda Belajar Pekan Ini" },
        {
          id: "2",
          type: "checklist",
          content: "Review Algoritma Dijkstra & Bellman-Ford",
          checked: true,
        },
        {
          id: "3",
          type: "checklist",
          content: "Implementasi Priority Queue di Golang",
          checked: false,
        },
        {
          id: "4",
          type: "paragraph",
          content: "Ketemuan di Kafe dekat Kampus Sabtu jam 14.00 WIB.",
        },
      ],
      last_edited_by: "user-1",
      updated_at: new Date().toISOString(),
    });

    setSchedules([
      {
        id: "s1",
        match_id: matchId,
        created_by: "user-1",
        title: "Sesi Diskusi Graf & BFS/DFS",
        scheduled_at: new Date(Date.now() + 86400000).toISOString(),
        study_mode: "OFFLINE",
        location_details: "Perpustakaan Lt. 2 Ruang Diskusi",
        status: "SCHEDULED",
      },
    ]);
  }, [matchId]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const handleConnectDemo = async () => {
    setConnectingDemo(true);
    try {
      await APIClient.loginDemoAccount();
      await loadWorkspace();
    } finally {
      setConnectingDemo(false);
    }
  };

  const partner: User | undefined = (() => {
    if (!matchData) return undefined;
    if (currentUser && matchData.user_a_id === currentUser.id) {
      return matchData.user_b;
    }
    if (currentUser && matchData.user_b_id === currentUser.id) {
      return matchData.user_a;
    }
    return matchData.user_b || matchData.user_a;
  })();

  const partnerName = partner?.full_name || "Nadia Putri";
  const partnerId = partner?.id || "22222222-2222-4222-8222-222222222222";
  const partnerInitials = partnerName
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const partnerSubtitle = partner
    ? `${partner.major} • ${partner.university} (${matchData?.match_score || 94}% AI Match)`
    : 'Sistem Informasi • UPN "Veteran" Jawa Timur (94% AI Match)';
  const streakCount = matchData?.current_streak ?? 5;

  return (
    <div className="space-y-6">
      {needsAuth && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#111111] bg-[#FFF0E5] px-4 py-3 text-xs shadow-brutal-xs">
          <div className="font-medium text-[#111111]">
            <span className="font-black text-[#FF5D00]">
              Mode Preview:
            </span>{" "}
            Hubungkan akun demo untuk menyimpan catatan, jadwal, dan klaim streak
            ke database.
          </div>
          <button
            type="button"
            onClick={handleConnectDemo}
            disabled={connectingDemo}
            className="btn-brutal inline-flex items-center gap-1.5 rounded-xl bg-[#FF5D00] hover:bg-[#E55300] px-4 py-2 text-[11px] font-black text-white disabled:opacity-50"
          >
            <LogIn className="h-3.5 w-3.5" />
            {connectingDemo ? "Menghubungkan..." : "Hubungkan Akun Demo"}
          </button>
        </div>
      )}

      {/* Workspace Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border-[2.5px] border-[#111111] bg-white p-6 shadow-brutal">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#111111] bg-[#FF5D00] text-xl font-black text-white shadow-brutal-xs">
            {partnerInitials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-[#111111]">
                Ruang Kolaborasi: {partnerName} &amp; Kamu
              </h1>
              <ShieldCheck className="h-5 w-5 text-[#15803D] shrink-0" />
            </div>
            <p className="font-mono text-xs font-bold text-[#666666] mt-0.5">
              {partnerSubtitle}
            </p>
          </div>
        </div>

        {/* Streak Counter & Action */}
        <div className="flex flex-wrap items-center gap-3">
          <StreakBadge days={streakCount} variant="pill" showLabel />

          <StreakEvalDialog
            matchId={matchId}
            partnerId={partnerId}
            partnerName={partnerName}
            onEvaluationSuccess={loadWorkspace}
          />
        </div>
      </div>

      {/* Main Workspace Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {note ? (
            <NotionEditor initialNote={note} />
          ) : (
            <div className="h-72 rounded-3xl border-[2.5px] border-[#111111] bg-white p-6 shadow-brutal animate-pulse" />
          )}
        </div>

        <div className="space-y-6">
          <StudyScheduler matchId={matchId} initialSchedules={schedules} />

          <div className="rounded-3xl border-[2.5px] border-[#111111] bg-[#FFF0E5] p-5 shadow-brutal-xs">
            <div className="font-mono text-[10px] font-black uppercase tracking-wider text-[#FF5D00] mb-1">
              ANTI FREE-RIDER • UPNVJT
            </div>
            <div className="font-black text-sm text-[#111111] mb-1.5">
              Sistem Bebas Free-Rider
            </div>
            <p className="text-xs font-medium leading-relaxed text-[#444444]">
              Berdasarkan studi <em>Donia et al. (2020)</em>, pengisian evaluasi
              rekan berkala terbukti memangkas kemalasan kelompok hingga 65%.
              Pastikan kalian saling memberi feedback jujur setelah belajar!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
