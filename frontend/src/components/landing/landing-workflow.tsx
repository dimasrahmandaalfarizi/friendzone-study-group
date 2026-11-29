import Link from "next/link";
import { ArrowRight } from "lucide-react";

const WORKFLOW_STEPS = [
  {
    number: "01",
    title: "Atur Profil & Preferensi",
    description:
      "Lengkapi mata kuliah, minat lomba, waktu luang, dan gaya belajar (Night Owl atau Early Bird).",
    ctaLabel: "Daftar akun gratis",
    href: "/register",
    bgClass: "bg-[#FFF0E5]",
  },
  {
    number: "02",
    title: "AI Rekomendasi Partner",
    description:
      "Algoritma pgvector menghitung skor kecocokan mahasiswa UPNVJT. Undang partner yang paling cocok ke ruang belajar.",
    ctaLabel: "Jelajahi partner",
    href: "/discovery",
    bgClass: "bg-[#FAF6EC]",
  },
  {
    number: "03",
    title: "Kolaborasi di Workspace",
    description:
      "Susun to-do list ala Notion, atur kalender daring/luring, dan pantau progres target bersama.",
    ctaLabel: "Lihat ruang kerja",
    href: "/workspace/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    bgClass: "bg-[#FFF0E5]",
  },
  {
    number: "04",
    title: "Evaluasi & Jaga Streak",
    description:
      "Catat durasi sesi dan beri peer-rating 1–5 bintang agar api Chat Streak kalian terus menyala.",
    ctaLabel: "Gabung Global Chat",
    href: "/global-chat",
    bgClass: "bg-[#FAF6EC]",
  },
];

export function LandingWorkflow() {
  return (
    <section
      id="cara-kerja"
      className="border-t-[2.5px] border-[#111111] bg-white px-4 py-20 sm:px-6 sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        {/* Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-block -rotate-1 rounded-md border-2 border-[#111111] bg-[#FF5D00] px-3 py-0.5 font-hand text-lg font-bold text-white shadow-brutal-xs">
            Cara Kerja
          </div>
          <h2 className="mt-4 text-3xl font-bold tracking-[-0.025em] leading-[1.15] text-[#111111] sm:text-4xl">
            Empat langkah mulai belajar bareng.
          </h2>
          <p className="mt-3 font-note text-lg leading-relaxed text-[#3F3F46]">
            Dari profil akademik hingga sesi belajar terarah, temukan rekan
            kolaborasi terbaikmu dalam hitungan menit.
          </p>
        </div>

        {/* 4-Step Brutalist Cards */}
        <div className="relative mt-12">
          <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.number}
                className={`flex flex-col justify-between rounded-xl border-[2.5px] border-[#111111] ${step.bgClass} p-5 shadow-brutal transition-transform hover:-translate-y-1`}
              >
                <div>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#FF5D00] font-mono text-xs font-bold text-white shadow-brutal-xs">
                    {step.number}
                  </span>

                  <h3 className="mt-5 text-base font-bold tracking-tight text-[#111111]">
                    {step.title}
                  </h3>
                  <p className="mt-2 font-note text-base leading-snug text-[#27272A]">
                    {step.description}
                  </p>
                </div>

                <Link
                  href={step.href}
                  className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#111111] underline decoration-2 decoration-[#FF5D00] underline-offset-4 hover:text-[#FF5D00] w-fit px-1 py-0.5"
                >
                  <span>{step.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
