import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();
const userController = new UserController();

// Get all users (admin only)
router.get('/', [authenticate, requireRole(['admin'])], userController.getAllUsers.bind(userController));

// Get user by ID
router.get('/:id', [authenticate, requireRole(['admin'])], userController.getUserById.bind(userController));

// Update user status (enable/disable)
router.patch('/:id/status', [authenticate, requireRole(['admin'])], userController.updateUserStatus.bind(userController));

// Update user information
router.put('/:id', [authenticate, requireRole(['admin'])], userController.updateUser.bind(userController));

// Delete user (admin only)
router.delete('/:id', [authenticate, requireRole(['admin'])], userController.deleteUser.bind(userController));

export default router;
