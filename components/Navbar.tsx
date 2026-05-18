"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Leaf, Store, LayoutDashboard, LogOut, User, KeyRound, UserPlus, PackageOpen } from 'lucide-react';

export default function Navbar() {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) setUser(JSON.parse(userStr));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    router.push('/login');
  };

  return (
    // BACKGROUND BARU: Hijau Mint transparan dengan efek kaca (backdrop-blur)
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-emerald-50/80 border-b border-emerald-200/60 shadow-sm shadow-emerald-100/50 transition-all">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        
        <div className="flex gap-8 items-center">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-2 rounded-xl shadow-sm group-hover:scale-105 transition-transform">
              <Leaf className="w-6 h-6 text-white flex-shrink-0" strokeWidth={2.5} />
            </div>
            <span className="font-extrabold text-2xl bg-clip-text text-transparent bg-gradient-to-r from-green-700 to-emerald-600 tracking-tight">
              Me-Tea
            </span>
          </Link>
          
          {/* TEKS MENU: Diubah menjadi hijau tua agar senada dengan background */}
          <div className="hidden md:flex gap-4 font-bold text-emerald-800/70 text-sm">
            {user?.role !== 'vendor' && (
              <Link href="/" className="hover:text-emerald-700 hover:bg-emerald-100/60 px-4 py-2 rounded-full transition-all flex items-center gap-2">
                <Store className="w-4 h-4 flex-shrink-0" /> Kasir 
              </Link>
            )}

            {user?.role === 'vendor' && (
              <Link href="/vendor" className="hover:text-emerald-700 hover:bg-emerald-100/60 px-4 py-2 rounded-full transition-all flex items-center gap-2">
                <PackageOpen className="w-4 h-4 flex-shrink-0" /> Dashboard Vendor
              </Link>
            )}

            {user?.role === 'admin' && (
              <Link href="/admin" className="hover:text-emerald-700 hover:bg-emerald-100/60 px-4 py-2 rounded-full transition-all flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4 flex-shrink-0" /> Monitoring B2B 
                <span className="bg-white/90 text-red-500 border border-red-100 text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider shadow-sm ml-1">Admin</span>
              </Link>
            )}
          </div>
        </div>

        <div className="flex gap-4 items-center">
          {user ? (
            // KOTAK PROFIL: Putih transparan dengan garis pinggir hijau
            <div className="flex items-center gap-4 bg-white/60 px-4 py-2 rounded-full border border-emerald-100 shadow-sm backdrop-blur-sm">
              <span className="text-sm text-emerald-800/80 font-medium flex items-center gap-2">
                <User className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                <span className="text-emerald-900 font-bold">{user.username}</span>
              </span>
              <div className="w-px h-4 bg-emerald-200"></div>
              <button onClick={handleLogout} className="text-xs text-red-500 hover:text-red-700 font-bold flex items-center gap-1 transition-all">
                <LogOut className="w-3.5 h-3.5 flex-shrink-0" /> Keluar
              </button>
            </div>
          ) : (
            <div className="flex gap-3">
              <Link href="/login" className="flex items-center gap-1.5 text-emerald-800/80 font-bold hover:text-emerald-700 hover:bg-emerald-100/80 px-5 py-2 rounded-full transition-all text-sm">
                <KeyRound className="w-4 h-4 flex-shrink-0" /> Masuk
              </Link>
              <Link href="/register" className="flex items-center gap-1.5 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-md shadow-emerald-500/20 text-white px-5 py-2 rounded-full text-sm font-bold transition-all hover:shadow-lg transform hover:-translate-y-0.5">
                <UserPlus className="w-4 h-4 flex-shrink-0" /> Daftar
              </Link>
            </div>
          )}
        </div>

      </div>
    </nav>
  );
}