"use client";

import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FileSignature, Loader2, TrendingUp, History, UserCircle, BadgeCheck, Trash2 } from 'lucide-react';

export default function AdminDashboard() {
  const [contracts, setContracts] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]); 
  const [isMounted, setIsMounted] = useState(false);

  const fetchContracts = async () => {
    try {
      const response = await fetch(`/api/contracts?t=${Date.now()}`, { cache: 'no-store' });
      const data = await response.json();
      if (response.ok && Array.isArray(data)) setContracts(data);
      else setContracts([]);
    } catch (error) { setContracts([]); }
  };

  const fetchTransactions = async () => {
    try {
      const response = await fetch(`/api/admin/transactions?t=${Date.now()}`, { cache: 'no-store' });
      const data = await response.json();
      if (response.ok && Array.isArray(data)) setTransactions(data);
      else setTransactions([]);
    } catch (error) { setTransactions([]); }
  };

  useEffect(() => {
    setIsMounted(true); 
    fetchContracts();
    fetchTransactions();
  }, []);

  const handleDeleteTransaction = async (id: number) => {
    const isConfirmed = window.confirm(`Hapus transaksi #${id}?`);
    if (!isConfirmed) return;
    try {
      const response = await fetch(`/api/admin/transactions/${id}`, { method: 'DELETE' });
      if (response.ok) {
        fetchTransactions();
        fetchContracts();
      } else alert("Gagal menghapus data.");
    } catch (error) { alert("Kesalahan sistem."); }
  };

  const chartData = contracts.map(c => ({
    name: c.vendor_name || `Vendor ${c.vendor_id}`,
    "Target Kontrak": Number(c.contract_value || 0),
    "Telah Dibayar": Number(c.total_paid || 0)
  }));

  if (!isMounted) return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0fdf4] via-white to-[#ecfdf5] flex flex-col items-center justify-center gap-4">
      <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-100 p-8 text-gray-800 pb-12 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-emerald-600" /> Dashboard Admin B2B
          </h1>
          <p className="text-gray-500 mt-2 text-sm font-medium ml-11">Monitoring performa vendor & I/O Transaksi.</p>
        </div>

        <div className="bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-sm border border-gray-100 mb-10">
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} barSize={45}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748B', fontWeight: 'bold', fontSize: 13}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `Rp ${v/1000000}Jt`} tick={{fill: '#64748B', fontSize: 13}} dx={-10} />
                <Tooltip cursor={{fill: 'rgba(241, 245, 249, 0.5)'}} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                <Legend wrapperStyle={{ paddingTop: '25px', fontSize: '14px', fontWeight: 'bold' }} iconType="circle" />
                <Bar dataKey="Target Kontrak" fill="#CBD5E1" radius={[8, 8, 0, 0]} name="Target Kontrak B2B" />
                <Bar dataKey="Telah Dibayar" fill="#10B981" radius={[8, 8, 0, 0]} name="Omset Terselesaikan" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          {contracts.map((c) => {
            const safeContractValue = Number(c.contract_value) || 1;
            const progress = Math.min((Number(c.total_paid) / safeContractValue) * 100, 100);

            return (
              <div key={c.contract_id} className="bg-white/90 backdrop-blur-sm border border-gray-100 p-8 rounded-3xl shadow-sm relative overflow-hidden">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2"><FileSignature className="w-5 h-5 text-gray-400" /> {c.contract_number}</h2>
                    <p className="text-sm font-medium text-gray-500 mt-1">Vendor: <span className="font-bold text-gray-700">{c.vendor_name || `Vendor ${c.vendor_id}`}</span></p>
                  </div>
                  <span className="bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-full text-xs font-black uppercase border border-emerald-100">{c.status}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-8 bg-gray-50 p-5 rounded-2xl border border-gray-100">
                  <div><p className="text-[11px] text-gray-500 font-bold uppercase mb-1">Nilai Kontrak</p><p className="text-lg font-extrabold text-gray-800">Rp {Number(c.contract_value || 0).toLocaleString('id-ID')}</p></div>
                  <div><p className="text-[11px] text-emerald-600 font-bold uppercase mb-1">Telah Dibayar</p><p className="text-lg font-extrabold text-emerald-600">Rp {Number(c.total_paid || 0).toLocaleString('id-ID')}</p></div>
                </div>
                <div className="mb-2 flex justify-between items-end">
                  <div><p className="text-xs text-red-500 font-bold uppercase mb-1">Sisa Tagihan</p><p className="text-2xl font-black text-red-600">Rp {Math.max(0, Number(c.contract_value || 0) - Number(c.total_paid || 0)).toLocaleString('id-ID')}</p></div>
                  <span className="text-2xl font-black text-gray-300">{progress.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3 mt-2 overflow-hidden border border-gray-200 shadow-inner">
                  <div className="h-full bg-emerald-500" style={{ width: `${progress}%` }}></div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2"><History className="w-6 h-6 text-emerald-600" /> Riwayat Transaksi (Log)</h2>
          <div className="max-h-[500px] overflow-y-auto custom-scrollbar rounded-xl border border-gray-100">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-gray-50 shadow-sm z-10">
                <tr className="text-gray-500 text-xs uppercase font-bold">
                  <th className="p-4 border-b">ID</th>
                  <th className="p-4 border-b">Kasir</th>
                  <th className="p-4 border-b">Detail Pesanan</th>
                  <th className="p-4 border-b">Nominal</th>
                  <th className="p-4 border-b text-center">Status</th>
                  <th className="p-4 border-b text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white text-sm divide-y divide-gray-100">
                {transactions.map((trx) => (
                  <tr key={trx.id} className="hover:bg-emerald-50/30 transition-colors">
                    <td className="p-4 font-black">#{trx.id}</td>
                    <td className="p-4 font-bold text-gray-600"><UserCircle className="w-4 h-4 inline mr-1 text-emerald-500"/> User {trx.user_id}</td>
                    <td className="p-4 font-medium text-gray-600">{trx.items_detail}</td>
                    <td className="p-4 font-black text-emerald-600">Rp {Number(trx.total_amount).toLocaleString('id-ID')}</td>
                    <td className="p-4 text-center"><span className="bg-green-100 text-green-700 px-2 py-1 rounded-md text-[10px] font-black uppercase"><BadgeCheck className="w-3 h-3 inline mr-1" /> LUNAS</span></td>
                    <td className="p-4 text-right"><button onClick={() => handleDeleteTransaction(trx.id)} className="p-2 bg-white text-red-500 rounded-lg hover:bg-red-500 hover:text-white border border-red-100"><Trash2 className="w-4 h-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}