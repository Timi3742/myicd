import express from 'express';
import db from '../utils/db.js';
import { hashPassword } from '../utils/auth.js';
import { promisify } from 'util';

const router = express.Router();

// Promisify DB methods
const runAsync = promisify(db.run).bind(db);
const getAsync = promisify(db.get).bind(db);
const allAsync = promisify(db.all).bind(db);

// GET all users
router.get('/', async (req, res) => {
  try {
    const users = await allAsync(`
      SELECT id, name, email, statux, role, createdAt, updatedAt 
      FROM users
    `);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create new user
router.post('/', async (req, res) => {
  const { name, email, password, statux = 'active', role = 'user' } = req.body;
  
  // Basic validation
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const hashedPassword = await hashPassword(password);
    
    // Insert user
    const result = await runAsync(
      `INSERT INTO users (name, email, password, statux, role) 
       VALUES (?, ?, ?, ?, ?)`,
      [name, email, hashedPassword, status, role]
    );
    
    // Fetch created user
    const newUser = await getAsync(
      `SELECT id, name, email, statux, role, createdAt, updatedAt 
       FROM users WHERE id = ?`,
      [result.lastID]
    );
    
    res.status(201).json(newUser);
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: 'Database operation failed' });
  }
});

// PUT update user
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, password, statux, role } = req.body;
  
  try {
    let updateQuery = `UPDATE users SET name = ?, email = ?, statux = ?, role = ?`;
    const updateParams = [name, email, statux, role];
    
    // Add password update if provided
    if (password) {
      updateQuery += `, password = ?`;
      updateParams.push(await hashPassword(password));
    }
    
    updateQuery += ` WHERE id = ?`;
    updateParams.push(id);
    
    // Execute update
    const result = await runAsync(updateQuery, updateParams);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Fetch updated user
    const updatedUser = await getAsync(
      `SELECT id, name, email, statux, role, createdAt, updatedAt 
       FROM users WHERE id = ?`,
      [id]
    );
    
    res.json(updatedUser);
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: 'Database operation failed' });
  }
});

export default router;
 