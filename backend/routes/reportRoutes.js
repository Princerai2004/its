import express from 'express';
import { getReportBySessionId, getAnalyticsSummary } from '../controllers/reportController.js';

const router = express.Router();

router.get('/analytics/summary', getAnalyticsSummary);
router.get('/session/:sessionId', getReportBySessionId);

export default router;
