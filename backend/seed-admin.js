import db from './src/db/database.js';
import bcrypt from 'bcryptjs';

const hashed = await bcrypt.hash('HemaAdmin123', 10);

try {
  db.prepare(
    "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')"
  ).run(
    'Mr Hemachandran',
    'hemachandran7019@gmail.com',
    hashed
  );

  console.log('✓ Admin created');
  console.log('Email: hemachandran7019@gmail.com');
  console.log('Password: HemaAdmin123');

} catch {
  console.log('Admin already exists — skipping');
}

process.exit(0);
