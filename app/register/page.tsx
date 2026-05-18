"use client";

import { useState } from "react";
import { Leaf } from 'lucide-react';
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role })
      });

      const data = await response.json();

      if (response.ok) {
        alert("Registrasi berhasil! Silakan login.");
        router.push('/login');
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert("Terjadi kesalahan jaringan.");
    }
  };

  return (
    // Latar belakang gradasi elegan dengan posisi relatif untuk ornamen
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#f0fdf4] via-white to-[#ecfdf5] relative overflow-hidden p-6">
      
      {/* ORNAMEN BOLA CAHAYA (GLOWING ORBS) */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-gradient-to-br from-green-200 to-emerald-200 rounded-full blur-[120px] opacity-50"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-gradient-to-br from-teal-200 to-emerald-300 rounded-full blur-[120px] opacity-40"></div>

      {/* KOTAK REGISTER BERGAYA GLASSMORPHISM */}
      <div className="bg-white/70 backdrop-blur-2xl p-10 rounded-[2.5rem] shadow-2xl shadow-emerald-500/10 w-full max-w-md border border-white/60 relative z-10">
        
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-3.5 rounded-2xl shadow-lg shadow-emerald-500/30 mb-4 group-hover:scale-105 transition-transform">
            <Leaf className="w-8 h-8 text-white flex-shrink-0" strokeWidth={2.5} />
          </div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500 tracking-tight">
            Daftar Me-Tea
          </h2>
          <p className="text-gray-500 text-sm mt-2 font-medium">Buat akun untuk masuk ke dalam sistem</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5 ml-1">Username</label>
            <input 
              type="text" 
              required
              placeholder="Pilih username..."
              className="w-full p-3.5 bg-white/80 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all shadow-sm"
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5 ml-1">Password</label>
            <input 
              type="password" 
              required
              placeholder="••••••••"
              className="w-full p-3.5 bg-white/80 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all shadow-sm"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5 ml-1">Daftar Sebagai</label>
            <div className="relative">
              <select 
                className="w-full p-3.5 bg-white/80 border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all cursor-pointer shadow-sm appearance-none font-medium"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="customer">Kasir / Customer</option>
                <option value="vendor">Vendor B2B</option>
                <option value="admin">Administrator (Akses Penuh)</option>
              </select>
              {/* Panah kustom untuk dropdown */}
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          </div>
          <button type="submit" className="w-full bg-gray-900 hover:bg-gray-800 text-white py-4 rounded-xl font-bold shadow-xl transform hover:-translate-y-0.5 transition-all mt-6">
            Buat Akun
          </button>
        </form>
        
        <p className="text-center text-sm text-gray-500 mt-8 font-medium">
          Sudah punya akun? <Link href="/login" className="text-emerald-600 hover:text-emerald-700 font-bold transition-colors">Masuk di sini</Link>
        </p>
      </div>
    </div>
  );
}