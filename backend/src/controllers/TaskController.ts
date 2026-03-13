import { Request, Response } from 'express';
import prisma from '../prisma';

export const TaskController = {
  // --- Dashboard Data ---
  async getDashboardSummary(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Total Tasks
      const totalTasks = await prisma.task.count({ where: { userId } });

      // Pending Tasks
      const pendingTasks = await prisma.task.count({ 
        where: { userId, status: 'PENDING' } 
      });

      // Done Today
      const doneToday = await prisma.task.count({
        where: {
          userId,
          status: 'COMPLETED',
          completedAt: {
            gte: today,
            lt: tomorrow,
          },
        },
      });

      // Delayed Tasks (Pending AND DueDate < Today)
      const delayedTasks = await prisma.task.count({
        where: {
          userId,
          status: 'PENDING',
          dueDate: {
            lt: today,
          },
        },
      });

      res.status(200).json({
        totalTasks,
        pendingTasks,
        doneToday,
        delayedTasks,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  // --- CRUD ---
  async getAllTasks(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) return;

      const { status, categoryId, priority } = req.query;

      const whereClause: any = { userId };
      
      if (status) whereClause.status = status;
      if (categoryId) whereClause.categoryId = categoryId;
      if (priority) whereClause.priority = priority;

      const tasks = await prisma.task.findMany({
        where: whereClause,
        include: {
          category: true,
          tags: true,
        },
        orderBy: [
          { status: 'asc' }, // PENDING first
          { dueDate: 'asc' } // Closest first
        ]
      });

      res.status(200).json(tasks);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  async createTask(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) return;

      const { title, description, dueDate, priority, isRecurring, categoryId, tagIds } = req.body;

      if (!title) {
        res.status(400).json({ error: 'Title is required' });
        return;
      }

      // Conecta tags se enviadas
      const connectTags = tagIds?.length 
        ? tagIds.map((id: string) => ({ id })) 
        : [];

      const task = await prisma.task.create({
        data: {
          title,
          description,
          dueDate: dueDate ? new Date(dueDate) : null,
          priority: priority || 'MEDIUM',
          isRecurring: isRecurring || false,
          userId,
          categoryId: categoryId || null,
          tags: {
            connect: connectTags,
          },
        },
        include: { category: true, tags: true },
      });

      res.status(201).json(task);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  async toggleTaskStatus(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const { id } = req.params;
      
      if (!userId) return;

      const task = await prisma.task.findFirst({
        where: { id, userId }
      });

      if (!task) {
        res.status(404).json({ error: 'Task not found' });
        return;
      }

      const newStatus = task.status === 'PENDING' ? 'COMPLETED' : 'PENDING';
      const completedAt = newStatus === 'COMPLETED' ? new Date() : null;

      const updatedTask = await prisma.task.update({
        where: { id },
        data: {
          status: newStatus,
          completedAt,
        },
      });

      res.status(200).json(updatedTask);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },
  
  async deleteTask(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const { id } = req.params;
      
      if (!userId) return;

      // Ensure user owns the task before deleting
      const task = await prisma.task.findFirst({
        where: { id, userId }
      });

      if (!task) {
        res.status(404).json({ error: 'Task not found' });
        return;
      }

      await prisma.task.delete({
        where: { id },
      });

      res.status(200).json({ message: 'Task deleted successfully' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};
