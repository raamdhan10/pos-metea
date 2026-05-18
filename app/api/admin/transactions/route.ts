import { NextResponse } from 'next/server';
import dbPool from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [rows] = await dbPool.query(`
      SELECT * FROM pos_transactions 
      ORDER BY id DESC 
      LIMIT 50
    `);
    
    return NextResponse.json(rows, { status: 200 });
  } catch (error: any) {
    // Memunculkan pesan error asli di Terminal VSCode
    console.error("💥 ERROR DATABASE TRANSAKSI:", error.message);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}