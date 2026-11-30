"use client";

import { useState } from "react";
import Link from "next/link";
import { Compass, Menu, X, ArrowRight } from "lucide-react";
import { useLandingLive } from "./landing-live-provider";
import { BrandLogoIcon } from "@/components/layout/brand-logo";

const NAV_LINKS = [
  { label: "Fitur", href: "#fitur" },
  { label: "Cara Kerja", href: "#cara-kerja" },
  { label: "Anti Free-Rider", href: "#keunggulan" },
];

export function LandingHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser } = useLandingLive();

  return (
    <header className="sticky top-0 z-50 border-b-[2.5px] border-[#111111] bg-[#FAF6EC]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brutalist Brand Mark + Hand-Written Tag */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#111111] text-white shadow-[3px_3px_0px_#FF5D00] transition-transform group-hover:-rotate-6">
            <BrandLogoIcon className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <span className="flex items-center gap-2 text-base sm:text-lg font-bold tracking-tight text-[#111111]">
            FRIENDZONE
            <span className="hidden sm:inline-block font-hand -rotate-3 rounded-md border-[1.5px] border-[#111111] bg-[#FF5D00] px-2 py-0 text-base font-bold leading-none text-white shadow-[2px_2px_0px_#111111]">
              study!
            </span>
          </span>
        </Link>

        {/* Center Navigation */}
        <nav className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs font-bold uppercase tracking-wider text-[#111111] transition-all hover:bg-[#FFF0E5] hover:text-[#FF5D00] hover:px-1.5 hover:py-0.5"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {currentUser ? (
            <>
              <Link
                href="/profile"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border-2 border-[#111111] bg-white px-3 py-1.5 text-xs font-bold text-[#111111] shadow-brutal-xs whitespace-nowrap"
              >
                <span className="h-2 w-2 rounded-full border border-[#111111] bg-[#4ADE80]" />
                <span>{currentUser.full_name.split(" ")[0]}</span>
              </Link>
              <Link
                href="/discovery"
                className="btn-brutal inline-flex items-center gap-1.5 rounded-lg bg-[#FF5D00] px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-bold text-white hover:bg-[#E55300] whitespace-nowrap"
              >
                <span className="sm:hidden">Match</span>
                <span className="hidden sm:inline">Buka Study Match</span>
                <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden sm:inline-block text-xs font-bold uppercase tracking-wider text-[#111111] underline decoration-2 underline-offset-4 hover:text-[#FF5D00] px-1.5 py-1 whitespace-nowrap"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="btn-brutal rounded-lg bg-[#FF5D00] px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-bold text-white hover:bg-[#E55300] whitespace-nowrap"
              >
                <span className="sm:hidden">Daftar</span>
                <span className="hidden sm:inline">Mulai Gratis!</span>
              </Link>
              <Link
                href="/discovery"
                title="Jelajahi Partner Belajar"
                aria-label="Jelajahi Partner Belajar"
                className="btn-brutal hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#FF5D00] hover:bg-[#FFF0E5]"
              >
                <Compass className="h-4 w-4 stroke-[2.5]" />
              </Link>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            className="btn-brutal inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#111111] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="border-t-2 border-[#111111] bg-[#FAF6EC] px-4 py-4 md:hidden">
          <div className="flex flex-col space-y-2.5">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border-2 border-transparent px-2 py-1.5 text-sm font-bold text-[#111111] hover:border-[#111111] hover:bg-[#FFF0E5]"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 flex items-center gap-2 border-t-2 border-[#111111] pt-3">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="btn-brutal flex-1 rounded-lg bg-white py-2 text-center text-xs font-bold text-[#111111]"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="btn-brutal flex-1 rounded-lg bg-[#FF5D00] py-2 text-center text-xs font-bold text-white"
              >
                Daftar Gratis
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
