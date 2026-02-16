import express from 'express';
const router = express.Router();
import * as requestController from '../controllers/requestController.js';
// Change 'protect' to 'isAuthenticated'
import { isAuthenticated, isSuperAdmin } from '../middleware/authMiddleware.js';

// Update the middleware usage below
router.post('/create', isAuthenticated, requestController.createRequest);

// Superadmin routes
router.get('/pending', isSuperAdmin, requestController.getPendingRequests);
router.patch('/action', isSuperAdmin, requestController.handleRequestAction);

export default router;