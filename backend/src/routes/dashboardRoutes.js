
// /backend/src/routes/dashboard/routes.js
import { Router } from 'express';
import { authenticate } from '../utils/auth.js';
import { getDashboard } from '../controllers/dashboardController.js';

const router = Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    await getDashboard(req, res);
  } catch (error) {
    next(error); // Forward to error handler
  }
});

export default router;
 