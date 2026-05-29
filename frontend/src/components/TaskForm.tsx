'use client';

import { useState, useEffect } from 'react';
import { User, createTask, CreateTaskInput } from '@/lib/api';

interface Props {
  users: User[];
  onCreated: () => void;
  onError: (msg: string) => void;
}

export default function TaskForm({ users, onCreated, onError }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requester, setRequester] = useState('');
  const [assigneeId, setAssigneeId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !requester.trim()) {
      onError('Заполните обязательные поля: название и автор заявки');
      return;
    }

    setSubmitting(true);
    try {
      await createTask({
        title: title.trim(),
        description: description.trim(),
        requester: requester.trim(),
        assignee_id: assigneeId,
      });
      setTitle('');
      setDescription('');
      setRequester('');
      setAssigneeId(null);
      onCreated();
    } catch (err: any) {
      onError(err.message || 'Ошибка при создании задачи');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-6 space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Новая задача</h2>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">Название *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Краткое описание задачи"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">Описание</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={2}
          placeholder="Подробности задачи"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Автор заявки *</label>
          <input
            type="text"
            value={requester}
            onChange={(e) => setRequester(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Имя автора"
          />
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
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {submitting ? 'Создание...' : 'Создать задачу'}
      </button>
    </form>
  );
}
