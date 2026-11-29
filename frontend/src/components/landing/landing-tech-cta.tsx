import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function LandingTechAndCta() {
  return (
    <section
      id="mulai"
      className="border-t-[2.5px] border-[#111111] bg-[#FAF6EC] px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-5xl">
        {/* Large Orange Brutalist CTA Banner */}
        <div className="tape-top relative rounded-2xl border-[3px] border-[#111111] bg-[#FF5D00] px-6 py-14 text-center shadow-brutal-xl sm:px-14 sm:py-16">
          <div className="relative mx-auto max-w-xl">
            <div className="inline-block rotate-1 rounded-md border-2 border-[#111111] bg-white px-3 py-0.5 font-hand text-lg font-bold text-[#111111] shadow-brutal-xs">
              Mulai Hari Ini!
            </div>

            <h2 className="mt-4 text-3xl font-bold tracking-[-0.025em] leading-[1.15] text-white sm:text-4xl">
              Jangan ngerjain tugas &amp;
              <br />
              materi susah sendirian.
            </h2>

            <p className="mt-4 font-note text-lg leading-relaxed text-[#FFF0E5]">
              Bergabunglah dengan mahasiswa lintas fakultas dan program studi di UPN
              &ldquo;Veteran&rdquo; Jawa Timur untuk menjaga konsistensi belajar,
              menuntaskan target kuliah, dan meraih prestasi bersama.
            </p>

            <div className="mt-7 flex flex-col items-center">
              <Link
                href="/register"
                className="btn-brutal inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-[#111111] hover:bg-[#FFF0E5]"
              >
                <span>Cari Partner Belajar Gratis</span>
                <ArrowRight className="h-4 w-4 stroke-[2.5] text-[#FF5D00]" />
              </Link>
              <span className="mt-3 font-hand text-base font-bold text-white">
                Khusus Mahasiswa UPN &ldquo;Veteran&rdquo; Jawa Timur • Gratis
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
