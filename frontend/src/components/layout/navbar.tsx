"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MessageSquare,
  Flame,
  User as UserIcon,
  Compass,
  LogOut,
  BookOpen,
  Bell,
} from "lucide-react";
import { APIClient } from "@/lib/api-client";
import { Match, User } from "@/types";
import { BrandLogoIcon } from "@/components/layout/brand-logo";
import { CreateRoomModal } from "@/components/workspace/create-room-modal";
import { StreakBadge } from "@/components/layout/streak-badge";

export function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [topStreak, setTopStreak] = useState<number>(5);
  const [createRoomOpen, setCreateRoomOpen] = useState(false);
  const [primaryMatchId, setPrimaryMatchId] = useState<string>(
    "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
  );

  useEffect(() => {
    if (!APIClient.getToken()) return;
    APIClient.get<User>("/profile/me")
      .then((u) => setUser(u))
      .catch(() => setUser(null));

    APIClient.get<Match[]>("/matches")
      .then((matches) => {
        if (matches && matches.length > 0) {
          setPrimaryMatchId(matches[0].id);
          const maxStreak = Math.max(
            ...matches.map((m) => m.current_streak || 0)
          );
          setTopStreak(maxStreak);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await APIClient.logout();
    setUser(null);
    router.push("/login");
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b-[2.5px] border-[#111111] bg-[#FAF6EC]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brutalist Brand Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#111111] text-white shadow-[3px_3px_0px_#FF5D00] transition group-hover:-rotate-6">
            <BrandLogoIcon className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div>
            <span className="text-base sm:text-lg font-bold tracking-tight text-[#111111] flex items-center gap-2">
              FRIENDZONE
              <span className="font-hand -rotate-3 hidden sm:inline-block rounded-md border-[1.5px] border-[#111111] bg-[#FF5D00] px-2 py-0 text-base font-bold leading-none text-white shadow-[2px_2px_0px_#111111]">
                study!
              </span>
            </span>
          </div>
        </Link>

        {/* Brutalist Navigation */}
        <nav className="hidden md:flex items-center gap-2">
          <Link
            href="/discovery"
            className="flex items-center gap-2 rounded-lg border-2 border-transparent px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#111111] transition hover:border-[#111111] hover:bg-[#FF5D00] hover:text-white hover:shadow-brutal-xs"
          >
            <Compass className="h-4 w-4 stroke-[2.5]" />
            Study Match
          </Link>
          <Link
            href="/workspace"
            className="flex items-center gap-2 rounded-lg border-2 border-transparent px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#111111] transition hover:border-[#111111] hover:bg-[#FF5D00] hover:text-white hover:shadow-brutal-xs"
          >
            <BookOpen className="h-4 w-4 stroke-[2.5]" />
            Workspace
          </Link>
          <Link
            href="/chat"
            className="flex items-center gap-2 rounded-lg border-2 border-transparent px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#111111] transition hover:border-[#111111] hover:bg-[#FF5D00] hover:text-white hover:shadow-brutal-xs"
          >
            <MessageSquare className="h-4 w-4 stroke-[2.5]" />
            Obrolan
          </Link>
        </nav>

        {/* Streak Counter, Notifications & Profile */}
        <div className="flex items-center gap-2 shrink-0">
          <StreakBadge days={topStreak} variant="pill" />

          <Link
            href="/notifications"
            title="Pusat Notifikasi"
            className="btn-brutal relative flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#111111] hover:bg-[#FFF0E5]"
          >
            <Bell className="h-4 w-4 stroke-[2.5]" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border border-[#111111] bg-[#FF5D00] font-mono text-[9px] font-bold text-white">
              3
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setCreateRoomOpen(true)}
            className="btn-brutal hidden sm:inline-flex items-center gap-1 rounded-lg bg-[#FF5D00] px-3 py-1.5 font-mono text-xs font-bold text-white hover:bg-[#E55300] whitespace-nowrap"
          >
            + Buat Ruang
          </button>

          <Link
            href="/profile"
            className="btn-brutal flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-xs font-bold text-[#111111]"
            title="Profil Saya"
          >
            <UserIcon className="h-4 w-4 stroke-[2.5]" />
            {user && (
              <span className="hidden sm:inline max-w-[90px] truncate">
                {user.full_name.split(" ")[0]}
              </span>
            )}
          </Link>

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              title="Keluar"
              className="btn-brutal flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#111111] hover:bg-[#FF70A6]"
            >
              <LogOut className="h-4 w-4 stroke-[2.5]" />
            </button>
          )}
        </div>
      </div>
    </header>
    <CreateRoomModal
      open={createRoomOpen}
      onClose={() => setCreateRoomOpen(false)}
      defaultMatchId={primaryMatchId}
    />
    </>
  );
}
