import express from 'express';
import * as authController from '../controllers/authControllers.js';
import { isAuthenticated } from '../middleware/authMiddleware.js';

const router = express.Router();

// URL: /api/auth/register
// Scenario: A new student or staff member joins the library
router.post('/register', authController.register);

// URL: /api/auth/login
// Scenario: User logs in to see their dashboard and permissions
router.post('/login', authController.login);

// URL: /api/auth/user-role
// Scenario: Get the current user's role
router.get('/user-role', isAuthenticated, authController.getUserRole);

export default router;