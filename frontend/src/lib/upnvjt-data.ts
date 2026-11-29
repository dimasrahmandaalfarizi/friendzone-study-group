export interface FacultyInfo {
  name: string;
  short: string;
  majors: string[];
}

export const UPNVJT_FACULTIES: FacultyInfo[] = [
  {
    name: "Fakultas Ilmu Komputer",
    short: "FIK",
    majors: ["Informatika", "Sistem Informasi", "Sains Data", "Bisnis Digital"],
  },
  {
    name: "Fakultas Teknik",
    short: "FT",
    majors: [
      "Teknik Industri",
      "Teknik Kimia",
      "Teknik Sipil",
      "Teknik Lingkungan",
      "Teknologi Pangan",
      "Teknik Mesin",
    ],
  },
  {
    name: "Fakultas Ekonomi dan Bisnis",
    short: "FEB",
    majors: ["Manajemen", "Akuntansi", "Ekonomi Pembangunan", "Kewirausahaan"],
  },
  {
    name: "Fakultas Ilmu Sosial dan Ilmu Politik",
    short: "FISIP",
    majors: [
      "Ilmu Komunikasi",
      "Administrasi Negara",
      "Administrasi Bisnis",
      "Hubungan Internasional",
      "Pariwisata",
    ],
  },
  {
    name: "Fakultas Arsitektur dan Desain",
    short: "FAD",
    majors: ["Arsitektur", "Desain Komunikasi Visual", "Desain Interior"],
  },
  {
    name: "Fakultas Pertanian",
    short: "FP",
    majors: ["Agroteknologi", "Agribisnis"],
  },
  {
    name: "Fakultas Hukum",
    short: "FH",
    majors: ["Ilmu Hukum"],
  },
];

export const FOCUS_TOPICS = [
  "Teori Probabilitas",
  "Pemrograman Web",
  "Lomba STACK 2026",
  "Kalkulus II",
  "Arsitektur Sistem",
  "Basis Data Vektor",
  "Riset Operasi",
  "Desain UI/UX",
  "Manajemen Bisnis",
  "PKM / PIMNAS",
];
