import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api, type Status, type Task, type TaskInput } from './api';

const empty: TaskInput = { title: '', description: '', status: 'todo' };
const labels: Record<Status, string> = { todo: 'To do', in_progress: 'In progress', done: 'Done' };

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [form, setForm] = useState<TaskInput>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [dbStatus, setDbStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  const refresh = useCallback(async () => {
    try { setTasks(await api.list()); setError(''); }
    catch (e) { setError((e as Error).message); }
  }, []);
  const check = useCallback(async () => {
    setApiStatus(await api.health().then(() => 'online' as const).catch(() => 'offline' as const));
    setDbStatus(await api.ready().then(() => 'online' as const).catch(() => 'offline' as const));
  }, []);
  useEffect(() => { void refresh(); void check(); const timer = window.setInterval(() => { void check(); }, 15000); return () => window.clearInterval(timer); }, [refresh, check]);

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      if (editing) await api.update(editing, form);
      else await api.create(form);
      setForm(empty); setEditing(null); await refresh();
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  async function remove(task: Task) {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    try { await api.delete(task.id); await refresh(); }
    catch (e) { setError((e as Error).message); }
  }
  function edit(task: Task) {
    setEditing(task.id); setForm({ title: task.title, description: task.description, status: task.status });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return <div className="shell">
    <aside className="sidebar"><div className="brand"><span className="brand-icon">✓</span> taskboard<span className="brand-dot">.</span></div><div className="side-label">WORKSPACE</div><div className="side-link active">▦ <span>Overview</span></div><div className="side-link">◫ <span>All tasks</span></div><div className="sidebar-bottom">Three-tier application<br /><small>Phase 1 · Local development</small></div></aside>
    <main className="main"><header className="topbar"><div><div className="eyebrow">WORKSPACE / OVERVIEW</div><h1>Task dashboard</h1><p>Keep the work moving, one task at a time.</p></div><div className="avatar">TB</div></header>
      <section className="status-row"><div className="status-card"><span className={`status-dot ${apiStatus}`} /><div><strong>API server</strong><small>{apiStatus}</small></div></div><div className="status-card"><span className={`status-dot ${dbStatus}`} /><div><strong>Database</strong><small>{dbStatus}</small></div></div><div className="status-card total"><span className="total-number">{tasks.length}</span><div><strong>Total tasks</strong><small>across all stages</small></div></div></section>
      {error && <div className="error" role="alert">{error}</div>}
      <div className="content-grid"><section className="panel form-panel"><div className="panel-heading"><div><span className="section-kicker">TASK EDITOR</span><h2>{editing ? 'Edit task' : 'Create a task'}</h2></div><span className="panel-icon">＋</span></div><form onSubmit={submit}><label htmlFor="title">Task title</label><input id="title" value={form.title} maxLength={200} required placeholder="What needs to be done?" onChange={e => setForm({ ...form, title: e.target.value })} /><label htmlFor="description">Description</label><textarea id="description" value={form.description} maxLength={5000} rows={4} placeholder="Add a little more context..." onChange={e => setForm({ ...form, description: e.target.value })} /><label htmlFor="status">Status</label><select id="status" value={form.status} onChange={e => setForm({ ...form, status: e.target.value as Status })}>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><button className="primary" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create task'} <span>→</span></button>{editing && <button type="button" className="cancel" onClick={() => { setEditing(null); setForm(empty); }}>Cancel editing</button>}</form></section>
        <section className="panel tasks-panel"><div className="panel-heading"><div><span className="section-kicker">YOUR WORK</span><h2>All tasks <span className="count">{tasks.length}</span></h2></div><button className="refresh" onClick={() => void refresh()} aria-label="Refresh tasks">↻</button></div><div className="task-list">{tasks.length === 0 ? <div className="empty"><span>☰</span><strong>No tasks yet</strong><p>Create your first task to get started.</p></div> : tasks.map(task => <article className="task" key={task.id}><div className="task-top"><span className={`badge ${task.status}`}>{labels[task.status]}</span><span className="task-date">{new Date(task.created_at).toLocaleDateString()}</span></div><h3>{task.title}</h3>{task.description && <p>{task.description}</p>}<div className="task-actions"><button onClick={() => edit(task)}>Edit</button><button className="delete" onClick={() => void remove(task)}>Delete</button></div></article>)}</div></section></div>
    </main></div>;
}
