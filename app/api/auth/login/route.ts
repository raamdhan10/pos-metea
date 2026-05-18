// src/app/api/auth/login/route.ts
import { NextResponse } from 'next/server';
import dbPool from '@/lib/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'rahasia_me_tea_123'; // Kunci rahasia token

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    // Cari user di database
    const [rows]: any = await dbPool.query('SELECT * FROM users WHERE username = ?', [username]);
    if (rows.length === 0) {
      return NextResponse.json({ message: 'User tidak ditemukan' }, { status: 404 });
    }

    const user = rows[0];

    // Cek kecocokan password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json({ message: 'Password salah' }, { status: 401 });
    }

    // Buat token JWT
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });

    // Kirim data user & token ke frontend
    return NextResponse.json({ 
      token, 
      user: { id: user.id, username: user.username, role: user.role } 
    }, { status: 200 });

  } catch (error) {
    return NextResponse.json({ message: 'Gagal login', error }, { status: 500 });
  }
}