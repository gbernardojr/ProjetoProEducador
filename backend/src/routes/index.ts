import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { TaskController } from '../controllers/TaskController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

// Auth
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);

// Dashboard
router.get('/dashboard', authMiddleware, TaskController.getDashboardSummary);

// Tasks
router.get('/tasks', authMiddleware, TaskController.getAllTasks);
router.post('/tasks', authMiddleware, TaskController.createTask);
router.patch('/tasks/:id/status', authMiddleware, TaskController.toggleTaskStatus);
router.delete('/tasks/:id', authMiddleware, TaskController.deleteTask);

export default router;
