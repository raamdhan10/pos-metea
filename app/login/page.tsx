"use client";

import { useState } from "react";
import { Leaf } from 'lucide-react';
import Link from "next/link";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('token', data.token);
        
        // PINTU PENGARAHAN BERDASARKAN ROLE
        if (data.user.role === 'admin') {
          window.location.href = '/admin';
        } else if (data.user.role === 'vendor') {
          window.location.href = '/vendor';
        } else {
          window.location.href = '/';
        }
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

      {/* KOTAK LOGIN BERGAYA GLASSMORPHISM */}
      <div className="bg-white/70 backdrop-blur-2xl p-10 rounded-[2.5rem] shadow-2xl shadow-emerald-500/10 w-full max-w-md border border-white/60 relative z-10">
        
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-3.5 rounded-2xl shadow-lg shadow-emerald-500/30 mb-4 group-hover:scale-105 transition-transform">
            <Leaf className="w-8 h-8 text-white flex-shrink-0" strokeWidth={2.5} />
          </div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500 tracking-tight">
            Login Me-Tea
          </h2>
          <p className="text-gray-500 text-sm mt-2 font-medium">Masuk untuk melanjutkan transaksi</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5 ml-1">Username</label>
            <input 
              type="text" 
              required
              placeholder="Masukkan username..."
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
          <button type="submit" className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-4 rounded-xl font-bold shadow-xl shadow-emerald-500/20 transform hover:-translate-y-0.5 transition-all mt-6">
            Masuk Sekarang
          </button>
        </form>
        
        <p className="text-center text-sm text-gray-500 mt-8 font-medium">
          Belum punya akun? <Link href="/register" className="text-emerald-600 hover:text-emerald-700 font-bold transition-colors">Daftar di sini</Link>
        </p>
      </div>
    </div>
  );
}