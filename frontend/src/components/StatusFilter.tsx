'use client';

import { TaskStatus } from '@/lib/api';

const STATUS_LABELS: Record<string, string> = {
  '': 'Все',
  new: 'Новые',
  in_progress: 'В работе',
  done: 'Готово',
  cancelled: 'Отменено',
};

interface Props {
  current: TaskStatus | '';
  onChange: (status: TaskStatus | '') => void;
}

export default function StatusFilter({ current, onChange }: Props) {
  return (
    <div className="flex gap-2 flex-wrap">
      {Object.entries(STATUS_LABELS).map(([value, label]) => (
        <button
          key={value}
          onClick={() => onChange(value as TaskStatus | '')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            current === value
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-600 border hover:bg-gray-50'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
