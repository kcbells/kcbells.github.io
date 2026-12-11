import { useEffect, useMemo, useState } from 'react'
import './lms-demo.css'
import {
  SUBJECTS, SECTIONS, STUDENTS, YOU, BANK, TYPE_LABEL,
  seedQuizzes, seedScores, seedTodos, seedAnnouncements,
  DEMO_ACCOUNTS, DEPARTMENTS, ROLES, ROLE_LABEL, PERMISSIONS, seedMatrix, seedUsers, IMPORT_BATCH,
} from './lmsData.js'

// Interactive demo of the CITE LMS capstone (Phinmaed Learning).
// Runs entirely in the browser on sample data; nothing is sent anywhere.

const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const subj = (id) => SUBJECTS.find((s) => s.id === id)
const maxPoints = (quiz) => quiz.questions.reduce((n, q) => n + Number(q.points || 0), 0)
const isCorrect = (q, given) => {
  if (given == null || given === '') return false
  if (q.type === 'fib') {
    const g = String(given).trim().toLowerCase()
    return [q.answer, ...(q.alt || [])].some((a) => a.toLowerCase() === g)
  }
  return given === q.answer
}

const ICONS = {
  home: <path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  ai: <path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />,
  grade: <path d="M4 4h16v16H4zM4 10h16M10 4v16" />,
  quiz: <path d="M9 4h6l1 2h3v14H5V6h3zM9 12l2 2 4-4" />,
  users: <path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M17 11a2.5 2.5 0 1 0 0-5M21 20a5 5 0 0 0-4-4.9" />,
  shield: <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6zM9 12l2 2 4-4" />,
  building: <path d="M4 21V5l8-3 8 3v16M9 21v-5h6v5M8 8h2M14 8h2M8 12h2M14 12h2" />,
  logout: <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />,
}
const Ic = ({ d }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)

const STEPS = ['Configure', 'Content', 'Settings', 'Review']

const NAV = {
  admin: [
    ['a-dash', 'Dashboard', ICONS.home],
    ['a-users', 'Users', ICONS.users],
    ['a-rbac', 'Roles & Permissions', ICONS.shield],
    ['a-depts', 'Departments', ICONS.building],
  ],
  instructor: [
    ['home', 'Home', ICONS.home],
    ['ai', 'AI Quiz Generator', ICONS.ai],
    ['grades', 'Gradebook', ICONS.grade],
  ],
  student: [['take', 'My Quizzes', ICONS.quiz]],
}
const HOME_VIEW = { admin: 'a-dash', instructor: 'home', student: 'take' }
const TITLES = {
  'a-dash': 'Admin Dashboard', 'a-users': 'User Management', 'a-rbac': 'Roles & Permissions', 'a-depts': 'Departments & Programs',
  home: 'Dashboard', ai: 'AI Quiz Generator', grades: 'Gradebook', take: 'My Quizzes',
}

