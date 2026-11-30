"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { APIClient } from "@/lib/api-client";
import { BrandLogoIcon } from "@/components/layout/brand-logo";
import { User } from "@/types";

interface AuthSplitViewProps {
  initialMode?: "login" | "register";
}

export function AuthSplitView({ initialMode = "register" }: AuthSplitViewProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const oauthToken = params.get("oauth_token");
    const oauthError = params.get("oauth_error");
    if (oauthToken) {
      APIClient.setToken(oauthToken);
      router.replace("/discovery");
    } else if (oauthError) {
      setError(`Login Google gagal (${oauthError}). Silakan coba lagi.`);
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "register" && !agreed) {
      setError("Mohon setujui Pakta Akuntabilitas Bebas Free-Riding UPNVJT.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "register") {
        const resp = await APIClient.post<{ token: string; user: User }>(
          "/auth/register",
          {
            full_name: fullName,
            email,
            password,
            university: 'UPN "Veteran" Jawa Timur',
            major: "Belum Dikalibrasi",
          }
        );
        APIClient.setToken(resp.token);
        router.push("/calibrate");
      } else {
        const resp = await APIClient.post<{ token: string; user: User }>(
          "/auth/login",
          {
            email,
            password,
          }
        );
        APIClient.setToken(resp.token);
        if (!resp.user?.faculty || resp.user?.major === "Belum Dikalibrasi") {
          router.push("/calibrate");
        } else {
          router.push("/discovery");
        }
      }
    } catch (err: any) {
      setError(
        err?.message ||
          (mode === "register"
            ? "Gagal mendaftarkan akun"
            : "Email atau kata sandi tidak sesuai")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await APIClient.loginDemoAccount();
      router.push("/discovery");
    } catch (err: any) {
      setError(err?.message || "Gagal masuk akun demo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EC] text-[#111111]">
      {/* Top Brutalist Bar */}
      <header className="border-b-[2.5px] border-[#111111] bg-[#FAF6EC]/95 px-4 sm:px-8">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#111111] text-white shadow-[3px_3px_0px_#FF5D00] transition-transform group-hover:-rotate-6">
              <BrandLogoIcon className="h-5 w-5" />
            </div>
            <span className="flex items-center gap-2 text-lg font-bold tracking-tight">
              FRIENDZONE
              <span className="rounded-md border-[1.5px] border-[#111111] bg-[#FFF0E5] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                UPNVJT
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:inline-flex items-center gap-2 rounded-lg border-2 border-[#111111] bg-white px-3 py-1 font-mono text-[11px] font-bold shadow-brutal-xs">
              <span className="h-2 w-2 rounded-full border border-[#111111] bg-[#4ADE80]" />
              <span>UPN Campus Network</span>
            </div>
            <Link
              href="/discovery"
              className="btn-brutal rounded-lg bg-white px-3 py-1.5 font-mono text-xs font-bold text-[#111111] hover:bg-[#FFF0E5]"
            >
              Demo Match
            </Link>
          </div>
        </div>
      </header>

      {/* Split-Screen Main Content */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Panel: Auth Form */}
        <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10 lg:border-r-[2.5px] lg:border-[#111111] bg-white">
          <div className="w-full max-w-md">
            {/* Brand Pill & Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-1 shadow-brutal-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError(null);
                  }}
                  className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                    mode === "register"
                      ? "border-2 border-[#111111] bg-[#FF5D00] text-white shadow-[2px_2px_0px_#111111]"
                      : "text-[#3F3F46] hover:text-[#111111]"
                  }`}
                >
                  Daftar Gratis
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError(null);
                  }}
                  className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                    mode === "login"
                      ? "border-2 border-[#111111] bg-[#FF5D00] text-white shadow-[2px_2px_0px_#111111]"
                      : "text-[#3F3F46] hover:text-[#111111]"
                  }`}
                >
                  Masuk Akun
                </button>
              </div>

              <span className="rounded-md border-[1.5px] border-[#111111] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                Batch &apos;24 &amp; &apos;25 Aktif
              </span>
            </div>

            <div className="mt-4 inline-block -rotate-1 rounded-md border-2 border-[#111111] bg-[#FFF0E5] px-3 py-0.5 font-hand text-base font-bold text-[#111111]">
              Tanpa Wajib Email Kampus (.ac.id) — Pakai Gmail / Email Apapun
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight leading-[1.15] text-[#111111]">
              {mode === "register"
                ? "Temukan partner belajar idealmu di UPNVJT."
                : "Selamat datang kembali di UPNVJT."}
            </h1>
            <p className="mt-2 font-note text-lg leading-snug text-[#3F3F46]">
              Platform akuntabilitas belajar lintas fakultas &amp; prodi UPN
              &ldquo;Veteran&rdquo; Jawa Timur dengan pencocokan AI dan anti-mangkir.
            </p>

            {/* Sign in with Google & Quick Demo Button */}
            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  window.location.href = APIClient.hasExternalGoBackend()
                    ? APIClient.getGoogleLoginUrl()
                    : "/api/auth/google/login";
                }}
                disabled={loading}
                className="btn-brutal flex w-full items-center justify-center gap-2.5 rounded-xl bg-white py-2.5 px-4 text-xs font-black text-[#111111] hover:bg-[#FFF0E5] disabled:opacity-50"
              >
                <svg
                  className="h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.3 0 6.08-1.09 8.105-2.96l-3.88-3.05c-1.08.72-2.45 1.16-4.225 1.16-3.25 0-6-2.19-6.98-5.15H1.01v3.14C3.03 21.15 7.21 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.02 14c-.25-.72-.39-1.5-.39-2.3s.14-1.58.39-2.3V6.26H1.01C.37 7.54 0 8.98 0 10.5c0 1.52.37 2.96 1.01 4.24l4.01-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.85c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.03 2.85 1.01 7l4.01 3.14C6 7.04 8.75 4.85 12 4.85Z"
                  />
                </svg>
                <span>Sign in with Google</span>
              </button>
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={loading}
                className="btn-brutal flex w-full items-center justify-center gap-2 rounded-xl bg-[#FAF6EC] py-2.5 text-xs font-bold text-[#111111] hover:bg-[#FFF0E5] disabled:opacity-50"
              >
                <span>Masuk Cepat via Akun Demo UPNVJT</span>
              </button>
            </div>

            <div className="my-5 flex items-center gap-3">
              <div className="h-[2px] flex-1 bg-[#111111]/15" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#52525B]">
                Atau {mode === "register" ? "Daftar" : "Masuk"} Dengan Email
              </span>
              <div className="h-[2px] flex-1 bg-[#111111]/15" />
            </div>

            {error && (
              <div className="mb-4 rounded-xl border-2 border-[#111111] bg-[#FFE4E6] p-3 text-xs font-bold text-[#E11D48]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "register" && (
                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Dewa Maulana R."
                    className="mt-1 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2.5 text-xs font-bold text-[#111111] placeholder:text-[#71717A] outline-none focus:bg-[#FFF0E5]"
                  />
                </div>
              )}

              <div>
                <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                  Email Pribadi / Kampus
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@gmail.com"
                  className="mt-1 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2.5 text-xs font-bold text-[#111111] placeholder:text-[#71717A] outline-none focus:bg-[#FFF0E5]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                  Kata Sandi
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="mt-1 w-full rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-3.5 py-2.5 text-xs font-bold text-[#111111] placeholder:text-[#71717A] outline-none focus:bg-[#FFF0E5]"
                />
              </div>

              {mode === "register" && (
                <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#FF5D00] border-2 border-[#111111]"
                  />
                  <span className="text-[11px] font-medium leading-snug text-[#3F3F46]">
                    Dengan mendaftar, kamu menyetujui{" "}
                    <strong className="text-[#111111]">
                      Pakta Akuntabilitas Belajar Bebas Free-Riding UPNVJT
                    </strong>{" "}
                    dan aturan peer-review kampus.
                  </span>
                </label>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-brutal mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5D00] py-3 text-xs font-bold text-white hover:bg-[#E55300] disabled:opacity-50"
              >
                <span>
                  {loading
                    ? "Memproses..."
                    : mode === "register"
                    ? "Buat Akun & Lanjut Kalibrasi Profil"
                    : "Masuk & Lanjutkan"}
                </span>
                <ArrowRight className="h-4 w-4 stroke-[2.5]" />
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#111111]/15 pt-4 font-mono text-[10px] font-bold text-[#3F3F46]">
              <span>• Verifikasi Mahasiswa UPNVJT</span>
              <span>• Kalibrasi Fakultas &amp; Prodi</span>
            </div>
          </div>
        </div>

        {/* Right Panel: Brutalist Live Match Preview */}
        <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10 bg-[#FAF6EC]">
          <div className="w-full max-w-md rounded-2xl border-[3px] border-[#111111] bg-white p-6 shadow-brutal-xl">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                <span className="h-2 w-2 rounded-full border border-[#111111] bg-[#FF5D00]" />
                LIVE MATCH PREVIEW
              </span>
              <span className="rounded-md border-2 border-[#111111] bg-[#FF5D00] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white shadow-brutal-xs">
                96% Cocok AI
              </span>
            </div>

            {/* Two Matched Students Across Faculties */}
            <div className="mt-6 flex items-center justify-between gap-2">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FFF0E5] font-mono text-base font-bold text-[#FF5D00] shadow-brutal-xs">
                  KM
                </div>
                <div className="mt-2 text-xs font-bold text-[#111111]">Kevin M.</div>
                <div className="font-mono text-[10px] font-bold text-[#3F3F46]">
                  Teknik Industri (FT)
                </div>
              </div>

              <div className="flex-1 flex flex-col items-center px-2">
                <span className="rounded-md border-[1.5px] border-[#111111] bg-[#FFF0E5] px-2 py-0.5 font-mono text-[10px] font-bold text-[#FF5D00]">
                  SINKRON
                </span>
                <svg
                  viewBox="0 0 120 20"
                  className="w-full h-5 text-[#FF5D00] my-1"
                  fill="none"
                >
                  <path
                    d="M4 14 Q 60 2 116 14"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="font-hand text-sm font-bold text-[#3F3F46]">
                  Lintas Fakultas
                </span>
              </div>

              <div className="flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FF5D00] font-mono text-base font-bold text-white shadow-brutal-xs">
                  SA
                </div>
                <div className="mt-2 text-xs font-bold text-[#111111]">
                  Sarah Amelia
                </div>
                <div className="font-mono text-[10px] font-bold text-[#3F3F46]">
                  Informatika (FIK)
                </div>
              </div>
            </div>

            {/* Rationale Box */}
            <div className="mt-6 rounded-xl border-2 border-[#111111] bg-[#FFF0E5] p-4 shadow-brutal-xs">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#FF5D00]">
                Rasional Pencocokan Semantik
              </div>
              <p className="mt-1.5 font-note text-base leading-snug text-[#111111]">
                Keduanya fokus sprint persiapan{" "}
                <strong>Lomba PKM &amp; STACK 2026</strong>, kolaborasi sistem &amp;
                manajemen produk. Jadwal sinkron malam 19.30 WIB.
              </p>
            </div>

            {/* 3 Stat Tiles */}
            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-2.5">
                <div className="font-mono text-sm font-bold text-[#FF5D00]">
                  &lt; 10 Mnt
                </div>
                <div className="mt-0.5 text-[10px] font-bold text-[#3F3F46]">
                  Waktu Cocok
                </div>
              </div>
              <div className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-2.5">
                <div className="font-mono text-sm font-bold text-[#16A34A]">
                  0%
                </div>
                <div className="mt-0.5 text-[10px] font-bold text-[#3F3F46]">
                  Free-Riding
                </div>
              </div>
              <div className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] p-2.5">
                <div className="font-mono text-sm font-bold text-[#111111]">
                  14 Hari
                </div>
                <div className="mt-0.5 text-[10px] font-bold text-[#3F3F46]">
                  Streak Aktif
                </div>
              </div>
            </div>

            <div className="mt-4 border-t-2 border-[#111111]/15 pt-3 text-center font-mono text-[10px] font-bold text-[#3F3F46]">
              Terhubung ke 7 Fakultas UPNVJT: FIK • FT • FEB • FISIP • FAD • FP • FH
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
