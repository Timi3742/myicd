import jwt from 'jsonwebtoken';
import pool from './db.js'; // adjust the path to your db module
import bcrypt from 'bcryptjs';

 export const verifyPassword = async (password, hash) => {
  return await bcrypt.compare(password, hash)
  };

   export const authenticate = async (req, res, next) => {
     const authHeader = req.headers.authorization;
     if (!authHeader || !authHeader.startsWith('Bearer ')) {
       return res.status(401).json({ error: 'Invalid authorization format. Use: Bearer <token>' });
     }

     const token = authHeader.split(' ')[1];
     if (!token) return res.status(401).json({ error: 'Access denied' });

     try {
       const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });

       // Check revocation if you have a revoked_tokens table
       const [revoked] = await pool.query('SELECT 1 FROM revoked_tokens WHERE token = ?', [token]);
       if (revoked.length > 0) {
         return res.status(401).json({ error: 'Token revoked' });
       }

       // Fetch user from database and check if active
       const [users] = await pool.query('SELECT * FROM users WHERE id = ? AND status = ?', [decoded.userId, 'active']);
       if (users.length === 0) {
         return res.status(401).json({ error: 'User not found or inactive' });
       }

       req.user = users[0]; // attach the user object
       next();
     } catch (err) {
       if (err.name === 'TokenExpiredError') {
         return res.status(401).json({ error: 'Token expired' });
       }
       if (err.name === 'JsonWebTokenError') {
         return res.status(401).json({ error: 'Invalid token' });
       }
       console.error('Authentication error:', err);
       res.status(500).json({ error: 'Authentication failed' });
     }
   };