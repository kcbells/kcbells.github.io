import { useMemo, useState } from 'react'
import './tracker-demo.css'

// Interactive demo of the Group Task Tracker (tracker.site.je).
// Sample data only — everything lives in React state and resets on reload.

const ME = 'Kcjoy Asne'
const MEMBERS = [
  { name: ME, role: 'Leader' },
  { name: 'Ana Reyes', role: 'Member' },
  { name: 'Mark Dela Cruz', role: 'Member' },
  { name: 'Jules Tan', role: 'Member' },
]
const COLS = [
  { id: 'todo', label: 'TO DO' },
  { id: 'doing', label: 'DOING' },
  { id: 'done', label: 'DONE' },
]
const NEXT = { todo: 'doing', doing: 'done', done: 'todo' }

const day = (offset) => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + offset)
  return d.toISOString().slice(0, 10)
}
const today = () => day(0)
const fmt = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

const seedTasks = () => [
  { id: 1, title: 'Design the network topology', who: ME, due: day(3), status: 'todo' },
  { id: 2, title: 'Write the subnetting report', who: 'Ana Reyes', due: day(5), status: 'todo' },
  { id: 3, title: 'Configure VLANs on lab switches', who: ME, due: day(1), status: 'doing' },
  { id: 4, title: 'Prepare presentation slides', who: 'Jules Tan', due: day(-1), status: 'doing' },
  { id: 5, title: 'Cable and label lab PCs', who: 'Mark Dela Cruz', due: day(-2), status: 'done' },
]
const seedChat = () => [
  { who: 'Ana Reyes', text: 'Uploaded the draft report 📄', mine: false },
  { who: 'Mark Dela Cruz', text: '@Kcjoy can you check the VLAN config?', mine: false },
  { who: ME, text: 'On it — meeting at 7pm? 🎥', mine: true },
]

const isMissed = (t) => t.status !== 'done' && t.due < today()
const initials = (n) => n.split(' ').map((p) => p[0]).slice(0, 2).join('')

const Icon = {
  logo: <path d="M4 6h2M4 12h2M4 18h2M9 6h11M9 12h11M9 18h11" />,
  home: <path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  tasks: <path d="M5 4h14v16H5zM9 9h6M9 13h6" />,
  members: <path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M17 11a2.5 2.5 0 1 0 0-5M21 20a5 5 0 0 0-4-4.9" />,
  chat: <path d="M4 12a8 8 0 1 1 3.4 6.5L4 20l1.3-3.6A8 8 0 0 1 4 12z" />,
  user: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" />,
}
const Svg = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
)

