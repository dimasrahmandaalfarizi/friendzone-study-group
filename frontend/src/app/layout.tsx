import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: 'FRIENDZONE - Study Group | UPN "Veteran" Jawa Timur',
  description:
    'Platform pencocokan rekan belajar lintas fakultas & program studi di UPN "Veteran" Jawa Timur berbasis AI dan akuntabilitas gamifikasi.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="font-sans text-[#111111] antialiased selection:bg-[#FF5D00] selection:text-white">
        {children}
      </body>
    </html>
  );
}
