import mysql from 'mysql2/promise';

// Membuat koneksi pool agar efisien
const dbPool = mysql.createPool({
  host: 'localhost',
  user: 'root', // Default Laragon
  password: '', // Default Laragon
  database: 'pos_umkm_teh',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export default dbPool;