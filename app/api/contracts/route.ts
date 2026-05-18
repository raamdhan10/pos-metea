import { NextResponse } from 'next/server';
import dbPool from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function GET() {
  try {
    // 1. Menggunakan c.* agar aman dari perbedaan nama kolom database
    // 2. Menggunakan UPPER(c.status) agar huruf besar/kecil tidak jadi masalah
    const query = `
      SELECT 
        c.*, 
        (
          SELECT COALESCE(SUM(total_amount), 0) 
          FROM pos_transactions pt 
          WHERE pt.vendor_id = c.vendor_id
        ) as calculated_total
      FROM contracts c
      WHERE UPPER(c.status) = 'AKTIF'
    `;
    
    const [rows]: any = await dbPool.query(query);
    
    // Memanipulasi hasil: menimpa total_paid lama dengan calculated_total yang baru
    const mappedRows = rows.map((row: any) => ({
      ...row,
      total_paid: row.calculated_total 
    }));

    return NextResponse.json(mappedRows, {
      status: 200,
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    });
  } catch (error: any) {
    console.error("💥 ERROR API KONTRAK:", error.message);
    // Ini yang sebelumnya membuat frontend crash jika tidak ada jaring pengaman
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}