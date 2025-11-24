import express from 'express';
import { authenticate } from '../utils/auth.js'; // Import middleware

const router = express.Router();

// Protected route
router.get('/profile', authenticate, (req, res) => {
  // User data attached by authenticate middleware
  res.json({
    message: "Protected profile accessed",
    user: req.user // Contains user data from token
  });
});

export default router;
 

