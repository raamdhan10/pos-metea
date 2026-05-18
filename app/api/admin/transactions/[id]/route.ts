import { NextResponse } from 'next/server';
import dbPool from '@/lib/db';

// Tambahkan ini agar Next.js tidak melakukan caching pada API delete
export const dynamic = 'force-dynamic';

export async function DELETE(request: Request, { params }: { params: any }) {
  try {
    // Menangani params secara aman untuk Next.js 14 maupun 15
    const { id } = await params; 

    // 1. Cek apakah data ada dan ambil vendor_id-nya
    const [rows]: any = await dbPool.query('SELECT vendor_id FROM pos_transactions WHERE id = ?', [id]);
    
    if (rows.length === 0) {
      return NextResponse.json({ message: 'Data tidak ditemukan' }, { status: 404 });
    }

    const vendorId = rows[0].vendor_id;

    // 2. Eksekusi Hapus
    await dbPool.query('DELETE FROM pos_transactions WHERE id = ?', [id]);

    // 3. Update Grafik Kontrak (Hitung ulang omset)
    if (vendorId) {
      await dbPool.query(`
        UPDATE contracts 
        SET total_paid = (
            SELECT COALESCE(SUM(total_amount), 0) 
            FROM pos_transactions 
            WHERE vendor_id = ?
        )
        WHERE vendor_id = ?
      `, [vendorId, vendorId]);
    }

    return NextResponse.json({ message: 'Sukses' }, { status: 200 });
  } catch (error: any) {
    console.error("💥 ERROR API DELETE:", error.message);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}