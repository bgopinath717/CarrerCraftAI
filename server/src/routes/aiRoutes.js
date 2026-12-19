import express from 'express';
import multer from 'multer';
import {
  polishBullet,
  generateCoverLetterAI,
  suggestKeywords,
  analyzeJobMatch,
  getCareerRecommendations,
  getCareerRoadmap
} from '../controllers/aiController.js';
import { analyzeUploadedATS } from '../controllers/atsController.js';
import { protect, createRateLimiter } from '../middleware/auth.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

const aiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 30,
  message: 'Too many AI requests. Please wait a minute and try again.',
});

const router = express.Router();

router.use(protect, aiLimiter);

router.post('/polish', polishBullet);
router.post('/cover-letter', generateCoverLetterAI);
router.post('/keywords', suggestKeywords);
router.post('/job-match', upload.any(), analyzeJobMatch);
router.post('/analyze-ats', upload.any(), analyzeUploadedATS);
router.post('/career-recommendations', getCareerRecommendations);
router.post('/career-roadmap', getCareerRoadmap);

export default router;
