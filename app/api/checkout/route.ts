import { NextResponse } from 'next/server';
import dbPool from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { userId, items } = await request.json();

    if (!items || items.length === 0) {
      return NextResponse.json({ message: 'Keranjang kosong' }, { status: 400 });
    }

    const totalAmount = items.reduce((sum: number, item: any) => sum + Number(item.price), 0);
    
    // FAILSAFE: Jika sistem gagal mendeteksi vendor dari keranjang, paksa masuk ke Vendor ID 5
    let vendorId = items[0].vendor_id || 5; 

    // Pengecekan ekstra ke database untuk memastikan produk
    try {
        const [productInfo]: any = await dbPool.query('SELECT vendor_id FROM products WHERE id = ?', [items[0].id]);
        if (productInfo.length > 0 && productInfo[0].vendor_id) {
            vendorId = productInfo[0].vendor_id;
        }
    } catch (e) {
        console.warn("Gagal mengecek ID dari database, menggunakan fallback ID 5");
    }

    const summaryObj: any = {};
    items.forEach((item: any) => {
      if (!summaryObj[item.name]) summaryObj[item.name] = 0;
      summaryObj[item.name] += 1;
    });
    const itemsDetail = Object.entries(summaryObj).map(([name, qty]) => `${qty}x ${name}`).join(', ');

    // 1. KURANGI STOK
    for (const item of items) {
      await dbPool.query('UPDATE products SET stock = stock - 1 WHERE id = ? AND stock > 0', [item.id]);
    }

    // 2. SIMPAN LOG TRANSAKSI
    await dbPool.query(
      'INSERT INTO pos_transactions (user_id, vendor_id, total_amount, items_detail, status) VALUES (?, ?, ?, ?, ?)',
      [userId, vendorId, totalAmount, itemsDetail, 'LUNAS']
    );

    // 3. PAKSA SINKRONISASI GRAFIK KONTRAK
    await dbPool.query(`
      UPDATE contracts 
      SET total_paid = (
        SELECT COALESCE(SUM(total_amount), 0) 
        FROM pos_transactions 
        WHERE vendor_id = ?
      )
      WHERE vendor_id = ?
    `, [vendorId, vendorId]);

    return NextResponse.json({ message: 'Checkout sukses tersimpan ke Database' }, { status: 200 });

  } catch (error: any) {
    console.error("💥 CHECKOUT ERROR:", error.message);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}