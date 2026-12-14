import { useEffect, useRef, useState } from 'react'
import TrackerDemo from './TrackerDemo.jsx'
import LmsDemo from './LmsDemo.jsx'
import { profile, techStack, softSkills, projects } from './data.js'

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)

const pad = (n) => String(n).padStart(2, '0')

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const SECTIONS = ['projects', 'stack', 'about', 'contact']

// Adds `is-in` to every .reveal element as it scrolls into view.
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    if (reducedMotion() || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

// Tracks scroll progress (0–1) and which section is on screen.
function useScrollSpy() {
  const [active, setActive] = useState('')
  const barRef = useRef(null)
  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        const p = max > 0 ? window.scrollY / max : 0
        if (barRef.current) barRef.current.style.transform = `scaleX(${p})`
        const mid = window.innerHeight * 0.4
        let current = ''
        for (const id of SECTIONS) {
          const el = document.getElementById(id)
          if (el && el.getBoundingClientRect().top <= mid) current = id
        }
        setActive(current)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  return { active, barRef }
}

function CountUp({ to, duration = 1200 }) {
  const [n, setN] = useState(0)
  const ref = useRef(null)
  useEffect(() => {
    if (reducedMotion() || !('IntersectionObserver' in window)) {
      setN(to)
      return
    }
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const tick = (t) => {
        const k = Math.min(1, (t - start) / duration)
        setN(Math.round(to * (1 - Math.pow(1 - k, 3))))
        if (k < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    })
    if (ref.current) io.observe(ref.current)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [to, duration])
  return <span ref={ref}>{n}</span>
}

function Nav() {
  const { active, barRef } = useScrollSpy()
  const labels = { projects: 'Projects', stack: 'Stack', about: 'About', contact: 'Contact' }
  return (
    <header className="nav">
      <div className="container nav-inner">
        <a href="#top" className="brand">
          <span className="brand-mark">kc</span>
          <span className="brand-name">{profile.name}</span>
        </a>
        <nav className="nav-links" aria-label="Sections">
          {SECTIONS.map((id) => (
            <a key={id} href={`#${id}`} className={active === id ? 'active' : ''} aria-current={active === id ? 'true' : undefined}>
              {labels[id]}
            </a>
          ))}
        </nav>
      </div>
      <div className="progress" aria-hidden="true">
        <span ref={barRef} />
      </div>
    </header>
  )
}

function ChapterTitle({ num, children }) {
  return (
    <div className="chapter reveal">
      <span className="chapter-num">Chapter {pad(num)}</span>
      <h2 className="chapter-title">{children}</h2>
      <span className="chapter-rule" aria-hidden="true" />
    </div>
  )
}

function Hero() {
  const [photoOk, setPhotoOk] = useState(Boolean(profile.photo))
  const title = profile.shortName || profile.name
  const techCount = techStack.reduce((n, g) => n + g.items.length, 0)
  const stats = [
    { value: projects.length, label: 'Projects built' },
    { value: techCount, label: 'Technologies' },
    { value: profile.activities.length, label: 'Leadership roles' },
  ]
  return (
    <section className="hero container" id="top">
      <div className="page">
        <div className="panel panel-main speed-lines">
          <div className="hero-top">
            <p className="caption-box">Chapter 01 · {profile.role}</p>
            <div className="bubble bubble-hero">
              Hi! I'm <strong>{title}</strong>!
            </div>
          </div>
          <p className="status">
            <span className="status-dot" aria-hidden="true" />
            Open to Web &amp; Software Developer roles
          </p>
          <h1 className="title" aria-label={title}>
            {[...title].map((ch, i) => (
              <span key={i} className="char" style={{ '--i': i }} aria-hidden="true">
                {ch === ' ' ? '\u00a0' : ch}
              </span>
            ))}
          </h1>
          <p className="fullname">{profile.name}</p>
          <p className="narration">{profile.tagline}</p>
          <div className="actions">
            <a className="btn btn-primary" href="#projects">See my capstone</a>
            <a className="btn" href={profile.github} target="_blank" rel="noreferrer">
              GitHub <Arrow />
            </a>
          </div>
          <dl className="stats">
            {stats.map((st) => (
              <div key={st.label} className="stat">
                <dt>{st.label}</dt>
                <dd>
                  <CountUp to={st.value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
        {photoOk ? (
          <div className="panel panel-photo">
            <img src={profile.photo} alt={`Portrait of ${profile.name}`} onError={() => setPhotoOk(false)} />
            <span className="sfx sfx-photo-jp" aria-hidden="true">ドン!</span>
            <span className="sticker" aria-hidden="true">CODE!</span>
          </div>
        ) : (
          <>
            <div className="panel panel-sfx halftone" aria-hidden="true">
              <span className="sfx sfx-jp">ドン!</span>
            </div>
            <div className="panel panel-sfx2 halftone-pop" aria-hidden="true">
              <span className="sfx sfx-en">CODE!</span>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

function Links({ p }) {
  return (
    <div className="card-links">
      {p.demo && (
        <a className="btn btn-primary btn-sm" href={p.demo} target="_blank" rel="noreferrer">
          Live demo <Arrow />
        </a>
      )}
      {p.code && (
        <a className="btn btn-sm" href={p.code} target="_blank" rel="noreferrer">
          Source <Arrow />
        </a>
      )}
    </div>
  )
}

function Tags({ tags }) {
  return (
    <ul className="tags">
      {tags.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )
}

function PhotoStrip() {
  return (
    <div className="strip-wrap" aria-hidden="true">
      <div className="strip">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`frame f${i}`}>
            <span className="face" />
          </div>
        ))}
        <p className="strip-caption">photo booth</p>
      </div>
    </div>
  )
}

function LmsScreen() {
  // Decorative manga-style mock of the LMS dashboard.
  return (
    <div className="lms-wrap" aria-hidden="true">
      <div className="lms">
        <div className="lms-bar">
          <i /><i /><i />
          <span>CITE LMS</span>
        </div>
        <div className="lms-body">
          <div className="lms-side">
            {[0, 1, 2, 3, 4].map((i) => <b key={i} className={i === 1 ? 'on' : ''} />)}
          </div>
          <div className="lms-main">
            <div className="lms-stats">
              <div className="st s1"><em>Classes</em><strong>12</strong></div>
              <div className="st s2"><em>Quizzes</em><strong>48</strong></div>
              <div className="st s3"><em>Avg</em><strong>92</strong></div>
            </div>
            <div className="lms-chart">
              {[45, 70, 55, 88, 64, 95].map((h, i) => <span key={i} style={{ height: `${h}%` }} />)}
            </div>
            <div className="lms-quiz">
              <em>AI Quiz · Q1</em>
              <p className="opt ok">✓ Correct answer</p>
              <p className="opt" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FeaturedVisual({ p }) {
  const href = p.demo || p.code
  const inner =
    p.visual === 'lms' ? (
      <>
        <span className="sfx sfx-flash" aria-hidden="true">合格!</span>
        <LmsScreen />
      </>
    ) : (
      <>
        <span className="sfx sfx-flash" aria-hidden="true">パシャ!</span>
        <PhotoStrip />
      </>
    )
  return href ? (
    <a className="featured-visual speed-lines" href={href} target="_blank" rel="noreferrer" aria-label={`Open ${p.title}`}>
      {inner}
    </a>
  ) : (
    <div className="featured-visual speed-lines">{inner}</div>
  )
}

function Projects() {
  const featured = projects.filter((p) => p.featured)
  const rest = projects.filter((p) => !p.featured)
  return (
    <section className="section container" id="projects">
      <ChapterTitle num={2}>Projects</ChapterTitle>
      {featured.map((p) =>
        p.interactive === 'lms' ? (
          <article className="panel featured capstone has-live reveal" key={p.title}>
            <div className="capstone-banner">
              <span className="sfx">★ Capstone Project ★</span>
            </div>
            <div className="featured-body capstone-body">
              <div className="cb-intro">
                <p className="caption-box">Main Arc</p>
                <h3>{p.title}</h3>
                {p.subtitle && <p className="subtitle">{p.subtitle}</p>}
                <p className="narration">{p.description}</p>
                <Tags tags={p.tags} />
                <Links p={p} />
                {p.note && <p className="note">{p.note}</p>}
              </div>
              {p.highlights && (
                <ul className="highlights">
                  {p.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
            <div className="capstone-demo">
              <p className="demo-callout">
                <span className="sfx" aria-hidden="true">合格!</span>
                Try it below: sign in as <b>Admin</b> to manage users, roles and departments, or as <b>Instructor</b> to generate an AI quiz, then take it as a <b>Student</b>.
              </p>
              <LmsDemo liveUrl={p.demo} />
            </div>
          </article>
        ) : (
        <article className={`panel featured reveal ${p.capstone ? 'capstone' : ''}`} key={p.title}>
          {p.capstone && (
            <div className="capstone-banner">
              <span className="sfx">★ Capstone Project ★</span>
            </div>
          )}
          <div className="featured-body">
            <p className="caption-box">{p.capstone ? 'Main Arc' : '★ Featured'}</p>
            <h3>{p.title}</h3>
            {p.subtitle && <p className="subtitle">{p.subtitle}</p>}
            <p className="narration">{p.description}</p>
            {p.highlights && (
              <ul className="highlights">
                {p.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            )}
            <Tags tags={p.tags} />
            <Links p={p} />
            {p.note && <p className="note">{p.note}</p>}
          </div>
          <FeaturedVisual p={p} />
        </article>
        ),
      )}
      <div className="grid">
        {rest.map((p, i) => (
          <article
            className={`panel card reveal ${p.interactive ? 'has-demo' : ''}`}
            style={{ '--d': `${(i % 3) * 90}ms` }}
            key={p.title}
          >
            {p.interactive === 'tracker' && (
              <div className="demo-slot">
                <TrackerDemo liveUrl={p.demo} />
              </div>
            )}
            <span className="ep">Ep. {pad(i + featured.length + 1)}</span>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <Tags tags={p.tags} />
            <Links p={p} />
          </article>
        ))}
      </div>
    </section>
  )
}

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/'

function TechStack() {
  return (
    <section className="section container" id="stack">
      <ChapterTitle num={3}>Tech stack</ChapterTitle>
      <div className="stack">
        {techStack.map((g, gi) => (
          <div key={g.group} className="panel stack-group reveal" style={{ '--d': `${(gi % 3) * 90}ms` }}>
            <h4>{g.group}</h4>
            <ul className="stack-items">
              {g.items.map((t) => (
                <li key={t.name} className="tech">
                  <span className="tech-icon">
                    {t.icon ? (
                      <img src={`${DEVICON}${t.icon}.svg`} alt="" loading="lazy" width="30" height="30" />
                    ) : (
                      <b>{t.mono}</b>
                    )}
                  </span>
                  <span className="tech-name">{t.name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="soft-skills reveal">
        <span className="caption-box">Also skilled in</span>
        <Tags tags={softSkills} />
      </div>
    </section>
  )
}

function About() {
  const edu = profile.education
  return (
    <section className="section container" id="about">
      <ChapterTitle num={4}>About me</ChapterTitle>
      <div className="about">
        <div className="panel about-story halftone-soft reveal">
          {profile.about.map((para, i) => (
            <p key={i} className="narration-box">{para}</p>
          ))}
          {profile.location && <p className="bubble bubble-small">I'm based in {profile.location}!</p>}
        </div>
        <div className="side-col">
          <div className="panel info-panel reveal" style={{ '--d': '90ms' }}>
            <span className="sfx sfx-corner" aria-hidden="true">学!</span>
            <h4>Education</h4>
            <p className="edu-degree">{edu.degree}</p>
            <p className="edu-school">{edu.school}</p>
            <p className="edu-detail">{edu.detail}</p>
            <Tags tags={edu.coursework} />
          </div>
          <div className="panel info-panel reveal" style={{ '--d': '180ms' }}>
            <h4>Leadership & activities</h4>
            <ul className="timeline">
              {profile.experience.map((e) => (
                <li key={e}><strong>{e}</strong></li>
              ))}
              {profile.activities.map((a) => (
                <li key={a.role + a.org}>
                  <strong>{a.role}</strong>
                  <span>{a.org}</span>
                  <em>{a.years}</em>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const links = [
    profile.email && { label: profile.email, href: `mailto:${profile.email}` },
    profile.github && { label: 'GitHub', href: profile.github },
    profile.linkedin && { label: 'LinkedIn', href: profile.linkedin },
    profile.resume && { label: 'Résumé', href: profile.resume },
  ].filter(Boolean)
  return (
    <section className="section container" id="contact">
      <ChapterTitle num={5}>Get in touch</ChapterTitle>
      <div className="panel contact speed-lines reveal">
        <div className="bubble bubble-big">
          Got a project in mind or just want to say hi? Let's build something together!
        </div>
        <div className="actions">
          {links.map((l, i) => (
            <a key={l.label} className={`btn ${i === 0 ? 'btn-primary' : ''}`} href={l.href} target="_blank" rel="noreferrer">
              {l.label} <Arrow />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function App() {
  useReveal()
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Projects />
        <TechStack />
        <About />
        <Contact />
      </main>
      <footer className="footer container">
        <span className="tbc">To be continued… <span lang="ja">つづく</span></span>
        <span>© {new Date().getFullYear()} {profile.name} · Built with React + Vite</span>
      </footer>
    </>
  )
}
