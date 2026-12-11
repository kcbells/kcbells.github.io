import { useEffect, useMemo, useState } from 'react'
import './lms-demo.css'
import {
  SUBJECTS, SECTIONS, STUDENTS, YOU, BANK, TYPE_LABEL,
  seedQuizzes, seedScores, seedTodos, seedAnnouncements,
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
}
const Ic = ({ d }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)

const STEPS = ['Configure', 'Content', 'Settings', 'Review']

export default function LmsDemo({ liveUrl }) {
  const [view, setView] = useState('home')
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
    setView('home'); setQuizzes(seedQuizzes()); setScores(seedScores()); setTodos(seedTodos())
    setPosts(seedAnnouncements()); setPreset(null); setTakeId(null); setToast('Demo reset')
  }

  const publish = (quiz) => {
    setQuizzes((qs) => [...qs, quiz])
    setScores((s) => ({ ...s, [quiz.id]: {} }))
    setToast(`“${quiz.title}” published to students`)
  }

  const nav = [
    ['home', 'Home', ICONS.home],
    ['ai', 'AI Quiz Generator', ICONS.ai],
    ['grades', 'Gradebook', ICONS.grade],
  ]

  return (
    <div className="ld-window">
      <div className="ld-chrome">
        <span className="ld-dots"><i /><i /><i /></span>
        <span className="ld-url">cit.boats</span>
        <span className="ld-badge">Interactive demo</span>
        <button type="button" className="ld-chip-btn" onClick={reset}>Reset</button>
        {liveUrl && <a className="ld-chip-btn ld-live" href={liveUrl} target="_blank" rel="noreferrer">Open real system ↗</a>}
      </div>

      <div className="ld">
        <aside className="ld-side">
          <div className="ld-brand">
            <span className="ld-seal">C</span>
            <div><strong>Phinmaed</strong><span>Learning · CITE</span></div>
          </div>
          <p className="ld-side-label">Instructor</p>
          {nav.map(([id, label, d]) => (
            <button type="button" key={id} className={`ld-nav ${view === id ? 'on' : ''}`} onClick={() => { setView(id); setTakeId(null) }}>
              <Ic d={d} /> <span>{label}</span>
            </button>
          ))}
          <p className="ld-side-label">Student view</p>
          <button type="button" className={`ld-nav ${view === 'take' ? 'on' : ''}`} onClick={() => { setView('take'); setTakeId(null) }}>
            <Ic d={ICONS.quiz} /> <span>Take a Quiz</span>
          </button>
        </aside>

        <div className="ld-main">
          <header className="ld-top">
            <h5>{{ home: 'Dashboard', ai: 'AI Quiz Generator', grades: 'Gradebook', take: 'My Quizzes' }[view]}</h5>
            <span className="ld-user"><b>{view === 'take' ? 'DS' : 'IN'}</b>{view === 'take' ? 'Demo Student' : 'Instructor'}</span>
          </header>

          <div className="ld-body">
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
                onTake={(id) => { setView('take'); setTakeId(id) }}
                onGrades={() => setView('grades')}
              />
            )}
            {view === 'grades' && <Gradebook quizzes={quizzes} scores={scores} setScores={setScores} setToast={setToast} />}
            {view === 'take' && (
              <TakeQuiz
                quizzes={quizzes} takeId={takeId} setTakeId={setTakeId}
                onSubmit={(qid, score) => {
                  setScores((s) => ({ ...s, [qid]: { ...(s[qid] || {}), [YOU]: score } }))
                  setToast('Submitted — your score is in the Gradebook')
                }}
                onGrades={() => setView('grades')}
              />
            )}
          </div>
          {toast && <div className="ld-toast" role="status">{toast}</div>}
        </div>
      </div>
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
          <button type="button" className="ld-btn sm" onClick={onGrades}>See it in the Gradebook</button>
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
