import express from 'express';
import { startSession, submitAnswer, finishSession, getSessionDetails, listSessions } from '../controllers/sessionController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', listSessions);
router.post('/start', optionalAuth, startSession);
router.get('/:id', getSessionDetails);
router.post('/:id/answer', submitAnswer);
router.post('/:id/finish', finishSession);

export default router;
