import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Pastikan import Navbar ini ada jika komponenmu berada di luar page
import Navbar from "@/components/Navbar"; 

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Me-Tea | Ekosistem Transaksi B2B",
  description: "Sistem Manajemen Kasir dan Kontrak Vendor B2B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      {/* 1. Latar Belakang Dipertajam: Menghilangkan 'via-white' menjadi warna hijau sangat lembut */}
      <body className={`${inter.className} min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-100 relative overflow-x-hidden text-gray-900`}>
        
        {/* 2. ORNAMEN BOLA CAHAYA GLOBAL (Warna lebih pekat, blur dikurangi agar lebih fokus) */}
        <div className="fixed top-0 left-0 w-[500px] h-[500px] bg-gradient-to-br from-green-300 to-emerald-400 rounded-full blur-[100px] opacity-60 -z-10 pointer-events-none translate-x-[-20%] translate-y-[-20%]"></div>
        <div className="fixed bottom-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-teal-300 to-emerald-500 rounded-full blur-[100px] opacity-50 -z-10 pointer-events-none translate-x-[20%] translate-y-[20%]"></div>

        <Navbar />

        <main className="relative z-0">
          {children}
        </main>

      </body>
    </html>
  );
}