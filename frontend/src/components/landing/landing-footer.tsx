"use client";

import Link from "next/link";
import { useLandingLive } from "./landing-live-provider";
import { BrandLogoIcon } from "@/components/layout/brand-logo";

export function LandingFooter() {
  const { overview, loading } = useLandingLive();

  const statusText = loading
    ? "Memeriksa koneksi backend..."
    : overview?.storage_mode === "vercel_postgres"
    ? "Backend Aktif • Vercel Postgres (pgvector)"
    : overview?.backend_status === "online"
    ? "Backend API Aktif • Mode Preview"
    : "Mode Preview Lokal";

  return (
    <footer className="border-t-[2.5px] border-[#111111] bg-white px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* 4-Column Top Grid */}
        <div className="grid grid-cols-1 gap-8 py-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#111111] text-white shadow-[2px_2px_0px_#FF5D00]">
                <BrandLogoIcon className="h-4 w-4" />
              </div>
              <span className="text-base font-bold tracking-tight text-[#111111]">
                FRIENDZONE
              </span>
            </Link>
            <p className="mt-3 max-w-xs font-note text-base leading-snug text-[#3F3F46]">
              Ekosistem belajar sebaya mahasiswa berbasis Google AI dan akuntabilitas
              gamifikasi. Mendukung SDG 4 &amp; SDG 10.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-md border-2 border-[#111111] bg-[#DCFCE7] px-2.5 py-1 font-mono text-[11px] font-bold text-[#111111]">
              <span
                className={`h-2 w-2 rounded-full border border-[#111111] ${
                  overview?.backend_status === "online"
                    ? "bg-[#4ADE80] animate-pulse"
                    : "bg-[#FFE600]"
                }`}
              />
              <span>{statusText}</span>
            </div>
          </div>

          {/* Fitur Utama */}
          <div className="lg:col-span-3">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
              Fitur Utama
            </h4>
            <ul className="mt-3 space-y-2 text-xs font-bold text-[#3F3F46]">
              <li>
                <Link href="/discovery" className="hover:text-[#111111] hover:underline">
                  AI Study Discovery
                </Link>
              </li>
              <li>
                <Link
                  href="/workspace/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
                  className="hover:text-[#111111] hover:underline"
                >
                  Workspace Kolaboratif
                </Link>
              </li>
              <li>
                <a href="#keunggulan" className="hover:text-[#111111] hover:underline">
                  Anti Free-Rider &amp; Streak
                </a>
              </li>
              <li>
                <Link href="/global-chat" className="hover:text-[#111111] hover:underline">
                  Global Chat Stream
                </Link>
              </li>
            </ul>
          </div>

          {/* Akses Cepat */}
          <div className="lg:col-span-2">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
              Akses Cepat
            </h4>
            <ul className="mt-3 space-y-2 text-xs font-bold text-[#3F3F46]">
              <li>
                <Link href="/register" className="hover:text-[#111111] hover:underline">
                  Daftar Akun
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#111111] hover:underline">
                  Masuk
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-[#111111] hover:underline">
                  Profil Akademik
                </Link>
              </li>
            </ul>
          </div>

          {/* Hackathon Info */}
          <div className="lg:col-span-3">
            <div className="rounded-xl border-2 border-[#111111] bg-[#FFF0E5] p-4 shadow-brutal-xs">
              <div className="font-hand text-lg font-bold text-[#111111]">
                STACK 2026 • GDGoC ITB
              </div>
              <p className="mt-1 text-xs font-medium text-[#27272A]">
                Case 1: Smarter Campus and Learning. Pilot Sandbox: UPN &quot;Veteran&quot; Jawa Timur.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="flex flex-col items-center justify-between gap-2 border-t-2 border-[#111111] py-5 text-xs font-bold text-[#3F3F46] sm:flex-row">
          <span>© 2026 FRIENDZONE — Friendzone Study Group.</span>
          <span className="font-mono text-[11px] text-[#111111]">
            UPN &quot;Veteran&quot; Jawa Timur Pilot
          </span>
        </div>
      </div>
    </footer>
  );
}