export default function LmsDemo({ liveUrl }) {
  const [session, setSession] = useState(null) // null = login screen
  const [view, setView] = useState('home')
  const [users, setUsers] = useState(seedUsers)
  const [matrix, setMatrix] = useState(seedMatrix)
  const [depts, setDepts] = useState(() => DEPARTMENTS.map((d) => ({ ...d, programs: [...d.programs] })))
  const [activity, setActivity] = useState([{ id: 1, text: 'Semester “1st Semester 2026–2027” activated', when: 'Today' }])
  const [quizzes, setQuizzes] = useState(seedQuizzes)
  const [scores, setScores] = useState(seedScores)
  const [todos, setTodos] = useState(seedTodos)
  const [posts, setPosts] = useState(seedAnnouncements)
  const [toast, setToast] = useState('')
  const [preset, setPreset] = useState(null) // subject chosen from a class card
  const [takeId, setTakeId] = useState(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const reset = () => {
    setSession(null); setView('home'); setQuizzes(seedQuizzes()); setScores(seedScores()); setTodos(seedTodos())
    setPosts(seedAnnouncements()); setPreset(null); setTakeId(null)
    setUsers(seedUsers()); setMatrix(seedMatrix()); setDepts(DEPARTMENTS.map((d) => ({ ...d, programs: [...d.programs] })))
    setActivity([{ id: 1, text: 'Semester “1st Semester 2026–2027” activated', when: 'Today' }])
    setToast('Demo reset')
  }

  const login = (account) => {
    setSession(account)
    setView(HOME_VIEW[account.role])
    setTakeId(null)
    setToast(`Signed in as ${account.name}`)
  }
  const switchTo = (role, nextView, extra) => {
    const acct = DEMO_ACCOUNTS.find((a) => a.role === role)
    setSession(acct)
    setView(nextView || HOME_VIEW[role])
    if (extra) extra()
  }
  const log = (text) => setActivity((a) => [{ id: Date.now() + Math.random(), text, when: 'Just now' }, ...a].slice(0, 6))

  const publish = (quiz) => {
    setQuizzes((qs) => [...qs, quiz])
    setScores((s) => ({ ...s, [quiz.id]: {} }))
    setToast(`“${quiz.title}” published to students`)
  }

  const role = session?.role
  const initials = session ? session.name.split(' ').map((p) => p[0]).join('') : ''

  return (
    <div className="ld-window">
      <div className="ld-chrome">
        <span className="ld-dots"><i /><i /><i /></span>
        <span className="ld-url">cit.boats</span>
        <span className="ld-badge">Interactive demo</span>
        <button type="button" className="ld-chip-btn" onClick={reset}>Reset</button>
        {liveUrl && <a className="ld-chip-btn ld-live" href={liveUrl} target="_blank" rel="noreferrer">Open real system ↗</a>}
      </div>

      {!session && (
        <div className="ld ld-login-wrap">
          <Login onLogin={login} />
          {toast && <div className="ld-toast" role="status">{toast}</div>}
        </div>
      )}

      {session && (
      <div className="ld">
        <aside className="ld-side">
          <div className="ld-brand">
            <span className="ld-seal">C</span>
            <div><strong>Phinmaed</strong><span>Learning · CITE</span></div>
          </div>
          <p className="ld-side-label">{ROLE_LABEL[role]}</p>
          {NAV[role].map(([id, label, d]) => (
            <button type="button" key={id} className={`ld-nav ${view === id ? 'on' : ''}`} onClick={() => { setView(id); setTakeId(null) }}>
              <Ic d={d} /> <span>{label}</span>
            </button>
          ))}
          <button type="button" className="ld-nav ld-logout" onClick={() => { setSession(null); setToast('Signed out') }}>
            <Ic d={ICONS.logout} /> <span>Log out</span>
          </button>
        </aside>

        <div className="ld-main">
          <header className="ld-top">
            <h5>{TITLES[view]}</h5>
            <span className="ld-user"><b>{initials}</b><span className="ld-user-name">{session.name}<em>{session.id}</em></span></span>
          </header>

          <div className="ld-body">
            {view === 'a-dash' && <AdminDash users={users} depts={depts} quizzes={quizzes} activity={activity} go={setView} />}
            {view === 'a-users' && <AdminUsers users={users} setUsers={setUsers} depts={depts} log={log} setToast={setToast} />}
            {view === 'a-rbac' && <AdminRbac matrix={matrix} setMatrix={setMatrix} log={log} />}
            {view === 'a-depts' && <AdminDepts depts={depts} setDepts={setDepts} users={users} log={log} setToast={setToast} />}
            {view === 'home' && (
              <Home
                todos={todos} setTodos={setTodos} posts={posts} setPosts={setPosts}
                onQuiz={(sid) => { setPreset(sid); setView('ai') }}
                onGrades={() => setView('grades')}
              />
            )}
            {view === 'ai' && (
              <AiQuiz
                key={preset || 'none'}
                preset={preset}
                onPublish={publish}
                onTake={(id) => switchTo('student', 'take', () => setTakeId(id))}
                onGrades={() => setView('grades')}
              />
            )}
            {view === 'grades' && <Gradebook quizzes={quizzes} scores={scores} setScores={setScores} setToast={setToast} />}
            {view === 'take' && (
              <TakeQuiz
                quizzes={quizzes} takeId={takeId} setTakeId={setTakeId}
                onSubmit={(qid, score) => {
                  setScores((s) => ({ ...s, [qid]: { ...(s[qid] || {}), [YOU]: score } }))
                  setToast('Submitted — your instructor can see it in the Gradebook')
                }}
                onGrades={() => switchTo('instructor', 'grades')}
              />
            )}
          </div>
          {toast && <div className="ld-toast" role="status">{toast}</div>}
        </div>
      </div>
      )}
    </div>
  )
}

/* ───────── Login ───────── */
function Login({ onLogin }) {
  const [id, setId] = useState('')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [err, setErr] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const acct = DEMO_ACCOUNTS.find((a) => a.id.toLowerCase() === id.trim().toLowerCase() && a.password === pw)
    if (!acct) { setErr('Invalid ID number or password.'); return }
    setErr('')
    onLogin(acct)
  }

  return (
    <div className="ld-login">
      <span className="ld-circle c1" /><span className="ld-circle c2" /><span className="ld-circle c3" />
      <form className="ld-login-card" onSubmit={submit}>
        <span className="ld-seal big">C</span>
        <h5>Welcome back</h5>
        <p className="ld-muted">Sign in to Phinmaed Learning</p>
        <label className={`ld-field ${err ? 'err' : ''}`}>ID Number
          <input value={id} onChange={(e) => { setId(e.target.value); setErr('') }} placeholder="e.g. DEMO-ADMIN" autoComplete="off" />
        </label>
        <label className={`ld-field ${err ? 'err' : ''}`}>Password
          <span className="ld-pw">
            <input type={show ? 'text' : 'password'} value={pw} onChange={(e) => { setPw(e.target.value); setErr('') }} placeholder="Password" autoComplete="off" />
            <button type="button" onClick={() => setShow((s) => !s)}>{show ? 'Hide' : 'Show'}</button>
          </span>
        </label>
        {err && <p className="ld-error">{err}</p>}
        <button type="submit" className="ld-btn wide">Sign in</button>

        <div className="ld-demo-accts">
          <p>Demo accounts <span>(password: demo1234)</span></p>
          <div>
            {DEMO_ACCOUNTS.map((a) => (
              <button type="button" key={a.id} className={a.role === 'admin' ? 'primary' : ''} onClick={() => { setId(a.id); setPw(a.password); setErr('') }}>
                {ROLE_LABEL[a.role]}
              </button>
            ))}
          </div>
          <small>Demo-only logins. They don’t exist on the real system.</small>
        </div>
      </form>
    </div>
  )
}

