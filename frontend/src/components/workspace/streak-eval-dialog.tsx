"use client";

import { useState } from "react";
import { Flame, Star, Check } from "lucide-react";
import { APIClient } from "@/lib/api-client";

interface StreakEvalDialogProps {
  matchId: string;
  partnerId: string;
  partnerName: string;
  onEvaluationSuccess: () => void;
}

export function StreakEvalDialog({
  matchId,
  partnerId,
  partnerName,
  onEvaluationSuccess,
}: StreakEvalDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [duration, setDuration] = useState(60);
  const [topics, setTopics] = useState("");
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([
    "Tepat Waktu",
    "Fokus Tinggi",
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const availableTags = [
    "⚡ Tepat Waktu",
    "🧠 Paham Materi",
    "💬 Komunikatif",
    "🎯 Disiplin",
    "🤝 Saling Membantu",
    "🔥 Fokus Tinggi",
  ];

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (!APIClient.getToken()) {
        await APIClient.loginDemoAccount();
      }
      await APIClient.post(`/workspace/${matchId}/evaluate`, {
        evaluated_user_id: partnerId,
        session_duration_minutes: Number(duration),
        topics_covered: topics,
        rating_score: rating,
        feedback_tags: selectedTags,
      });

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setIsOpen(false);
        onEvaluationSuccess();
      }, 1500);
    } catch (err) {
      console.error("Evaluation error", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="btn-brutal inline-flex items-center gap-2 rounded-xl bg-[#FF5D00] hover:bg-[#E55300] px-4 py-2.5 text-xs font-black text-white"
      >
        <Flame className="h-4 w-4 fill-white" />
        Evaluasi Sesi Belajar
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto brutal-scroll rounded-3xl border-[2.5px] border-[#111111] bg-[#FAF6EC] p-7 shadow-brutal-lg">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#111111] bg-[#FFF0E5] text-[#FF5D00]">
                <Flame className="h-6 w-6 fill-[#FF5D00] text-[#FF5D00]" />
              </div>
              <div>
                <h3 className="text-base font-black text-[#111111]">
                  Evaluasi Rekan Belajar
                </h3>
                <p className="text-xs font-medium text-[#555555]">
                  Lengkapi evaluasi hari ini agar api streak kalian tetap menyala!
                </p>
              </div>
            </div>

            {success ? (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#111111] bg-[#15803D] text-white shadow-brutal-xs mb-3">
                  <Check className="h-8 w-8 stroke-[3]" />
                </div>
                <h4 className="text-base font-black text-[#111111]">
                  Streak Berhasil Dipertahankan!
                </h4>
                <p className="mt-1 text-xs font-medium text-[#555555]">
                  Terima kasih sudah menjaga komitmen belajar dan memberantas
                  free-rider!
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="text-xs font-black text-[#111111]">
                    Durasi Belajar Bersama (Menit)
                  </label>
                  <input
                    type="number"
                    min="15"
                    max="600"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border-2 border-[#111111] bg-white px-3.5 py-2 text-xs font-bold text-[#111111] outline-none focus:bg-[#FFF0E5]"
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-[#111111]">
                    Apa yang Kalian Pelajari Hari Ini?
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={topics}
                    onChange={(e) => setTopics(e.target.value)}
                    placeholder="Contoh: Selesai bahas 4 soal latihan dan bikin rangkuman."
                    className="mt-1 w-full rounded-xl border-2 border-[#111111] bg-white px-3.5 py-2 text-xs font-medium text-[#111111] outline-none focus:bg-[#FFF0E5]"
                  />
                </div>

                {/* Rating 1 - 5 Stars */}
                <div>
                  <label className="text-xs font-black text-[#111111]">
                    Rating Keaktifan {partnerName}
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        className="transition hover:scale-125"
                      >
                        <Star
                          className={`h-7 w-7 ${
                            star <= rating
                              ? "fill-[#FF5D00] text-[#FF5D00]"
                              : "text-[#D4D4D4]"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="font-mono text-xs font-black text-[#FF5D00] ml-2">
                      {rating} / 5 Bintang
                    </span>
                  </div>
                </div>

                {/* Feedback Badges */}
                <div>
                  <label className="text-xs font-black text-[#111111]">
                    Beri Lencana Penghargaan
                  </label>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {availableTags.map((tag) => (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className={`rounded-xl border-2 border-[#111111] px-3 py-1 text-xs font-black transition ${
                          selectedTags.includes(tag)
                            ? "bg-[#FF5D00] text-white shadow-brutal-xs"
                            : "bg-white text-[#111111] hover:bg-[#FFF0E5]"
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="btn-brutal rounded-xl bg-white px-4 py-2 text-xs font-black text-[#111111]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-brutal rounded-xl bg-[#FF5D00] hover:bg-[#E55300] px-5 py-2.5 text-xs font-black text-white"
                  >
                    {isSubmitting ? "Mengirim..." : "Kirim & Klaim Streak"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
