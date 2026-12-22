import express from 'express';
import { listInterviews, getInterviewById, createInterview, addQuestion, deleteInterview } from '../controllers/interviewController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', listInterviews);
router.get('/:id', getInterviewById);
router.post('/', requireAuth, requireRole('recruiter', 'admin'), createInterview);
router.post('/:id/questions', requireAuth, requireRole('recruiter', 'admin'), addQuestion);
router.delete('/:id', requireAuth, requireRole('recruiter', 'admin'), deleteInterview);

export default router;
