import express from 'express';
import { register, login, demoLogin, getMe } from '../controllers/authController.js';
import { createIssue, getPublicIssues, getMyReports, getIssueById } from '../controllers/issueController.js';
import { getAllIssues, updateIssueStatus, getAnalyticsSummary } from '../controllers/adminController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// --- Auth Routes ---
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/demo-login/:role', demoLogin);
router.get('/auth/me', authenticateToken, getMe);

// --- Issue Routes (Citizen & Public) ---
router.post('/issues', authenticateToken, upload.single('image'), createIssue);
router.get('/issues/public', getPublicIssues);
router.get('/issues/my-reports', authenticateToken, getMyReports);
router.get('/issues/:id', getIssueById);

// --- Admin Routes ---
router.get('/admin/issues', authenticateToken, requireRole('admin'), getAllIssues);
router.patch('/admin/issues/:id/status', authenticateToken, requireRole('admin'), updateIssueStatus);
router.get('/admin/analytics', authenticateToken, requireRole('admin'), getAnalyticsSummary);

export default router;
