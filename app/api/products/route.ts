import { NextResponse } from 'next/server';
import dbPool from '@/lib/db';

export const dynamic = 'force-dynamic'; // Anti-cache

// Fungsi GET untuk mengambil daftar produk
export async function GET() {
  try {
    const [rows] = await dbPool.query('SELECT * FROM products');
    return NextResponse.json(rows, { status: 200 });
  } catch (error: any) {
    console.error("Error Fetch Products:", error.message);
    return NextResponse.json({ message: 'Gagal mengambil produk' }, { status: 500 });
  }
}