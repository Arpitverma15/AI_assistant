import { useEffect, useState } from 'react'
import { X, Check } from 'lucide-react'
import PageShell from '../components/shared/PageShell.jsx'
import { getTasks, createTask, updateTask, deleteTask } from '../api'

export default function TasksPage() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [newTitle, setNewTitle] = useState('')
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    setLoading(true)
    getTasks()
      .then((res) => setTasks(res.data?.tasks || res.data || []))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false))
  }, [])

  const handleAdd = async () => {
    const title = newTitle.trim()
    if (!title) return
    setAdding(true)
    try {
      const res = await createTask(title)
      const task = res.data?.task || res.data
      setTasks((prev) => [...prev, task])
      setNewTitle('')
    } catch {
      // no-op
    } finally {
      setAdding(false)
    }
  }

  const handleToggle = async (task) => {
    const id = task._id || task.id
    const completed = !task.completed
    setTasks((prev) => prev.map((t) => ((t._id || t.id) === id ? { ...t, completed } : t)))
    try {
      await updateTask(id, { completed })
    } catch {
      setTasks((prev) => prev.map((t) => ((t._id || t.id) === id ? { ...t, completed: !completed } : t)))
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteTask(id)
      setTasks((prev) => prev.filter((t) => (t._id || t.id) !== id))
    } catch {
      // no-op
    }
  }

  return (
    <PageShell title="Tasks" subtitle="Keep track of what needs studying">
      <div style={{ display: 'flex', gap: 10, marginBottom: 26, maxWidth: 480 }}>
        <input
          placeholder="Add a new task…"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          style={{
            flex: 1,
            border: 'none',
            borderBottom: '1px solid var(--border)',
            background: 'transparent',
            padding: '10px 2px',
            fontSize: 14,
            color: 'var(--text-primary)',
            outline: 'none',
          }}
        />
        <button className="btn-primary" onClick={handleAdd} disabled={adding || !newTitle.trim()}>
          Add
        </button>
      </div>

      <div style={{ border: '1px solid var(--border)', borderRadius: 3 }}>
        {loading && (
          <div style={{ padding: '24px 20px', color: 'var(--text-muted)', fontSize: 14 }}>Loading tasks…</div>
        )}
        {!loading && tasks.length === 0 && (
          <div style={{ padding: '24px 20px', color: 'var(--text-muted)', fontSize: 14, textAlign: 'center' }}>
            No tasks yet. Add one above.
          </div>
        )}
        {!loading &&
          tasks.map((task, i) => {
            const id = task._id || task.id
            return (
              <div
                key={id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '14px 18px',
                  borderBottom: i === tasks.length - 1 ? 'none' : '1px solid var(--row-divider)',
                }}
              >
                <button
                  onClick={() => handleToggle(task)}
                  style={{
                    width: 18,
                    height: 18,
                    minWidth: 18,
                    borderRadius: 2,
                    border: `1px solid ${task.completed ? 'var(--active)' : 'var(--border)'}`,
                    background: task.completed ? 'var(--active)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 0,
                  }}
                >
                  {task.completed && <Check size={12} color="var(--bg-page)" strokeWidth={3} />}
                </button>
                <div
                  style={{
                    flex: 1,
                    fontSize: 14,
                    color: task.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                    textDecoration: task.completed ? 'line-through' : 'none',
                  }}
                >
                  {task.title}
                </div>
                <button
                  onClick={() => handleDelete(id)}
                  className="task-delete"
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', display: 'flex', padding: 4 }}
                >
                  <X size={15} />
                </button>
              </div>
            )
          })}
      </div>
      <style>{`.task-delete:hover { color: var(--danger) !important; }`}</style>
    </PageShell>
  )
}
