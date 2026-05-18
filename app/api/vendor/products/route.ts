import { NextResponse } from 'next/server';
import dbPool from '@/lib/db';

// 1. FUNGSI POST (TAMBAH PRODUK BARU)
export async function POST(request: Request) {
  try {
    const { name, price, stock, vendor_id } = await request.json();

    await dbPool.query(
      'INSERT INTO products (name, price, stock, vendor_id) VALUES (?, ?, ?, ?)',
      [name, price, stock, vendor_id]
    );

    return NextResponse.json({ message: 'Produk berhasil ditambahkan' }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

// 2. FUNGSI PUT (EDIT HARGA & STOK)
export async function PUT(request: Request) {
  try {
    const { id, price, stock } = await request.json();

    await dbPool.query(
      'UPDATE products SET price = ?, stock = ? WHERE id = ?',
      [price, stock, id]
    );

    return NextResponse.json({ message: 'Produk berhasil diupdate' }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

// 3. FUNGSI DELETE (HAPUS PRODUK PERMANEN)
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    await dbPool.query('DELETE FROM products WHERE id = ?', [id]);

    return NextResponse.json({ message: 'Produk berhasil dihapus' }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}