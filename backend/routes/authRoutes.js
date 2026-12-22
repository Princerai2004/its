import express from 'express';
import { register, login, getProfile, regenerateApiKey } from '../controllers/authController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', requireAuth, getProfile);
router.post('/api-key/regenerate', requireAuth, requireRole('recruiter', 'admin'), regenerateApiKey);

export default router;
