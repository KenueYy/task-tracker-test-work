const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export type TaskStatus = 'new' | 'in_progress' | 'done' | 'cancelled';

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  requester: string;
  assignee_id: number | null;
  assignee_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskInput {
  title: string;
  description: string;
  requester: string;
  assignee_id?: number | null;
}

export interface UpdateTaskInput {
  status?: TaskStatus;
  assignee_id?: number | null;
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(body.error || 'Request failed', res.status);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export function getUsers(): Promise<User[]> {
  return request<User[]>('/api/users');
}

export function getTasks(status?: TaskStatus | ''): Promise<Task[]> {
  const params = status ? `?status=${status}` : '';
  return request<Task[]>(`/api/tasks${params}`);
}

export function getTask(id: number): Promise<Task> {
  return request<Task>(`/api/tasks/${id}`);
}

export function createTask(input: CreateTaskInput): Promise<Task> {
  return request<Task>('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateTask(id: number, input: UpdateTaskInput): Promise<Task> {
  return request<Task>(`/api/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteTask(id: number): Promise<void> {
  return request<void>(`/api/tasks/${id}`, { method: 'DELETE' });
}

export { ApiError };