/* ───────── Admin: dashboard ───────── */
function AdminDash({ users, depts, quizzes, activity, go }) {
  const count = (r) => users.filter((u) => u.role === r).length
  const stats = [
    ['Total Users', users.length, 'a-users'],
    ['Students', count('student'), 'a-users'],
    ['Instructors', count('instructor'), 'a-users'],
    ['Departments', depts.length, 'a-depts'],
    ['Programs', depts.reduce((n, d) => n + d.programs.length, 0), 'a-depts'],
    ['Published Quizzes', quizzes.length, null],
  ]
  return (
    <div className="ld-admin">
      <p className="ld-greet">Welcome, Admin! 🛡️</p>
      <div className="ld-stats">
        {stats.map(([label, n, to]) => (
          <button type="button" key={label} className="ld-stat" onClick={() => to && go(to)} disabled={!to}>
            <b>{n}</b><span>{label}</span>
          </button>
        ))}
      </div>
      <div className="ld-two">
        <section className="ld-box">
          <h6>Users by role</h6>
          <ul className="ld-bars">
            {ROLES.map((r) => {
              const n = count(r)
              return (
                <li key={r}>
                  <span>{ROLE_LABEL[r]}</span>
                  <i><em style={{ width: `${users.length ? (n / users.length) * 100 : 0}%` }} /></i>
                  <b>{n}</b>
                </li>
              )
            })}
          </ul>
        </section>
        <section className="ld-box">
          <h6>Recent activity</h6>
          <ul className="ld-posts">
            {activity.map((a) => <li key={a.id}><p>{a.text}</p><span>{a.when}</span></li>)}
          </ul>
        </section>
      </div>
      <div className="ld-row ld-quick">
        <button type="button" className="ld-btn sm" onClick={() => go('a-users')}>+ Add user</button>
        <button type="button" className="ld-btn ghost sm" onClick={() => go('a-rbac')}>Edit permissions</button>
        <button type="button" className="ld-btn ghost sm" onClick={() => go('a-depts')}>Manage programs</button>
      </div>
    </div>
  )
}

