'use client';

import { useState, useEffect, useCallback } from 'react';
import { Task, User, TaskStatus, getUsers, getTasks } from '@/lib/api';
import TaskForm from '@/components/TaskForm';
import TaskCard from '@/components/TaskCard';
import TaskDetail from '@/components/TaskDetail';
import StatusFilter from '@/components/StatusFilter';
import ErrorBanner from '@/components/ErrorBanner';

export default function HomePage() {
  const [users, setUsers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTasks = useCallback(async () => {
    try {
      const data = await getTasks(statusFilter || undefined);
      setTasks(data);
    } catch (err: any) {
      setError(err.message || 'Ошибка загрузки задач');
    }
  }, [statusFilter]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    getUsers()
      .then(setUsers)
      .catch(() => setError('Ошибка загрузки пользователей'));
    setLoading(false);
  }, []);

  const handleTaskClick = useCallback(
    (task: Task) => setSelectedTask(task),
    []
  );

  const handleCloseDetail = useCallback(() => setSelectedTask(null), []);

  return (
    <main className="max-w-4xl mx-auto py-8 px-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Task Tracker</h1>

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      <TaskForm users={users} onCreated={loadTasks} onError={setError} />

      <div className="bg-white rounded-xl shadow-sm border p-4">
        <StatusFilter current={statusFilter} onChange={setStatusFilter} />
      </div>

      <div>
        {loading ? (
          <p className="text-gray-400 text-center py-8">Загрузка задач...</p>
        ) : tasks.length === 0 ? (
          <p className="text-gray-400 text-center py-8">Задач пока нет</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} onClick={() => handleTaskClick(task)} />
            ))}
          </div>
        )}
      </div>

      {selectedTask && (
        <TaskDetail
          task={selectedTask}
          users={users}
          onClose={handleCloseDetail}
          onUpdated={() => {
            loadTasks();
            setSelectedTask(null);
          }}
          onError={setError}
        />
      )}
    </main>
  );
}
