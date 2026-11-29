import { GlobalChatMessage, NoteBlock, StudySchedule, User } from "@/types";

export interface StoredUser extends User {
  password_hash?: string;
  embedding?: number[];
}

export const DEMO_USER_ID = "11111111-1111-4111-8111-111111111111";
export const NADIA_USER_ID = "22222222-2222-4222-8222-222222222222";
export const ARIF_USER_ID = "33333333-3333-4333-8333-333333333333";
export const SITI_USER_ID = "44444444-4444-4444-8444-444444444444";
export const RAKA_USER_ID = "55555555-5555-4555-8555-555555555555";
export const ALYA_USER_ID = "66666666-6666-4666-8666-666666666666";
export const SAMPLE_MATCH_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

export function getSeedUsers(nowIso: string): StoredUser[] {
  return [
    {
      id: DEMO_USER_ID,
      email: "demo.student@kampus.id",
      full_name: "Dimas Rahmanda",
      university: 'UPN "Veteran" Jawa Timur',
      faculty: "Ilmu Komputer",
      major: "Sains Data",
      semester: 3,
      avatar_url: "",
      bio: "Fokus belajar Struktur Data, Backend Golang, dan persiapan lomba Hackathon & PKM.",
      study_mode: "BOTH",
      learning_style: { time: "NIGHT_OWL", place: "CAFE", method: "POMODORO" },
      courses: ["Struktur Data", "Basis Data", "Kalkulus II"],
      interests: ["Golang", "AI Engineering", "Hackathon"],
      overall_rating: 4.95,
      rating_count: 8,
      created_at: nowIso,
    },
    {
      id: NADIA_USER_ID,
      email: "nadia@kampus.id",
      full_name: "Nadia Putri",
      university: 'UPN "Veteran" Jawa Timur',
      faculty: "Ilmu Komputer",
      major: "Sistem Informasi",
      semester: 3,
      avatar_url:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
      bio: "Lagi cari teman lintas fakultas yang fokus belajar Basis Data & persiapan Hackathon Google Solution Challenge!",
      study_mode: "BOTH",
      learning_style: { time: "NIGHT_OWL", place: "CAFE", method: "POMODORO" },
      courses: ["Basis Data", "Algoritma Pemrograman", "Statistika"],
      interests: ["UI/UX Design", "Machine Learning"],
      overall_rating: 4.95,
      rating_count: 14,
      created_at: nowIso,
    },
    {
      id: ARIF_USER_ID,
      email: "arif@kampus.id",
      full_name: "Arif Kurniawan",
      university: 'UPN "Veteran" Jawa Timur',
      faculty: "Teknik",
      major: "Teknik Industri",
      semester: 5,
      avatar_url:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
      bio: "Cari partner lintas prodi UPNVJT buat riset optimasi sistem & lomba PKM. Saling tagih to-do harian!",
      study_mode: "ONLINE",
      learning_style: { time: "EARLY_BIRD", place: "LIBRARY", method: "SPRINT" },
      courses: ["Riset Operasi", "Statistika Industri"],
      interests: ["Supply Chain", "Data Analytics"],
      overall_rating: 4.88,
      rating_count: 9,
      created_at: nowIso,
    },
    {
      id: SITI_USER_ID,
      email: "siti.rahma@kampus.id",
      full_name: "Siti Rahma",
      university: 'UPN "Veteran" Jawa Timur',
      faculty: "Ilmu Sosial dan Ilmu Politik",
      major: "Ilmu Komunikasi",
      semester: 3,
      avatar_url:
        "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200",
      bio: "Siap bantu tim Fasilkom/FEB di bidang pitching deck, copywriting, dan riset pengguna di Perpus Pusat UPNVJT.",
      study_mode: "BOTH",
      learning_style: { time: "FLEXIBLE", place: "CAFE", method: "DISCUSSION" },
      courses: ["Komunikasi Digital", "Riset Media"],
      interests: ["Pitching", "Product Storytelling"],
      overall_rating: 5.0,
      rating_count: 7,
      created_at: nowIso,
    },
    {
      id: RAKA_USER_ID,
      email: "raka.pratama@upnjatim.ac.id",
      full_name: "Raka Pratama",
      university: 'UPN "Veteran" Jawa Timur',
      faculty: "Ekonomi dan Bisnis",
      major: "Manajemen",
      semester: 4,
      avatar_url:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200",
      bio: "Cari partner anak IT/DKV buat bikin tim PKM-K & Business Case Competition!",
      study_mode: "OFFLINE",
      learning_style: { time: "FLEXIBLE", place: "CAMPUS", method: "DISCUSSION" },
      courses: ["Manajemen Keuangan", "Kewirausahaan Digital"],
      interests: ["Business Model", "Pitching", "PKM"],
      overall_rating: 4.9,
      rating_count: 11,
      created_at: nowIso,
    },
    {
      id: ALYA_USER_ID,
      email: "alya.zahra@upnjatim.ac.id",
      full_name: "Alya Zahra",
      university: 'UPN "Veteran" Jawa Timur',
      faculty: "Arsitektur dan Desain",
      major: "Desain Komunikasi Visual",
      semester: 3,
      avatar_url:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200",
      bio: "Fokus UI/UX Research & Prototyping Figma. Siap gabung tim Hackathon lintas fakultas!",
      study_mode: "BOTH",
      learning_style: { time: "NIGHT_OWL", place: "CAFE", method: "POMODORO" },
      courses: ["Desain Antarmuka", "Tipografi", "Riset Pengguna"],
      interests: ["Figma", "UI/UX Design", "GEMASTIK"],
      overall_rating: 4.92,
      rating_count: 10,
      created_at: nowIso,
    },
  ];
}

