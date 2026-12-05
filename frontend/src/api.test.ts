import { afterEach, expect, it, vi } from 'vitest';
import { api } from './api';

afterEach(() => vi.unstubAllGlobals());

it('sends create and update requests with JSON', async () => {
  const fetch = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ id: 'one' }) });
  vi.stubGlobal('fetch', fetch);
  await api.create({ title: 'Example', description: '', status: 'todo' });
  await api.update('one', { status: 'done' });
  expect(fetch.mock.calls[0][0]).toBe('/api/tasks');
  expect(fetch.mock.calls[0][1].method).toBe('POST');
  expect(fetch.mock.calls[1][0]).toBe('/api/tasks/one');
  expect(fetch.mock.calls[1][1].method).toBe('PATCH');
});
