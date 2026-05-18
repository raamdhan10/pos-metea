"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Coffee, CupSoda, Receipt, Printer, BadgeCheck, X, ShoppingBag, Wallet } from 'lucide-react';
import PaymentModal from "@/components/PaymentModal";

interface Product {
  id: number;
  vendor_id: number;
  name: string;
  price: string;
  stock: number;
}

interface CartItem extends Product {
  cartQty: number; 
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [user, setUser] = useState<any>(null);
  
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [lastOrder, setLastOrder] = useState<CartItem[]>([]);
  const [lastTotal, setLastTotal] = useState<number>(0);
  
  const router = useRouter();
  
  const cartTotal = cart.reduce((sum, item) => sum + (Number(item.price) * item.cartQty), 0);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      setProducts(await response.json());
    } catch (error) {
      console.error("Gagal memuat produk");
    }
  };

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const parsedUser = JSON.parse(userStr);
      setUser(parsedUser);
      if (parsedUser.role === 'vendor') {
        router.push('/vendor');
      }
    }
    fetchProducts();
  }, [router]);

  const addToCart = (product: Product) => {
    if (isSuccess) setIsSuccess(false);

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        if (existingItem.cartQty >= product.stock) {
          alert("Sisa stok tidak mencukupi!");
          return prevCart;
        }
        return prevCart.map(item => item.id === product.id ? { ...item, cartQty: item.cartQty + 1 } : item);
      }
      return [...prevCart, { ...product, cartQty: 1 }];
    });
  };

  const decreaseFromCart = (productId: number) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === productId);
      if (!existingItem) return prevCart;
      if (existingItem.cartQty === 1) return prevCart.filter(item => item.id !== productId);
      return prevCart.map(item => item.id === productId ? { ...item, cartQty: item.cartQty - 1 } : item);
    });
  };

  const handleProcessPayment = async (paymentMethodUsed: string) => {
    try {
      const flattenedItems = cart.flatMap(item => 
        Array(item.cartQty).fill({
          ...item,
          name: `[${paymentMethodUsed}] ${item.name}`
        })
      );

      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, items: flattenedItems })
      });
      
      if (response.ok) {
        setLastOrder(cart);
        setLastTotal(cartTotal);
        setCart([]); 
        setIsSuccess(true); 
        setShowPaymentModal(false); 
        fetchProducts(); 
      } else {
        alert("Gagal melakukan transaksi.");
      }
    } catch (error) { 
      console.error("Error checkout:", error); 
    }
  };

  const displayCart = isSuccess ? lastOrder : cart;
  const displayTotal = isSuccess ? lastTotal : cartTotal;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-100 font-sans text-gray-800 pb-12">
      <div className="max-w-7xl mx-auto px-6 pt-8">
        
        {/* BANNER */}
        <div className="bg-gradient-to-r from-emerald-600 to-green-500 rounded-3xl p-8 mb-8 text-white shadow-lg shadow-green-500/20 relative overflow-hidden no-print">
           <div className="absolute top-0 right-0 -mr-8 -mt-8 w-48 h-48 rounded-full bg-white opacity-10 blur-2xl"></div>
           <div className="absolute bottom-0 right-32 w-24 h-24 rounded-full bg-white opacity-10 blur-xl"></div>
           
           <div className="relative z-10 flex items-center gap-4">
             <Coffee className="w-14 h-14 text-emerald-100 drop-shadow-md flex-shrink-0" strokeWidth={1.5} />
             <div>
               <h1 className="text-3xl font-extrabold mb-1 tracking-tight">Katalog Minuman Me-Tea</h1>
               <p className="text-emerald-50 font-medium opacity-90 text-sm">Pilih dan nikmati menu teh segar terbaik untuk hari ini.</p>
             </div>
           </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* KATALOG */}
          <div className="flex-1 no-print">
            <div className="flex justify-between items-end mb-6">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-emerald-600 flex-shrink-0" /> Menu Tersedia
              </h2>
              <span className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full font-bold shadow-sm">{products.length} Varian</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {products.map((product) => {
                const cartItem = cart.find(c => c.id === product.id);
                const qtyInCart = cartItem ? cartItem.cartQty : 0;

                return (
                  <div key={product.id} className={`bg-white/80 backdrop-blur-sm rounded-2xl p-5 border transition-all duration-300 flex flex-col justify-between ${qtyInCart > 0 ? 'border-green-400 ring-4 ring-green-50 shadow-md transform -translate-y-1' : 'border-gray-100 shadow-sm hover:shadow-xl hover:border-green-200 hover:-translate-y-1'}`}>
                    <div>
                      <div className="h-32 bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl mb-4 flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform text-emerald-600">
                        {product.name.toLowerCase().includes('tarik') || product.name.toLowerCase().includes('susu') ? (
                          <CupSoda className="w-14 h-14 drop-shadow-md text-emerald-700 flex-shrink-0" strokeWidth={1.5} />
                        ) : (
                          <Coffee className="w-14 h-14 drop-shadow-md text-green-600 flex-shrink-0" strokeWidth={1.5} />
                        )}
                      </div>
                      <h3 className="text-lg font-extrabold text-gray-800 mb-1 leading-tight">{product.name}</h3>
                      <p className="text-xs text-gray-500 mb-3 font-medium">Stok Tersedia: <span className="font-bold text-gray-700">{product.stock} cup</span></p>
                    </div>
                    
                    <div className="flex items-center justify-between mt-2 pt-4 border-t border-gray-100 h-14">
                      <p className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500">
                        Rp {Number(product.price).toLocaleString('id-ID')}
                      </p>
                      
                      {qtyInCart > 0 ? (
                        <div className="flex items-center gap-3 bg-gray-50 p-1.5 rounded-full border border-gray-200 shadow-sm">
                          <button onClick={() => decreaseFromCart(product.id)} className="w-8 h-8 rounded-full bg-white text-red-500 font-bold shadow-sm hover:bg-red-50 hover:scale-105 flex items-center justify-center transition-all">-</button>
                          <span className="font-bold text-gray-800 w-4 text-center">{qtyInCart}</span>
                          <button onClick={() => addToCart(product)} disabled={qtyInCart >= product.stock} className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold shadow-sm hover:scale-105 disabled:opacity-50 flex items-center justify-center transition-all">+</button>
                        </div>
                      ) : (
                        <button onClick={() => addToCart(product)} disabled={product.stock === 0} className="bg-gray-50 border border-gray-200 text-gray-600 hover:bg-green-500 hover:text-white hover:border-green-500 disabled:opacity-50 disabled:cursor-not-allowed w-10 h-10 rounded-full font-bold text-xl flex items-center justify-center transition-all shadow-sm">+</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* STRUK KASIR */}
          <div className="w-full lg:w-[400px] print-only">
            <div className="sticky top-28 bg-white/70 backdrop-blur-xl shadow-2xl rounded-3xl p-7 print-only border border-white/50">
              <h2 className="text-xl font-extrabold mb-6 border-b border-gray-200 pb-4 text-center text-gray-800 flex items-center justify-center gap-2">
                <Receipt className="w-6 h-6 text-emerald-600 flex-shrink-0" /> STRUK ME-TEA
              </h2>
              
              <div className="space-y-4 mb-8">
                <div className="bg-white/80 p-5 rounded-2xl border border-gray-100 shadow-sm">
                  <p className="text-[11px] text-gray-400 font-bold uppercase mb-4 tracking-widest">Item Pembelian</p>
                  
                  <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {displayCart.map((item, i) => (
                      <div key={i} className="flex justify-between items-center mb-4">
                        <div>
                          <p className="font-bold text-gray-800 leading-tight">{item.name}</p>
                          <p className="text-xs text-gray-500 mt-1 font-medium">{item.cartQty} x Rp {Number(item.price).toLocaleString('id-ID')}</p>
                        </div>
                        <span className="font-black text-gray-800">Rp {(Number(item.price) * item.cartQty).toLocaleString('id-ID')}</span>
                      </div>
                    ))}
                    {displayCart.length === 0 && (
                      <div className="text-center py-6 text-gray-400">
                        <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-50 flex-shrink-0" strokeWidth={1} />
                        <p className="text-sm font-medium">Keranjang masih kosong.</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="border-t-2 border-dashed border-gray-200 mt-4 pt-5 flex justify-between items-end">
                    <p className="font-bold uppercase text-gray-500 text-xs tracking-wider">Total Tagihan</p>
                    <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500">Rp {displayTotal.toLocaleString('id-ID')}</p>
                  </div>
                </div>
              </div>

              {!isSuccess ? (
                <>
                  <button 
                    onClick={() => { if (!user) return alert("Login dulu!"); setShowPaymentModal(true); }} 
                    disabled={cart.length === 0} 
                    className="w-full flex justify-center items-center gap-2 py-4 rounded-2xl font-black text-lg bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-xl shadow-green-500/30 hover:shadow-green-500/50 transform hover:-translate-y-1 disabled:opacity-50 disabled:transform-none disabled:shadow-none no-print transition-all duration-300"
                  >
                    <Wallet className="w-5 h-5 flex-shrink-0" /> Proses Pembayaran
                  </button>
                  {cart.length > 0 && (
                     <button onClick={() => setCart([])} className="w-full mt-4 py-2.5 text-sm text-red-500 font-bold hover:bg-red-50 rounded-xl no-print transition-colors">Batalkan Transaksi</button>
                  )}
                </>
              ) : (
                <>
                  <div className="bg-emerald-50 text-emerald-700 p-4 rounded-xl flex items-center justify-center gap-2 font-black mb-4 border border-emerald-200 text-lg tracking-wide shadow-inner">
                    <BadgeCheck className="w-6 h-6 text-emerald-600 flex-shrink-0" /> TRANSAKSI BERHASIL
                  </div>
                  <button onClick={() => window.print()} className="w-full flex justify-center items-center gap-2 py-4 rounded-xl font-bold bg-gray-900 text-white hover:bg-gray-800 mb-3 no-print shadow-xl transform hover:-translate-y-1 transition-all">
                    <Printer className="w-5 h-5 flex-shrink-0" /> Cetak Struk
                  </button>
                  <button onClick={() => { setIsSuccess(false); }} className="w-full py-3.5 rounded-xl font-bold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 no-print transition-colors">
                    Mulai Transaksi Baru
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* IMPLEMENTASI PAYMENT MODAL TERPADU */}
      <PaymentModal 
        isOpen={showPaymentModal && !isSuccess} 
        onClose={() => setShowPaymentModal(false)} 
        totalAmount={cartTotal} 
        onPaymentSuccess={handleProcessPayment} 
        userRole={user ? user.role : ""} 
      />
      
    </div>
  );
}