import pool from './db.js';
import bcrypt from 'bcrypt';

export const createUser = async (name, email, password, statux='pending', role = 'user') => {
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO users (name, email, password, statux, role)
       VALUES (?, ?, ?, ?, ?)`,
      [name, email, hashedPassword, role]
    );
    return { success: true, userId: result.insertId };
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return { error: 'Email already exists' };
    }
    throw err;
  }
};

export const findByEmail = async (email) => {
  const [rows] = await pool.query(
    'SELECT * FROM users WHERE email = ?',
    [email]
  );
  return rows[0] || null;
};
 