/* ───────── Admin: users ───────── */
function AdminUsers({ users, setUsers, depts, log, setToast }) {
  const [q, setQ] = useState('')
  const [roleF, setRoleF] = useState('all')
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ name: '', role: 'student', dept: 'CITE' })
  const [formErr, setFormErr] = useState(false)
  const [imported, setImported] = useState(false)

  const shown = users.filter((u) =>
    (roleF === 'all' || u.role === roleF) &&
    (u.name.toLowerCase().includes(q.toLowerCase()) || u.id.toLowerCase().includes(q.toLowerCase())))

  const nextId = (role) => {
    const prefix = { admin: 'ADM', dean: 'DEAN', program_head: 'PH', instructor: 'INS' }[role]
    if (!prefix) return `2026-${String(Math.floor(Math.random() * 90000) + 10000)}`
    const n = users.filter((u) => u.id.startsWith(prefix)).length + 1
    return `${prefix}-${String(n + 40).padStart(3, '0')}`
  }

  const add = (e) => {
    e.preventDefault()
    if (!form.name.trim()) { setFormErr(true); return }
    const u = { id: nextId(form.role), name: form.name.trim(), role: form.role, dept: form.dept, active: true }
    setUsers((us) => [u, ...us])
    log(`Added ${ROLE_LABEL[u.role].toLowerCase()} ${u.name} (${u.id})`)
    setToast(`${u.name} added`)
    setForm({ name: '', role: 'student', dept: 'CITE' }); setAdding(false); setFormErr(false)
  }

  const importList = () => {
    const batch = IMPORT_BATCH.map((name, i) => ({ id: `2026-${String(10450 + i)}`, name, role: 'student', dept: 'CITE', active: true }))
    setUsers((us) => [...batch, ...us])
    setImported(true)
    log(`Imported ${batch.length} students from class-list.xlsx`)
    setToast(`${batch.length} students imported from class-list.xlsx`)
  }

  const update = (id, patch, msg) => {
    setUsers((us) => us.map((u) => (u.id === id ? { ...u, ...patch } : u)))
    if (msg) log(msg)
  }

  return (
    <div className="ld-users">
      <div className="ld-row between">
        <div className="ld-row">
          <input className="ld-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or ID…" aria-label="Search users" />
          <select className="ld-search" value={roleF} onChange={(e) => setRoleF(e.target.value)} aria-label="Filter by role">
            <option value="all">All roles</option>
            {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </select>
        </div>
        <div className="ld-row">
          <button type="button" className="ld-btn ghost sm" disabled={imported} onClick={importList}>⬆ Import class list</button>
          <button type="button" className="ld-btn sm" onClick={() => setAdding((a) => !a)}>{adding ? 'Close' : '+ Add user'}</button>
        </div>
      </div>

      {adding && (
        <form className="ld-addform" onSubmit={add}>
          <label className={`ld-field ${formErr ? 'err' : ''}`}>Full name
            <input autoFocus value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); setFormErr(false) }} placeholder="e.g. Juan Dela Cruz" />
          </label>
          <label className="ld-field">Role
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
            </select>
          </label>
          <label className="ld-field">Department
            <select value={form.dept} onChange={(e) => setForm({ ...form, dept: e.target.value })}>
              {depts.map((d) => <option key={d.code} value={d.code}>{d.code}</option>)}
            </select>
          </label>
          <button type="submit" className="ld-btn">Create account</button>
        </form>
      )}

      <div className="ld-table-wrap">
        <table className="ld-table">
          <thead><tr><th>ID Number</th><th>Name</th><th>Role</th><th>Dept</th><th>Status</th><th /></tr></thead>
          <tbody>
            {shown.map((u) => (
              <tr key={u.id} className={u.active ? '' : 'inactive'}>
                <td><code>{u.id}</code></td>
                <td>{u.name}</td>
                <td>
                  <select className="ld-cell-select" value={u.role} aria-label={`Role for ${u.name}`}
                    onChange={(e) => update(u.id, { role: e.target.value }, `Changed ${u.name}’s role to ${ROLE_LABEL[e.target.value]}`)}>
                    {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                  </select>
                </td>
                <td>{u.dept}</td>
                <td>
                  <button type="button" className={`ld-status ${u.active ? 'on' : ''}`}
                    onClick={() => update(u.id, { active: !u.active }, `${u.active ? 'Deactivated' : 'Activated'} ${u.name}`)}>
                    {u.active ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td>
                  <button type="button" className="ld-x" aria-label={`Delete ${u.name}`}
                    onClick={() => { setUsers((us) => us.filter((x) => x.id !== u.id)); log(`Deleted ${u.name}`) }}>×</button>
                </td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={6} className="ld-muted">No users match.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="ld-muted ld-foot">{users.length} users · {users.filter((u) => u.active).length} active</p>
    </div>
  )
}

/* ───────── Admin: roles & permissions ───────── */
function AdminRbac({ matrix, setMatrix, log }) {
  const toggle = (role, perm) => {
    if (role === 'admin') return
    setMatrix((m) => ({ ...m, [role]: { ...m[role], [perm]: !m[role][perm] } }))
    log(`${matrix[role][perm] ? 'Removed' : 'Granted'} “${perm}” ${matrix[role][perm] ? 'from' : 'to'} ${ROLE_LABEL[role]}`)
  }
  return (
    <div className="ld-rbac">
      <p className="ld-muted">Each role only sees what it’s allowed to. Click a cell to grant or remove a permission. Admin always has full access.</p>
      <div className="ld-table-wrap">
        <table className="ld-table ld-matrix">
          <thead>
            <tr><th>Permission</th>{ROLES.map((r) => <th key={r}>{ROLE_LABEL[r]}</th>)}</tr>
          </thead>
          <tbody>
            {PERMISSIONS.map(([p, label]) => (
              <tr key={p}>
                <td><b>{label}</b><code>{p}</code></td>
                {ROLES.map((r) => (
                  <td key={r}>
                    <button type="button" className={`ld-perm ${matrix[r][p] ? 'on' : ''} ${r === 'admin' ? 'locked' : ''}`}
                      onClick={() => toggle(r, p)} aria-pressed={matrix[r][p]} aria-label={`${label} for ${ROLE_LABEL[r]}`}>
                      {matrix[r][p] ? '✓' : ''}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ───────── Admin: departments & programs ───────── */
function AdminDepts({ depts, setDepts, users, log, setToast }) {
  const [open, setOpen] = useState('CITE')
  const [prog, setProg] = useState('')
  const addProgram = (code) => {
    const p = prog.trim().toUpperCase()
    if (!p) return
    const d = depts.find((x) => x.code === code)
    if (d.programs.includes(p)) { setToast(`${p} already exists in ${code}`); return }
    setDepts((ds) => ds.map((x) => (x.code === code ? { ...x, programs: [...x.programs, p] } : x)))
    log(`Added program ${p} to ${code}`)
    setProg('')
  }
  return (
    <div className="ld-depts">
      {depts.map((d) => {
        const people = users.filter((u) => u.dept === d.code).length
        const isOpen = open === d.code
        return (
          <section key={d.code} className={`ld-dept ${isOpen ? 'open' : ''}`}>
            <button type="button" className="ld-dept-head" onClick={() => setOpen(isOpen ? null : d.code)} aria-expanded={isOpen}>
              <span className="ld-dept-code">{d.code}</span>
              <span className="ld-dept-name">{d.name}</span>
              <em>{d.programs.length} programs · {people} users</em>
              <b>{isOpen ? '−' : '+'}</b>
            </button>
            {isOpen && (
              <div className="ld-dept-body">
                <div className="ld-progs">
                  {d.programs.map((p) => (
                    <span key={p} className="ld-prog">
                      {p}
                      <button type="button" aria-label={`Remove ${p}`} onClick={() => {
                        setDepts((ds) => ds.map((x) => (x.code === d.code ? { ...x, programs: x.programs.filter((y) => y !== p) } : x)))
                        log(`Removed program ${p} from ${d.code}`)
                      }}>×</button>
                    </span>
                  ))}
                </div>
                <form className="ld-post" onSubmit={(e) => { e.preventDefault(); addProgram(d.code) }}>
                  <input value={prog} onChange={(e) => setProg(e.target.value)} placeholder="New program code, e.g. BSCS" aria-label="New program code" />
                  <button type="submit" className="ld-btn sm">Add program</button>
                </form>
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}

/* ───────── Home ───────── */
function Home({ todos, setTodos, posts, setPosts, onQuiz, onGrades }) {
  const [draft, setDraft] = useState('')
  return (
    <div className="ld-home">
      <p className="ld-greet">Good day, Instructor! 👋</p>
      <div className="ld-info">
        <div><span>Department</span><b>CITE</b></div>
        <div><span>Academic Year</span><b>2026 – 2027</b></div>
        <div><span>Current Semester</span><b>1st Semester</b></div>
      </div>

      <div className="ld-sec-head"><h6>My Classes</h6><button type="button" className="ld-link" onClick={onGrades}>View gradebook</button></div>
      <div className="ld-classes">
        {SUBJECTS.map((s) => (
          <article key={s.id} className="ld-class">
            <div className="ld-class-top"><span>{s.code}</span><em>{s.section}</em></div>
            <h6>{s.name}</h6>
            <p>{s.students} students · {s.lesson}</p>
            {BANK[s.id]
              ? <button type="button" className="ld-btn sm" onClick={() => onQuiz(s.id)}>✨ Create AI quiz</button>
              : <span className="ld-muted">No quiz bank in demo</span>}
          </article>
        ))}
      </div>

      <div className="ld-two">
        <section className="ld-box">
          <h6>My To-Do</h6>
          <ul className="ld-todo">
            {todos.map((t) => (
              <li key={t.id}>
                <label className={t.done ? 'done' : ''}>
                  <input type="checkbox" checked={t.done} onChange={() => setTodos((ts) => ts.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} />
                  {t.text}
                </label>
              </li>
            ))}
          </ul>
        </section>
        <section className="ld-box">
          <h6>Announcement</h6>
          <form className="ld-post" onSubmit={(e) => {
            e.preventDefault()
            if (!draft.trim()) return
            setPosts((p) => [{ id: Date.now(), text: draft.trim(), when: 'Just now' }, ...p])
            setDraft('')
          }}>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write an announcement…" aria-label="Announcement" />
            <button type="submit" className="ld-btn sm">Post</button>
          </form>
          <ul className="ld-posts">
            {posts.map((p) => <li key={p.id}><p>{p.text}</p><span>{p.when}</span></li>)}
          </ul>
        </section>
      </div>
    </div>
  )
}

/* ───────── AI Quiz Generator ───────── */
function AiQuiz({ preset, onPublish, onTake, onGrades }) {
  const [step, setStep] = useState(0)
  const [cfg, setCfg] = useState({ type: 'Quiz', subject: preset || '', title: '', section: 'All sections' })
  const [errors, setErrors] = useState({})
  const [useLesson, setUseLesson] = useState(true)
  const [pasted, setPasted] = useState('')
  const [counts, setCounts] = useState({ mc: 3, tf: 3, fib: 2, difficulty: 'Medium' })
  const [busy, setBusy] = useState(false)
  const [questions, setQuestions] = useState([])
  const [page, setPage] = useState(0)
  const [published, setPublished] = useState(null)

  const bank = BANK[cfg.subject]
  const total = counts.mc + counts.tf + counts.fib
  const types = useMemo(() => ['mc', 'tf', 'fib'].filter((t) => questions.some((q) => q.type === t)), [questions])
  const curType = types[Math.min(page, types.length - 1)]

  const next = () => {
    if (step === 0) {
      const e = { subject: !cfg.subject, title: !cfg.title.trim() }
      setErrors(e)
      if (e.subject || e.title) return
    }
    if (step === 1 && !useLesson && pasted.trim().split(/\s+/).length < 5) {
      setErrors({ pasted: true })
      return
    }
    setErrors({})
    setStep((s) => s + 1)
  }

  const generate = () => {
    if (total === 0) return
    setBusy(true)
    setTimeout(() => {
      const pick = (t) => shuffle(bank[t]).slice(0, counts[t]).map((q) => ({ ...q, type: t, points: t === 'fib' ? 2 : 1, uid: Math.random().toString(36).slice(2) }))
      setQuestions([...pick('mc'), ...pick('tf'), ...pick('fib')])
      setPage(0)
      setBusy(false)
      setStep(3)
    }, 1400)
  }

  const doPublish = (now) => {
    const quiz = { id: 'q-' + Date.now(), title: cfg.title.trim(), subject: cfg.subject, questions }
    if (now) onPublish(quiz)
    setPublished({ quiz, now })
  }

  if (published) {
    return (
      <div className="ld-done">
        <div className="ld-done-ic">✓</div>
        <h6>{published.now ? 'Quiz published!' : 'Saved as draft'}</h6>
        <p>“{published.quiz.title}” · {published.quiz.questions.length} questions · {maxPoints(published.quiz)} points</p>
        <div className="ld-row center">
          {published.now && <button type="button" className="ld-btn" onClick={() => onTake(published.quiz.id)}>Take it as a student →</button>}
          <button type="button" className="ld-btn ghost" onClick={onGrades}>View gradebook</button>
          <button type="button" className="ld-btn ghost" onClick={() => { setPublished(null); setStep(0); setQuestions([]); setCfg({ ...cfg, title: '' }) }}>Create another</button>
        </div>
      </div>
    )
  }

  return (
    <div className="ld-ai">
      <ol className="ld-stepper">
        {STEPS.map((s, i) => (
          <li key={s} className={i === step ? 'on' : i < step ? 'past' : ''}><b>{i + 1}</b>{s}</li>
        ))}
      </ol>

      <div className="ld-panel">
        {step === 0 && (
          <>
            <h6>Quiz Configuration</h6>
            <p className="ld-muted">Set up the basic details for your AI-generated quiz</p>
            <label className="ld-field">Quiz Type
              <select value={cfg.type} onChange={(e) => setCfg({ ...cfg, type: e.target.value })}>
                <option>Quiz</option><option>Exam</option><option>Assignment</option>
              </select>
            </label>
            <label className={`ld-field ${errors.subject ? 'err' : ''}`}>Subject
              <select value={cfg.subject} onChange={(e) => { setCfg({ ...cfg, subject: e.target.value }); setErrors({ ...errors, subject: false }) }}>
                <option value="">Select subject</option>
                {SUBJECTS.filter((s) => BANK[s.id]).map((s) => <option key={s.id} value={s.id}>{s.code} · {s.name}</option>)}
              </select>
            </label>
            {cfg.subject && <p className="ld-hint">Link to Lesson: <b>{subj(cfg.subject).lesson}</b></p>}
            <label className={`ld-field ${errors.title ? 'err' : ''}`}>Quiz Title
              <input value={cfg.title} onChange={(e) => { setCfg({ ...cfg, title: e.target.value }); setErrors({ ...errors, title: false }) }} placeholder="e.g. Quiz 2 · Subnetting" />
            </label>
            <label className="ld-field">Section
              <select value={cfg.section} onChange={(e) => setCfg({ ...cfg, section: e.target.value })}>
                {SECTIONS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            {(errors.subject || errors.title) && <p className="ld-error">Please fill in the fields outlined in red.</p>}
          </>
        )}

        {step === 1 && (
          <>
            <h6>Add Content</h6>
            <p className="ld-muted">The AI reads this material to write the questions.</p>
            <div className="ld-choice">
              <button type="button" className={useLesson ? 'on' : ''} onClick={() => setUseLesson(true)}>
                <b>📘 Use lesson material</b><span>{subj(cfg.subject).lesson}</span>
              </button>
              <button type="button" className={!useLesson ? 'on' : ''} onClick={() => setUseLesson(false)}>
                <b>📝 Paste text instead</b><span>Use your own notes</span>
              </button>
            </div>
            {!useLesson && (
              <label className={`ld-field ${errors.pasted ? 'err' : ''}`}>Content Text
                <textarea rows={4} value={pasted} onChange={(e) => { setPasted(e.target.value); setErrors({}) }} placeholder="Paste at least a few sentences of lesson notes…" />
              </label>
            )}
            {errors.pasted && <p className="ld-error">Paste at least a few words, or use the lesson material.</p>}
          </>
        )}

        {step === 2 && (
          <>
            <h6>Question Settings</h6>
            <div className="ld-qty">
              {[['mc', 'Multiple Choice'], ['tf', 'True / False'], ['fib', 'Fill in Blank']].map(([k, label]) => (
                <label key={k}>{label}
                  <input type="number" min="0" max={bank[k].length} value={counts[k]}
                    onChange={(e) => setCounts({ ...counts, [k]: Math.max(0, Math.min(bank[k].length, parseInt(e.target.value, 10) || 0)) })} />
                </label>
              ))}
            </div>
            <div className="ld-row between">
              <span className="ld-total">Total Questions: <b>{total}</b></span>
              <label className="ld-field inline">Difficulty Level
                <select value={counts.difficulty} onChange={(e) => setCounts({ ...counts, difficulty: e.target.value })}>
                  <option>Easy</option><option>Medium</option><option>Hard</option>
                </select>
              </label>
            </div>
            <p className="ld-note">Demo: questions come from a sample bank. The real system sends the lesson to Groq → Gemini → OpenRouter → Hugging Face.</p>
            {busy && <div className="ld-busy"><span className="ld-spin" /> Generating questions with AI…</div>}
          </>
        )}

        {step === 3 && curType && (
          <>
            <div className="ld-row between">
              <h6>Review &amp; Edit Questions</h6>
              <button type="button" className="ld-link" onClick={() => { setStep(2) }}>↻ Regenerate</button>
            </div>
            <div className="ld-qcard">
              <div className="ld-type">{TYPE_LABEL[curType]}</div>
              {questions.filter((q) => q.type === curType).map((q, i) => (
                <div key={q.uid} className="ld-q">
                  <div className="ld-q-head">
                    <span className="ld-q-num">{i + 1}.</span>
                    <p>{q.q}</p>
                    <label className="ld-pts">
                      <input type="number" min="1" max="10" value={q.points} aria-label="Points"
                        onChange={(e) => setQuestions((qs) => qs.map((x) => (x.uid === q.uid ? { ...x, points: Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 1)) } : x)))} />pts
                    </label>
                    <button type="button" className="ld-x" aria-label="Delete question" onClick={() => setQuestions((qs) => qs.filter((x) => x.uid !== q.uid))}>×</button>
                  </div>
                  <ul className="ld-opts">
                    {(q.type === 'mc' ? q.options : q.type === 'tf' ? ['True', 'False'] : [q.answer]).map((o) => (
                      <li key={o} className={o === q.answer ? 'ok' : ''}>
                        <span className="ld-mark">{o === q.answer ? '✓' : ''}</span>{q.type === 'fib' ? `Answer: ${o}` : o}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="ld-row between">
              <button type="button" className="ld-btn ghost sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>← Previous</button>
              <span className="ld-muted">{page + 1} / {types.length} · {questions.length} questions</span>
              <button type="button" className="ld-btn ghost sm" disabled={page >= types.length - 1} onClick={() => setPage((p) => p + 1)}>Next →</button>
            </div>
          </>
        )}
        {step === 3 && !curType && <p className="ld-muted">No questions left. Go back and generate again.</p>}
      </div>

      <div className="ld-row between ld-actions">
        <button type="button" className="ld-btn ghost" disabled={step === 0 || busy} onClick={() => setStep((s) => s - 1)}>Back</button>
        {step < 2 && <button type="button" className="ld-btn" onClick={next}>Next</button>}
        {step === 2 && <button type="button" className="ld-btn" disabled={busy || total === 0} onClick={generate}>✨ Generate Questions</button>}
        {step === 3 && (
          <div className="ld-row">
            <button type="button" className="ld-btn ghost" disabled={!questions.length} onClick={() => doPublish(false)}>Save as draft</button>
            <button type="button" className="ld-btn" disabled={!questions.length} onClick={() => doPublish(true)}>Publish now</button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ───────── Gradebook ───────── */
function Gradebook({ quizzes, scores, setScores, setToast }) {
  const people = [...STUDENTS, YOU]
  const pct = (name) => {
    const taken = quizzes.filter((q) => scores[q.id]?.[name] != null)
    if (!taken.length) return null
    const got = taken.reduce((n, q) => n + scores[q.id][name], 0)
    const max = taken.reduce((n, q) => n + maxPoints(q), 0)
    return Math.round((got / max) * 100)
  }
  return (
    <div className="ld-grades">
      <div className="ld-row between">
        <p className="ld-muted">Click a score to edit it. Averages update instantly.</p>
        <button type="button" className="ld-btn ghost sm" onClick={() => setToast('XLSX export works in the real system')}>⬇ Export XLSX</button>
      </div>
      <div className="ld-table-wrap">
        <table className="ld-table">
          <thead>
            <tr>
              <th>Student</th>
              {quizzes.map((q) => <th key={q.id}>{q.title}<span>{subj(q.subject).code} · /{maxPoints(q)}</span></th>)}
              <th>Average</th>
            </tr>
          </thead>
          <tbody>
            {people.map((name) => {
              const avg = pct(name)
              return (
                <tr key={name} className={name === YOU ? 'you' : ''}>
                  <td>{name}</td>
                  {quizzes.map((q) => (
                    <td key={q.id}>
                      <input
                        className="ld-score" type="number" min="0" max={maxPoints(q)}
                        value={scores[q.id]?.[name] ?? ''} placeholder="—" aria-label={`${name} score for ${q.title}`}
                        onChange={(e) => {
                          const v = e.target.value === '' ? undefined : Math.max(0, Math.min(maxPoints(q), parseInt(e.target.value, 10) || 0))
                          setScores((s) => ({ ...s, [q.id]: { ...(s[q.id] || {}), [name]: v } }))
                        }}
                      />
                    </td>
                  ))}
                  <td><span className={`ld-avg ${avg == null ? '' : avg >= 75 ? 'pass' : 'fail'}`}>{avg == null ? '—' : `${avg}%`}</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ───────── Student: take a quiz ───────── */
function TakeQuiz({ quizzes, takeId, setTakeId, onSubmit, onGrades }) {
  const quiz = quizzes.find((q) => q.id === takeId)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)

  useEffect(() => { setAnswers({}); setResult(null) }, [takeId])

  if (!quiz) {
    return (
      <div className="ld-quizlist">
        <p className="ld-muted">Published quizzes for your sections:</p>
        {quizzes.map((q) => (
          <article key={q.id} className="ld-class row">
            <div>
              <div className="ld-class-top"><span>{subj(q.subject).code}</span></div>
              <h6>{q.title}</h6>
              <p>{q.questions.length} questions · {maxPoints(q)} points</p>
            </div>
            <button type="button" className="ld-btn sm" onClick={() => setTakeId(q.id)}>Start quiz →</button>
          </article>
        ))}
      </div>
    )
  }

  const submit = () => {
    const score = quiz.questions.reduce((n, q, i) => n + (isCorrect(q, answers[i]) ? Number(q.points) : 0), 0)
    setResult(score)
    onSubmit(quiz.id, score)
  }

  return (
    <div className="ld-take">
      <div className="ld-row between">
        <h6>{quiz.title}</h6>
        <button type="button" className="ld-link" onClick={() => setTakeId(null)}>← All quizzes</button>
      </div>
      {result != null && (
        <div className={`ld-result ${result / maxPoints(quiz) >= 0.75 ? 'pass' : 'fail'}`}>
          <b>{result} / {maxPoints(quiz)}</b>
          <span>{Math.round((result / maxPoints(quiz)) * 100)}% · auto-checked</span>
          <button type="button" className="ld-btn sm" onClick={onGrades}>See it as the instructor →</button>
        </div>
      )}
      {quiz.questions.map((q, i) => {
        const given = answers[i]
        const checked = result != null
        const right = checked && isCorrect(q, given)
        return (
          <div key={i} className={`ld-tq ${checked ? (right ? 'right' : 'wrong') : ''}`}>
            <p><b>{i + 1}.</b> {q.q} <em>{q.points} pt{q.points > 1 ? 's' : ''}</em></p>
            {q.type === 'fib' ? (
              <input value={given || ''} disabled={checked} onChange={(e) => setAnswers({ ...answers, [i]: e.target.value })} placeholder="Type your answer" aria-label={`Answer ${i + 1}`} />
            ) : (
              <div className="ld-tq-opts">
                {(q.type === 'mc' ? q.options : ['True', 'False']).map((o) => (
                  <label key={o} className={checked && o === q.answer ? 'answer' : ''}>
                    <input type="radio" name={`q${i}`} disabled={checked} checked={given === o} onChange={() => setAnswers({ ...answers, [i]: o })} />
                    {o}
                  </label>
                ))}
              </div>
            )}
            {checked && <span className="ld-verdict">{right ? '✓ Correct' : `✗ Answer: ${q.answer}`}</span>}
          </div>
        )
      })}
      {result == null && (
        <div className="ld-row end">
          <button type="button" className="ld-btn" onClick={submit}>Submit quiz</button>
        </div>
      )}
    </div>
  )
}
