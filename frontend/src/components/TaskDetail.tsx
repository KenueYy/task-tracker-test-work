'use client';

import { useState } from 'react';
import { Task, User, TaskStatus, updateTask, deleteTask } from '@/lib/api';

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'new', label: 'Новая' },
  { value: 'in_progress', label: 'В работе' },
  { value: 'done', label: 'Готово' },
  { value: 'cancelled', label: 'Отменена' },
];

interface Props {
  task: Task;
  users: User[];
  onClose: () => void;
  onUpdated: () => void;
  onError: (msg: string) => void;
}

export default function TaskDetail({ task, users, onClose, onUpdated, onError }: Props) {
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [assigneeId, setAssigneeId] = useState<number | null>(task.assignee_id);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleUpdate = async () => {
    if (status === task.status && assigneeId === task.assignee_id) {
      onClose();
      return;
    }
    setSaving(true);
    try {
      const updateData: any = {};
      if (status !== task.status) updateData.status = status;
      if (assigneeId !== task.assignee_id) updateData.assignee_id = assigneeId;
      await updateTask(task.id, updateData);
      onUpdated();
    } catch (err: any) {
      onError(err.message || 'Ошибка при обновлении задачи');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Удалить задачу?')) return;
    setDeleting(true);
    try {
      await deleteTask(task.id);
      onUpdated();
    } catch (err: any) {
      onError(err.message || 'Ошибка при удалении задачи');
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (d: string) => new Date(d).toLocaleString('ru-RU');

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between">
            <h2 className="text-xl font-semibold text-gray-800 pr-4">{task.title}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
          </div>

          <p className="text-gray-600 text-sm whitespace-pre-wrap">{task.description || 'Без описания'}</p>

          <div className="space-y-1 text-sm text-gray-500">
            <p>Автор заявки: <span className="text-gray-700">{task.requester}</span></p>
            <p>Создано: {formatDate(task.created_at)}</p>
            <p>Обновлено: {formatDate(task.updated_at)}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Статус</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Исполнитель</label>
            <select
              value={assigneeId ?? ''}
              onChange={(e) => setAssigneeId(e.target.value ? Number(e.target.value) : null)}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">Не назначен</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleUpdate}
              disabled={saving}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Сохранение...' : 'Сохранить'}
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-100 disabled:opacity-50 transition-colors"
            >
              {deleting ? 'Удаление...' : 'Удалить'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
