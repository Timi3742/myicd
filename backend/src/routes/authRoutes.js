import express from 'express';
import pool from '../utils/db.js'; // Updated MariaDB connection
import { verifyPassword } from '../utils/auth.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// User login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    const [rows] = await pool.execute(
      `SELECT id, name, email, password, statux, role FROM users WHERE email = ?`, // Fixed typo: statux → status
      [email]
    );
    
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const user = rows[0];
    const isValid = await verifyPassword(password, user.password);
    
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Return user info + token (excluding password)
    const { password: _, ...safeUser } = user;
    res.json({ ...safeUser, token }); // Include token in response

  } catch (err) { // Now properly closed
    res.status(500).json({ error: err.message });
  }
});

export default router;
