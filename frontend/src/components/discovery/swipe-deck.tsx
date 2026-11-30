"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CandidateCard as CandidateCardType, SwipeResponse } from "@/types";
import { CandidateCard } from "./candidate-card";
import { ArrowRight, RotateCcw } from "lucide-react";
import Link from "next/link";

interface SwipeDeckProps {
  candidates: CandidateCardType[];
  onSwipe: (targetId: string, direction: "LIKE" | "PASS") => Promise<SwipeResponse>;
  onRefresh: () => void;
}

export function SwipeDeck({
  candidates: initialCandidates,
  onSwipe,
  onRefresh,
}: SwipeDeckProps) {
  const [deck, setDeck] = useState<CandidateCardType[]>(initialCandidates);
  const [matchedPartner, setMatchedPartner] = useState<CandidateCardType | null>(null);
  const [matchId, setMatchId] = useState<string | null>(null);

  const handleAction = async (direction: "LIKE" | "PASS") => {
    if (deck.length === 0) return;

    const currentCandidate = deck[0];
    setDeck((prev) => prev.slice(1));

    try {
      const res = await onSwipe(currentCandidate.id, direction);
      if (res.is_match && res.match_id) {
        setMatchedPartner(currentCandidate);
        setMatchId(res.match_id);
      }
    } catch (e) {
      console.error("Failed to register swipe", e);
    }
  };

  if (deck.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto rounded-2xl border-[3px] border-[#111111] bg-[#FFF0E5] shadow-brutal-lg">
        <h3 className="text-xl font-bold text-[#111111]">
          Semua Calon Sudah Dilihat!
        </h3>
        <p className="mt-2 font-note text-lg text-[#27272A] max-w-xs">
          Kamu sudah melihat semua partner belajar potensial. Mau putar ulang rekomendasi?
        </p>
        <button
          onClick={onRefresh}
          className="btn-brutal mt-6 inline-flex items-center gap-2 rounded-xl bg-[#FF5D00] px-5 py-3 text-xs font-bold text-white hover:bg-[#E55300]"
        >
          <RotateCcw className="h-4 w-4 stroke-[2.5]" />
          Muat Ulang Rekomendasi
        </button>
      </div>
    );
  }

  const current = deck[0];

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[520px] w-full">
      {/* Brutalist Match Modal Celebration */}
      <AnimatePresence>
        {matchedPartner && matchId && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/70 backdrop-blur-sm p-4"
          >
            <div className="w-full max-w-sm rounded-2xl border-[3px] border-[#111111] bg-[#FAF6EC] p-7 text-center shadow-brutal-xl">
              <span className="inline-block -rotate-2 rounded-md border-2 border-[#111111] bg-[#FF5D00] px-3 py-1 font-mono text-xs font-bold text-white shadow-brutal-xs">
                MATCHED {matchedPartner.match_score}% SEFREKUENSI!
              </span>

              <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#111111]">
                Study Match!
              </h2>
              <p className="mt-1 font-note text-lg text-[#27272A]">
                Kamu dan{" "}
                <span className="font-bold underline decoration-2 decoration-[#FF5D00]">
                  {matchedPartner.full_name}
                </span>{" "}
                siap belajar bareng!
              </p>

              <div className="mt-6 flex flex-col gap-2.5">
                <Link
                  href={`/workspace/${matchId}`}
                  className="btn-brutal inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5D00] py-3.5 text-xs font-bold text-white hover:bg-[#E55300]"
                >
                  Buka Ruang Belajar (Workspace)
                  <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                </Link>
                <button
                  onClick={() => setMatchedPartner(null)}
                  className="rounded-xl py-2.5 font-mono text-xs font-bold text-[#3F3F46] hover:text-[#111111] hover:underline transition"
                >
                  Nanti Dulu, Lanjut Swipe
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Swipeable Card Deck */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={current.id}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={(_, info) => {
            if (info.offset.x > 100) {
              handleAction("LIKE");
            } else if (info.offset.x < -100) {
              handleAction("PASS");
            }
          }}
          exit={{
            x: 350,
            opacity: 0,
            rotate: 15,
            transition: { duration: 0.2 },
          }}
          whileDrag={{ scale: 1.02, rotate: 2 }}
          className="cursor-grab active:cursor-grabbing w-full flex justify-center"
        >
          <CandidateCard
            candidate={current}
            onSwipeLeft={() => handleAction("PASS")}
            onSwipeRight={() => handleAction("LIKE")}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