export default function TrackerDemo({ liveUrl }) {
  const [tasks, setTasks] = useState(seedTasks)
  const [view, setView] = useState('home') // home | members | chat
  const [tab, setTab] = useState('mine') // mine | all | done
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState({ title: '', who: ME, due: day(2) })
  const [dragId, setDragId] = useState(null)
  const [overCol, setOverCol] = useState(null)
  const [chat, setChat] = useState(seedChat)
  const [msg, setMsg] = useState('')

  const visible = useMemo(() => {
    if (tab === 'mine') return tasks.filter((t) => t.who === ME)
    if (tab === 'done') return tasks.filter((t) => t.status === 'done')
    return tasks
  }, [tasks, tab])

  const counts = {
    progress: visible.filter((t) => t.status !== 'done' && !isMissed(t)).length,
    done: visible.filter((t) => t.status === 'done').length,
    missed: visible.filter(isMissed).length,
  }

  const move = (id, status) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, status } : t)))
  const remove = (id) => setTasks((ts) => ts.filter((t) => t.id !== id))

  const addTask = (e) => {
    e.preventDefault()
    if (!draft.title.trim()) return
    setTasks((ts) => [...ts, { id: Date.now(), title: draft.title.trim(), who: draft.who, due: draft.due, status: 'todo' }])
    setDraft({ title: '', who: ME, due: day(2) })
    setAdding(false)
    if (tab === 'done' || (tab === 'mine' && draft.who !== ME)) setTab('all')
  }

  const sendMsg = (e) => {
    e.preventDefault()
    if (!msg.trim()) return
    setChat((c) => [...c, { who: ME, text: msg.trim(), mine: true }])
    setMsg('')
  }

  const reset = () => {
    setTasks(seedTasks())
    setChat(seedChat())
    setTab('mine')
    setView('home')
    setAdding(false)
  }

  return (
    <div className="td-window">
      <div className="td-chrome">
        <span className="td-dots"><i /><i /><i /></span>
        <span className="td-url">tracker.site.je</span>
        <span className="td-badge">Interactive demo</span>
        <button type="button" className="td-reset" onClick={reset}>Reset</button>
        {liveUrl && (
          <a className="td-live" href={liveUrl} target="_blank" rel="noreferrer">
            Open real app ↗
          </a>
        )}
      </div>

      <div className="td">
        <aside className="td-side">
          <div className="td-logo"><Svg d={Icon.logo} size={20} /></div>
          {[
            ['home', 'Home', Icon.home],
            ['tasks', 'Tasks', Icon.tasks],
            ['members', 'Members', Icon.members],
            ['chat', 'Chat', Icon.chat],
          ].map(([id, label, d]) => {
            const target = id === 'tasks' ? 'home' : id
            const on =
              id === 'home' ? view === 'home' && tab !== 'all'
              : id === 'tasks' ? view === 'home' && tab === 'all'
              : view === id
            return (
              <button
                type="button"
                key={id}
                className={`td-nav ${on ? 'on' : ''}`}
                onClick={() => {
                  setView(target)
                  if (id === 'tasks') setTab('all')
                  if (id === 'home') setTab('mine')
                }}
              >
                <span className="td-nav-ic"><Svg d={d} /></span>
                {label}
              </button>
            )
          })}
        </aside>

        <div className="td-main">
          <header className="td-head">
            <button type="button" className="td-round" onClick={() => setView('chat')} aria-label="Open chat">
              <Svg d={Icon.chat} />
            </button>
            <div className="td-title">
              <h5>{view === 'members' ? 'MEMBERS' : view === 'chat' ? 'GROUP CHAT' : 'DASHBOARD'}</h5>
              <span>Networking</span>
            </div>
            <span className="td-avatar" title={ME}><Svg d={Icon.user} /></span>
          </header>

          {view === 'home' && (
            <>
              <p className="td-hello">Hello, {ME}!</p>
              <div className="td-tabs">
                {[
                  ['mine', 'My Tasks'],
                  ['all', 'All Tasks'],
                  ['done', 'Done'],
                ].map(([id, label]) => (
                  <button type="button" key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="td-stats">
                <div><b className="c-prog">{counts.progress}</b><span>In Progress</span></div>
                <div><b className="c-done">{counts.done}</b><span>Done</span></div>
                <div><b className="c-miss">{counts.missed}</b><span>Missed</span></div>
              </div>

              <div className="td-board">
                {COLS.map((col) => {
                  const list = visible.filter((t) => t.status === col.id)
                  return (
                    <section
                      key={col.id}
                      className={`td-col td-${col.id} ${overCol === col.id ? 'over' : ''}`}
                      onDragOver={(e) => {
                        e.preventDefault()
                        setOverCol(col.id)
                      }}
                      onDragLeave={() => setOverCol(null)}
                      onDrop={() => {
                        if (dragId != null) move(dragId, col.id)
                        setDragId(null)
                        setOverCol(null)
                      }}
                    >
                      <h6>{col.label} <em>{list.length}</em></h6>
                      <div className="td-list">
                        {list.length === 0 && <p className="td-empty">No tasks</p>}
                        {list.map((t) => (
                          <article
                            key={t.id}
                            className={`td-task ${isMissed(t) ? 'missed' : ''} ${dragId === t.id ? 'dragging' : ''}`}
                            draggable
                            onDragStart={() => setDragId(t.id)}
                            onDragEnd={() => {
                              setDragId(null)
                              setOverCol(null)
                            }}
                          >
                            <p className="td-task-title">{t.title}</p>
                            <div className="td-task-meta">
                              <span className="td-chip" title={t.who}>{initials(t.who)}</span>
                              <span className={`td-due ${isMissed(t) ? 'late' : ''}`}>
                                {isMissed(t) ? 'Missed · ' : ''}{fmt(t.due)}
                              </span>
                              <button type="button" className="td-del" onClick={() => remove(t.id)} aria-label={`Delete ${t.title}`}>×</button>
                              <button
                                type="button"
                                className="td-move"
                                onClick={() => move(t.id, NEXT[t.status])}
                                aria-label={`Move ${t.title} to ${NEXT[t.status]}`}
                                title={t.status === 'done' ? 'Reopen' : 'Move forward'}
                              >
                                {t.status === 'done' ? '↺' : '→'}
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>
                  )
                })}
              </div>
              <p className="td-hint">Try it: drag a task between columns, tap → to move it, or press + to add one.</p>
            </>
          )}

          {view === 'members' && (
            <ul className="td-members">
              {MEMBERS.map((m) => {
                const mine = tasks.filter((t) => t.who === m.name)
                return (
                  <li key={m.name}>
                    <span className="td-chip big">{initials(m.name)}</span>
                    <div>
                      <strong>{m.name}</strong>
                      <span>{m.role}</span>
                    </div>
                    <em>{mine.filter((t) => t.status === 'done').length}/{mine.length} done</em>
                  </li>
                )
              })}
            </ul>
          )}

          {view === 'chat' && (
            <div className="td-chat">
              <div className="td-msgs">
                {chat.map((c, i) => (
                  <div key={i} className={`td-msg ${c.mine ? 'mine' : ''}`}>
                    {!c.mine && <span className="td-who">{c.who}</span>}
                    <p>{c.text}</p>
                  </div>
                ))}
              </div>
              <form className="td-send" onSubmit={sendMsg}>
                <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Type a message… try @Ana" aria-label="Message" />
                <button type="submit">Send</button>
              </form>
            </div>
          )}

          {adding && (
            <form className="td-modal" onSubmit={addTask}>
              <h6>New task</h6>
              <input
                autoFocus
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="Task title"
                aria-label="Task title"
              />
              <div className="td-row">
                <select value={draft.who} onChange={(e) => setDraft({ ...draft, who: e.target.value })} aria-label="Assign to">
                  {MEMBERS.map((m) => <option key={m.name}>{m.name}</option>)}
                </select>
                <input type="date" value={draft.due} onChange={(e) => setDraft({ ...draft, due: e.target.value })} aria-label="Due date" />
              </div>
              <div className="td-row end">
                <button type="button" className="ghost" onClick={() => setAdding(false)}>Cancel</button>
                <button type="submit">Add task</button>
              </div>
            </form>
          )}

          {view === 'home' && !adding && (
            <button type="button" className="td-fab" onClick={() => setAdding(true)} aria-label="Add task">+</button>
          )}
        </div>
      </div>
    </div>
  )
}
