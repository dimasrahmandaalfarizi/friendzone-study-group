import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroWorkspacePreview } from "./hero-workspace-preview";

export function LandingHero() {
  return (
    <section className="relative overflow-hidden px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-24">
      <div className="relative mx-auto max-w-5xl text-center">
        {/* Main Brutalist Display Heading + Hand-Written Marker Highlight */}
        <h1 className="mt-2 text-4xl font-bold tracking-[-0.03em] leading-[1.15] text-[#111111] sm:text-5xl lg:text-[56px]">
          Temukan partner belajar idealmu,
          <br className="hidden sm:block" />{" "}
          <span className="inline-block -rotate-1 rounded-lg border-2 border-[#111111] bg-[#FF5D00] px-3 py-0.5 text-white shadow-brutal-xs">
            lintas
          </span>{" "}
          <span className="relative inline-block">
            fakultas &amp; prodi.
            <svg
              aria-hidden="true"
              viewBox="0 0 300 18"
              fill="none"
              className="absolute -bottom-2.5 left-0 w-full h-4 text-[#FF5D00]"
              preserveAspectRatio="none"
            >
              <path
                d="M3 12C65 4 140 14 215 6C255 2 280 8 297 11"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>

        {/* Hand-Written Notebook Subtitle */}
        <p className="mx-auto mt-6 max-w-xl font-note text-lg leading-relaxed text-[#27272A] sm:text-xl">
          Khusus mahasiswa{" "}
          <span className="font-bold text-[#111111]">
            UPN &ldquo;Veteran&rdquo; Jawa Timur
          </span>
          . Atur gaya belajarmu, cari rekan lintas jurusan lewat AI Semantic
          Matching, dan kerjakan target bareng tanpa drama{" "}
          <span className="marker-orange font-bold text-[#111111]">
            free-rider.
          </span>
        </p>

        {/* Brutalist Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/register"
            className="btn-brutal inline-flex items-center gap-2 rounded-lg bg-[#FF5D00] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#E55300]"
          >
            <span>Mulai Cari Partner</span>
            <ArrowRight className="h-4 w-4 stroke-[2.5]" />
          </Link>

          <Link
            href="/discovery"
            className="btn-brutal inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3.5 text-sm font-bold text-[#111111] hover:bg-[#FFF0E5]"
          >
            <span>Jelajahi Partner</span>
          </Link>
        </div>

        {/* Interactive Brutalist Product Window Mockup */}
        <div className="mt-12 sm:mt-14">
          <HeroWorkspacePreview />
        </div>
      </div>
    </section>
  );
}
