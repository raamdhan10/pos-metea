"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PackageOpen, PlusCircle, Edit3, Save, PackagePlus, Loader2, Trash2 } from 'lucide-react';

export default function VendorDashboard() {
  const [products, setProducts] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();

  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editStock, setEditStock] = useState("");

  const fetchVendorProducts = async (vendorId: number) => {
    try {
      console.log("Mencoba mengambil produk untuk Vendor ID:", vendorId);
      
      const response = await fetch(`/api/products?t=${Date.now()}`, { 
        cache: 'no-store' 
      });
      
      const allProducts = await response.json();
      console.log("Semua produk dari database:", allProducts);

      if (Array.isArray(allProducts)) {
        // PERBAIKAN: Pastikan kita menangani vendor_id yang mungkin tersimpan sebagai string kosong atau null
        const myProducts = allProducts.filter((p: any) => {
           // Konversi dengan aman
           const pVendorId = p.vendor_id ? Number(p.vendor_id) : 0;
           const currentVendorId = Number(vendorId);
           
           return pVendorId === currentVendorId;
        });
        
        console.log("Produk yang cocok dengan filter:", myProducts);
        setProducts(myProducts);
      }
    } catch (error) {
      console.error("Gagal memuat produk vendor:", error);
    }
  };

  useEffect(() => {
    setIsMounted(true);
    const userStr = localStorage.getItem('user');
    
    if (userStr) {
      try {
        const parsedUser = JSON.parse(userStr);
        console.log("Data User Login:", parsedUser);

        if (parsedUser.role !== 'vendor') {
          console.warn("Bukan vendor, redirecting...");
          router.push('/'); 
        } else {
          setUser(parsedUser);
          fetchVendorProducts(parsedUser.id);
        }
      } catch (e) {
        console.error("Gagal memparsing user data", e);
        router.push('/login');
      }
    } else {
      router.push('/login');
    }
  }, [router]); // HAPUS useEffect yang double di kodemu sebelumnya

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return alert("Sesi tidak valid");

    try {
      const response = await fetch('/api/vendor/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendor_id: user.id, // Pastikan field ini sesuai dengan backend-mu (vendor_id atau userId)
          name: newName,
          price: newPrice,
          stock: newStock
        })
      });
      
      if (response.ok) {
        alert("Produk berhasil ditambahkan!");
        setNewName(""); setNewPrice(""); setNewStock("");
        fetchVendorProducts(user.id);
      } else {
        const errorData = await response.json();
        alert(`Gagal menambah produk: ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) { 
        console.error(error);
        alert("Terjadi kesalahan jaringan saat menambah produk."); 
    }
  };

  const handleUpdateProduct = async (id: number) => {
    try {
      const response = await fetch('/api/vendor/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, price: editPrice, stock: editStock })
      });
      if (response.ok) {
        setEditingId(null);
        if(user) fetchVendorProducts(user.id);
      } else {
         alert("Gagal update produk.");
      }
    } catch (error) { alert("Terjadi kesalahan sistem saat update."); }
  };

  const handleDeleteProduct = async (id: number, name: string) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus produk "${name}" secara permanen?`)) {
      return; 
    }

    try {
      const response = await fetch(`/api/vendor/products?id=${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        alert("Produk berhasil dihapus!");
        if(user) fetchVendorProducts(user.id);
      } else {
        alert("Gagal menghapus produk.");
      }
    } catch (error) { 
      alert("Terjadi kesalahan jaringan saat menghapus produk."); 
    }
  };

  if (!isMounted || !user) return (
    <div className="min-h-screen bg-[#f0fdf4] flex items-center justify-center">
      <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0fdf4] via-white to-[#ecfdf5] p-8 text-gray-800 pb-12 font-sans">
      <div className="max-w-6xl mx-auto">
        
        <div className="mb-10 flex items-center gap-4">
          <div className="bg-emerald-600 p-3 rounded-2xl shadow-lg shadow-emerald-500/30">
            <PackageOpen className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Dashboard Vendor</h1>
            <p className="text-gray-500 mt-1 font-medium">Kelola stok dan produk Anda yang dijual di ekosistem Me-Tea.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-md p-6 rounded-3xl shadow-sm border border-gray-100 sticky top-28">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <PackagePlus className="w-5 h-5 text-emerald-600" /> Tambah Produk Baru
              </h2>
              <form onSubmit={handleAddProduct} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Nama Minuman</label>
                  <input type="text" required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Contoh: Teh Oolong Spesial" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-medium" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Harga (Rp)</label>
                  <input type="number" required value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="Contoh: 15000" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-medium" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Stok Awal (Cup)</label>
                  <input type="number" required value={newStock} onChange={(e) => setNewStock(e.target.value)} placeholder="Contoh: 100" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-medium" />
                </div>
                <button type="submit" className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-3.5 rounded-xl font-bold shadow-lg transform hover:-translate-y-0.5 transition-all mt-6">
                  <PlusCircle className="w-5 h-5" /> Simpan Produk
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {products.length === 0 && (
                <div className="col-span-2 text-center py-12 bg-white/50 rounded-3xl border border-dashed border-gray-300">
                  <p className="text-gray-500 font-medium">Anda belum memiliki produk. Silakan tambah produk baru.</p>
                </div>
              )}
              
              {products.map((p) => (
                <div key={p.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative group">
                  {editingId === p.id ? (
                    <div className="space-y-3">
                      <p className="font-bold text-gray-800 border-b pb-2">{p.name}</p>
                      <div className="flex gap-2 items-center">
                         <span className="text-xs font-bold text-gray-500 w-12">Harga</span>
                         <input type="number" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} className="w-full p-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-1 focus:ring-emerald-500" />
                      </div>
                      <div className="flex gap-2 items-center">
                         <span className="text-xs font-bold text-gray-500 w-12">Stok</span>
                         <input type="number" value={editStock} onChange={(e) => setEditStock(e.target.value)} className="w-full p-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-1 focus:ring-emerald-500" />
                      </div>
                      <div className="flex gap-2 mt-4 pt-2">
                        <button onClick={() => setEditingId(null)} className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm font-bold hover:bg-gray-200 transition-colors">Batal</button>
                        <button onClick={() => handleUpdateProduct(p.id)} className="flex-1 py-2 flex items-center justify-center gap-1 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:bg-emerald-700 shadow-sm transition-colors">
                          <Save className="w-4 h-4" /> Simpan
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="text-lg font-extrabold text-gray-800 leading-tight pr-4">{p.name}</h3>
                        
                        <div className="flex gap-2">
                          <button onClick={() => { setEditingId(p.id); setEditPrice(p.price); setEditStock(p.stock); }} className="p-2 bg-gray-50 text-emerald-600 hover:bg-emerald-100 hover:scale-105 rounded-full transition-all" title="Edit Produk">
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeleteProduct(p.id, p.name)} className="p-2 bg-gray-50 text-red-500 hover:bg-red-100 hover:scale-105 rounded-full transition-all" title="Hapus Produk">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-end border-t border-gray-50 pt-4 mt-2">
                        <div>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Harga Jual</p>
                          <p className="font-black text-gray-800">Rp {Number(p.price).toLocaleString('id-ID')}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Sisa Stok</p>
                          <p className={`font-black text-lg ${p.stock < 10 ? 'text-red-500' : 'text-emerald-600'}`}>
                            {p.stock} <span className="text-sm font-medium">cup</span>
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}