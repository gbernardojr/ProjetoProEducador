import cron from 'node-cron';
import prisma from '../prisma';

export const startRecurrenceJob = () => {
  // Executa todo dia à meia-noite (00:00)
  cron.schedule('0 0 * * *', async () => {
    console.log('--- Running Background Job: Daily Task Recurrence ---');
    try {
      // Pega a meia-noite do "dia de ontem" e de hoje (para base de busca)
      const now = new Date();
      now.setHours(0, 0, 0, 0);

      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);

      // 1. Busca quais tarefas Recorrentes foram concluídas "ontem"
      const recurringCompletedTasks = await prisma.task.findMany({
        where: {
          isRecurring: true,
          status: 'COMPLETED',
          completedAt: {
            gte: yesterday,
            lt: now,
          },
        },
        include: { tags: true }
      });

      console.log(`Found ${recurringCompletedTasks.length} recurring tasks completed yesterday to renew.`);

      // 2. Clona e recria a tarefa "zerinha" pra hoje, mantendo os links das tags
      for (const task of recurringCompletedTasks) {
        
        let newDueDate = null;
        if (task.dueDate) {
          newDueDate = new Date(task.dueDate);
          newDueDate.setDate(newDueDate.getDate() + 1); // Passa o vencimento 1 dia pra frente
        }

        await prisma.task.create({
          data: {
            title: task.title,
            description: task.description,
            priority: task.priority,
            isRecurring: true,
            status: 'PENDING',
            dueDate: newDueDate,
            userId: task.userId,
            categoryId: task.categoryId,
            tags: {
              connect: task.tags.map(t => ({ id: t.id }))
            }
          }
        });
      }

      console.log('--- Recurring Job Completed ---');
    } catch (error) {
      console.error('Error running daily task recurrence job:', error);
    }
  });
};
