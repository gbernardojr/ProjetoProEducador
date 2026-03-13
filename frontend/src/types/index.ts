export interface User {
  id: string;
  email: string;
  name?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  isRecurring: boolean;
  status: 'PENDING' | 'COMPLETED';
  completedAt?: string;
  categoryId?: string;
  category?: Category;
  tags?: Tag[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface Tag {
  id: string;
  name: string;
}

export interface DashboardSummary {
  totalTasks: number;
  pendingTasks: number;
  doneToday: number;
  delayedTasks: number;
}
