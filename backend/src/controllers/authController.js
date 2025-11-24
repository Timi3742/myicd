
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createUser, findByEmail } from '../database/models/Users.js';

export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const result = await createUser(username, email, password);
    
    if (result.error) {
      if (result.error === 'Email already exists') {
        return res.status(409).json({ error: 'Email already exists' });
      }
      return res.status(400).json({ error: 'Registration failed' });
    }
    
    return res.status(201).json({ message: 'User registered successfully', userId: result.userId });
  } catch (error) {
    return res.status(400).json({ error: 'Registration failed' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await findByEmail(email);
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    return res.json({ token });
  } catch (error) {
    return res.status(500).json({ error: 'Login failed' });
  }
};