export const STARTER_NOTE_BLOCKS: NoteBlock[] = [
  { id: "1", type: "heading", content: "Target Belajar Pekan Ini" },
  {
    id: "2",
    type: "checklist",
    content: "Review Algoritma Dijkstra & Bellman-Ford",
    checked: true,
  },
  {
    id: "3",
    type: "checklist",
    content: "Implementasi Priority Queue di Golang",
    checked: false,
  },
  {
    id: "4",
    type: "checklist",
    content: "Latihan 5 Kasus Struktur Data & Graf",
    checked: false,
  },
  {
    id: "5",
    type: "paragraph",
    content:
      "Pertemuan Minggu 19.30 WIB via Google Meet — bahas 2 soal UTS Graf dan kompleksitas O(V log V).",
  },
];

export function getSeedSchedules(nowMs: number): StudySchedule[] {
  return [
    {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      match_id: SAMPLE_MATCH_ID,
      created_by: DEMO_USER_ID,
      title: "Sesi Diskusi Graf & BFS/DFS",
      scheduled_at: new Date(nowMs + 86400000).toISOString(),
      study_mode: "BOTH",
      location_details: "Perpustakaan Pusat Lt. 2 / Google Meet",
      status: "SCHEDULED",
    },
  ];
}

export function getSeedChatMessages(nowMs: number): GlobalChatMessage[] {
  return [
    {
      id: "cccccccc-cccc-4ccc-8ccc-ccccccccccc1",
      sender_id: NADIA_USER_ID,
      sender_name: "Nadia Putri",
      sender_avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
      sender_university: "Institut Teknologi Sepuluh Nopember",
      message:
        "Halo teman-teman! Ada yang lagi fokus belajar Basis Data & Normalisasi BCNF malam ini?",
      created_at: new Date(nowMs - 25 * 60000).toISOString(),
    },
    {
      id: "cccccccc-cccc-4ccc-8ccc-ccccccccccc2",
      sender_id: RAKA_USER_ID,
      sender_name: "Raka Pratama",
      sender_avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200",
      sender_university: 'UPN "Veteran" Jawa Timur',
      message:
        "Tim PKM-K butuh 1 rekan dari Fasilkom untuk MVP web/AI. Yang minat yuk swipe kanan!",
      created_at: new Date(nowMs - 12 * 60000).toISOString(),
    },
    {
      id: "cccccccc-cccc-4ccc-8ccc-ccccccccccc3",
      sender_id: ALYA_USER_ID,
      sender_name: "Alya Zahra",
      sender_avatar:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200",
      sender_university: 'UPN "Veteran" Jawa Timur',
      message:
        "Baru selesai sesi Pomodoro 50 menit di Gazebo Fasilkom, streak ke-5 aman!",
      created_at: new Date(nowMs - 4 * 60000).toISOString(),
    },
  ];
}
