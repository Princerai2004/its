import express from 'express';
import { requireApiKey } from '../middleware/apiKeyAuth.js';
import {
  listIaaSInterviews,
  createIaaSSession,
  getIaaSSessionStatus,
  getIaaSSessionReport
} from '../controllers/iaasController.js';

const router = express.Router();

// All IaaS endpoints require API key authentication (x-api-key)
router.use(requireApiKey);

router.get('/interviews', listIaaSInterviews);
router.post('/sessions/create', createIaaSSession);
router.get('/sessions/:id', getIaaSSessionStatus);
router.get('/sessions/:id/report', getIaaSSessionReport);

export default router;
