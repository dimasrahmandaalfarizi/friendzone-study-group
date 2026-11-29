"use client";

import { CandidateCard as CandidateCardType } from "@/types";
import { Star, MapPin, Heart, X, CheckCircle2 } from "lucide-react";

interface CandidateCardProps {
  candidate: CandidateCardType;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
}

export function CandidateCard({
  candidate,
  onSwipeLeft,
  onSwipeRight,
}: CandidateCardProps) {
  return (
    <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border-[3px] border-[#111111] bg-white shadow-brutal-lg transition-all">
      {/* Brutalist Header Banner */}
      <div className="relative h-40 border-b-[2.5px] border-[#111111] bg-[#FF5D00] p-4">
        {/* Match Percentage Sticker */}
        <div className="inline-block -rotate-2 rounded-lg border-2 border-[#111111] bg-white px-3 py-1 font-mono text-xs font-bold text-[#111111] shadow-brutal-xs">
          <span className="tabular-nums">{candidate.match_score}% MATCH</span>
        </div>

        {/* Study Mode Badge */}
        <div className="absolute right-4 top-4 rounded-lg border-2 border-[#111111] bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-[#111111] shadow-brutal-xs">
          {candidate.study_mode === "BOTH"
            ? "Daring & Luring"
            : candidate.study_mode === "ONLINE"
            ? "Daring"
            : "Luring"}
        </div>

        {/* Rating Floating Badge */}
        <div className="absolute bottom-3 right-4 flex items-center gap-1 rounded-lg border-2 border-[#111111] bg-white px-2.5 py-1 font-mono text-xs font-bold text-[#111111] shadow-brutal-xs">
          <Star className="h-3.5 w-3.5 fill-[#FF5D00] text-[#FF5D00]" />
          <span>{Number(candidate.overall_rating || 5).toFixed(1)}</span>
          <span className="text-[#52525B]">({candidate.rating_count})</span>
        </div>
      </div>

      {/* Avatar & Content */}
      <div className="px-6 pt-0 pb-6">
        <div className="-mt-12 mb-3 flex items-end justify-between">
          <div className="relative flex h-24 w-24 items-center justify-center rounded-xl border-[3px] border-[#111111] bg-[#FFF0E5] font-mono text-3xl font-bold text-[#FF5D00] shadow-brutal-sm overflow-hidden">
            {candidate.avatar_url ? (
              <img
                src={candidate.avatar_url}
                alt={candidate.full_name}
                className="h-full w-full object-cover"
              />
            ) : (
              candidate.full_name.substring(0, 2).toUpperCase()
            )}
          </div>

          <div className="mb-1 flex items-center gap-1 rounded-md border-2 border-[#111111] bg-[#DCFCE7] px-2.5 py-0.5 font-hand text-sm font-bold text-[#111111]">
            <CheckCircle2 className="h-3.5 w-3.5 stroke-[2.5]" />
            Terverifikasi
          </div>
        </div>

        {/* Name & Campus */}
        <div>
          <h3 className="text-xl font-bold tracking-tight text-[#111111]">
            {candidate.full_name}
          </h3>
          <p className="flex items-center gap-1.5 text-xs font-bold text-[#3F3F46] mt-0.5">
            <MapPin className="h-3.5 w-3.5 text-[#FF5D00] shrink-0 stroke-[2.5]" />
            <span>
              {candidate.major} • {candidate.university} (Sem {candidate.semester})
            </span>
          </p>
        </div>

        {/* Handwritten Sticky-Note Bio */}
        {candidate.bio && (
          <div className="mt-3 rounded-lg border-2 border-[#111111] bg-[#FFF0E5] p-3 font-note text-base leading-snug text-[#111111] shadow-brutal-xs">
            &ldquo;{candidate.bio}&rdquo;
          </div>
        )}

        {/* Learning Style Tags (Clean Typography, No Slop Icons/Emojis) */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <span className="rounded-md border-[1.5px] border-[#111111] bg-[#FFF0E5] px-2.5 py-1 font-mono text-[11px] font-bold text-[#111111]">
            {candidate.learning_style?.time === "NIGHT_OWL"
              ? "Night Owl"
              : candidate.learning_style?.time === "EARLY_BIRD"
              ? "Early Bird"
              : "Flexible"}
          </span>
          <span className="rounded-md border-[1.5px] border-[#111111] bg-[#FAF6EC] px-2.5 py-1 font-mono text-[11px] font-bold text-[#111111]">
            {candidate.learning_style?.place || "Cafe / Perpus"}
          </span>
          <span className="rounded-md border-[1.5px] border-[#111111] bg-[#FFF0E5] px-2.5 py-1 font-mono text-[11px] font-bold text-[#111111]">
            {candidate.learning_style?.method || "Pomodoro"}
          </span>
        </div>

        {/* Courses */}
        {candidate.courses && candidate.courses.length > 0 && (
          <div className="mt-4">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#52525B]">
              Mata Kuliah Semester Ini:
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {candidate.courses.map((course, idx) => (
                <span
                  key={idx}
                  className="rounded-md border-[1.5px] border-[#111111] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#111111]"
                >
                  {course}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Brutalist Action Buttons */}
        <div className="mt-6 flex items-center justify-center gap-6">
          <button
            onClick={onSwipeLeft}
            className="btn-brutal flex h-14 w-14 items-center justify-center rounded-xl bg-white text-[#111111] hover:bg-[#FFE4E6]"
            title="Lewati"
          >
            <X className="h-7 w-7 stroke-[3]" />
          </button>
          <button
            onClick={onSwipeRight}
            className="btn-brutal flex h-16 w-16 items-center justify-center rounded-xl bg-[#FF5D00] text-white hover:bg-[#E55300]"
            title="Ajak Belajar Bareng"
          >
            <Heart className="h-8 w-8 fill-white stroke-[2.5]" />
          </button>
        </div>
      </div>
    </div>
  );
}
