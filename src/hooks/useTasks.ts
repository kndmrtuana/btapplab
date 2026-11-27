import { useState, useEffect, useMemo, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { supabase } from '../services/supabase';
import { useAuth } from '../context/AuthContext';
import { Task, Category, Priority, StatusFilter, TaskStatsData } from '../types/task';

const LOCAL_STORAGE_KEY = '@glassmorphism_tasks_v1';

const INITIAL_LOCAL_TASKS: Task[] = [
  {
    id: '1',
    title: 'Glassmorphism tasarımını tamamla',
    description: 'Buzlu cam kartlar ve aurora mesh gradyanları hazırlandı.',
    category: 'Work',
    priority: 'high',
    dueDate: 'Bugün',
    completed: true,
    createdAt: Date.now() - 3600000 * 4,
  },
  {
    id: '2',
    title: 'Supabase Backend Entegrasyonu',
    description: 'Veritabanı tabloları, RLS ve kullanıcı oturum sistemi bağlandı.',
    category: 'Work',
    priority: 'high',
    dueDate: 'Bugün',
    completed: true,
    createdAt: Date.now() - 3600000 * 2,
  },
  {
    id: '3',
    title: 'Profil ve Görev Senkronizasyonunu Test Et',
    description: 'Bulut kayıt ve çevrimdışı önbellekleme akışını dene.',
    category: 'Study',
    priority: 'medium',
    dueDate: 'Bugün',
    completed: false,
    createdAt: Date.now() - 1800000,
  },
];

export const useTasks = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<Category>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Fetch tasks: From Supabase if logged in, otherwise from AsyncStorage
  const loadTasks = useCallback(async () => {
    setIsLoading(true);
    try {
      if (user) {
        const { data, error } = await supabase
          .from('tasks')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Supabase tasks fetch error:', error);
          // Fallback to local storage
          const stored = await AsyncStorage.getItem(LOCAL_STORAGE_KEY);
          if (stored) setTasks(JSON.parse(stored));
        } else if (data) {
          const mappedTasks: Task[] = data.map((item) => ({
            id: item.id,
            title: item.title,
            description: item.description || undefined,
            category: item.category as Exclude<Category, 'All'>,
            priority: item.priority as Priority,
            dueDate: item.due_date || undefined,
            completed: Boolean(item.completed),
            createdAt: Number(item.created_at),
          }));
          setTasks(mappedTasks);
        }
      } else {
        // Guest mode: AsyncStorage
        const stored = await AsyncStorage.getItem(LOCAL_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setTasks(parsed);
          } else {
            setTasks(INITIAL_LOCAL_TASKS);
            await AsyncStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_LOCAL_TASKS));
          }
        } else {
          setTasks(INITIAL_LOCAL_TASKS);
          await AsyncStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_LOCAL_TASKS));
        }
      }
    } catch (err) {
      console.error('Görevler yüklenirken hata:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Add Task
  const addTask = useCallback(
    async (taskData: {
      title: string;
      description?: string;
      category: Exclude<Category, 'All'>;
      priority: Priority;
      dueDate?: string;
    }) => {
      const newTask: Task = {
        id: Date.now().toString() + Math.random().toString(36).substring(2, 6),
        title: taskData.title.trim(),
        description: taskData.description?.trim(),
        category: taskData.category,
        priority: taskData.priority,
        dueDate: taskData.dueDate,
        completed: false,
        createdAt: Date.now(),
      };

      // Optimistic state update
      const updated = [newTask, ...tasks];
      setTasks(updated);

      if (user) {
        // Save to Supabase
        const { error } = await supabase.from('tasks').insert({
          id: newTask.id,
          user_id: user.id,
          title: newTask.title,
          description: newTask.description || null,
          category: newTask.category,
          priority: newTask.priority,
          due_date: newTask.dueDate || null,
          completed: newTask.completed,
          created_at: newTask.createdAt,
        });

        if (error) {
          console.error('Supabase task insert error:', error);
        }
      } else {
        // Save to AsyncStorage
        await AsyncStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    },
    [tasks, user]
  );

  // Toggle Task Completion
  const toggleTask = useCallback(
    async (id: string) => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;
      const nextCompleted = !target.completed;

      // Optimistic state update
      const updated = tasks.map((t) =>
        t.id === id ? { ...t, completed: nextCompleted } : t
      );
      setTasks(updated);

      if (user) {
        const { error } = await supabase
          .from('tasks')
          .update({ completed: nextCompleted })
          .eq('id', id);

        if (error) console.error('Supabase task toggle error:', error);
      } else {
        await AsyncStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      }

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    },
    [tasks, user]
  );

  // Delete Task
  const deleteTask = useCallback(
    async (id: string) => {
      // Optimistic state update
      const updated = tasks.filter((t) => t.id !== id);
      setTasks(updated);

      if (user) {
        const { error } = await supabase.from('tasks').delete().eq('id', id);
        if (error) console.error('Supabase task delete error:', error);
      } else {
        await AsyncStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    },
    [tasks, user]
  );

  // Clear Completed
  const clearCompleted = useCallback(async () => {
    const completedIds = tasks.filter((t) => t.completed).map((t) => t.id);
    const updated = tasks.filter((t) => !t.completed);
    setTasks(updated);

    if (user && completedIds.length > 0) {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .in('id', completedIds);

      if (error) console.error('Supabase clear completed error:', error);
    } else {
      await AsyncStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
  }, [tasks, user]);

  // Statistics
  const stats: TaskStatsData = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const active = total - completed;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, active, percentage };
  }, [tasks]);

  // Filtered Tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Status filter
      if (statusFilter === 'active' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;

      // Category filter
      if (categoryFilter !== 'All' && task.category !== categoryFilter) return false;

      // Search query
      if (searchQuery.trim().length > 0) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesDesc = task.description?.toLowerCase().includes(query) ?? false;
        if (!matchesTitle && !matchesDesc) return false;
      }

      return true;
    });
  }, [tasks, statusFilter, categoryFilter, searchQuery]);

  return {
    tasks: filteredTasks,
    allTasksCount: tasks.length,
    isLoading,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    addTask,
    toggleTask,
    deleteTask,
    clearCompleted,
    stats,
    reloadTasks: loadTasks,
  };
};
