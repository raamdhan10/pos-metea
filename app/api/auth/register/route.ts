// src/app/api/auth/register/route.ts
import { NextResponse } from 'next/server';
import dbPool from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    const { username, password, role } = await request.json();
    
    // Hash password agar aman di database
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Default role adalah 'customer' jika tidak diisi
    const userRole = role || 'customer';

    await dbPool.query(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      [username, hashedPassword, userRole]
    );

    return NextResponse.json({ message: 'Registrasi sukses! Silakan login.' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Gagal mendaftarkan akun', error }, { status: 500 });
  }
}