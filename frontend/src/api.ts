export type Status = 'todo' | 'in_progress' | 'done';
export type Task = { id: string; title: string; description: string; status: Status; created_at: string; updated_at: string };
export type TaskInput = { title: string; description: string; status: Status };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { ...init, headers: { 'Content-Type': 'application/json', ...init?.headers } });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error ?? `Request failed (${response.status})`);
  }
  return response.status === 204 ? undefined as T : response.json() as Promise<T>;
}

export const api = {
  list: () => request<Task[]>('/api/tasks'),
  create: (input: TaskInput) => request<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: string, input: Partial<TaskInput>) => request<Task>(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
  delete: (id: string) => request<void>(`/api/tasks/${id}`, { method: 'DELETE' }),
  health: () => request<{ status: string }>('/health'),
  ready: () => request<{ status: string }>('/ready'),
};
