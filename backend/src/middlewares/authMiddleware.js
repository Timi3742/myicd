import jwt from 'jsonwebtoken';
import pool from '../config/db.js'; // MariaDB connection pool

const authMiddleware = async (req, res, next) => {
  const token = req.header('x-auth-token');
  
  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // MariaDB: Verify user exists
    const conn = await pool.getConnection();
    const [user] = await conn.query(
      'SELECT id, email, status, role FROM users WHERE id = ?', 
      [decoded.user.id]
    );
    conn.release();
    
    if (!user) {
      return res.status(401).json({ msg: 'User not found' });
    }
    
    // Optional: Check account status
    if (user.status !== 'active') {
      return res.status(403).json({ msg: 'Account inactive' });
    }
    
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

export default authMiddleware;