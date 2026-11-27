export type Priority = 'low' | 'medium' | 'high';

export type Category = 'All' | 'Work' | 'Personal' | 'Health' | 'Study' | 'Finance';

export type StatusFilter = 'all' | 'active' | 'completed';

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: Exclude<Category, 'All'>;
  priority: Priority;
  dueDate?: string;
  completed: boolean;
  createdAt: number;
}

export interface TaskStatsData {
  total: number;
  completed: number;
  active: number;
  percentage: number;
}
