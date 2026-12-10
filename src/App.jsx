import { useEffect, useState } from 'react'

// Fade sections in as they scroll into view, and highlight the matching nav link.
function useScrollEffects() {
  const [active, setActive] = useState('')
  useEffect(() => {
    const root = document.documentElement
    const targets = document.querySelectorAll('.section > *, .hero .panel')
    if (!('IntersectionObserver' in window)) return
    targets.forEach((el) => el.classList.add('reveal'))
    root.classList.add('reveal-ready')
    const revealer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            revealer.unobserve(e.target)
          }
        }),
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
    )
    targets.forEach((el) => revealer.observe(el))

    const spy = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id)
        }),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    document.querySelectorAll('section[id]').forEach((s) => spy.observe(s))
    return () => {
      revealer.disconnect()
      spy.disconnect()
    }
  }, [])
  return active
}
import { profile, techStack, softSkills, projects } from './data.js'

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)

const pad = (n) => String(n).padStart(2, '0')

function Nav({ active }) {
  const link = (id, label) => (
    <a href={`#${id}`} className={active === id ? 'active' : ''}>
      {label}
    </a>
  )
  return (
    <header className="nav">
      <div className="container nav-inner">
        <a href="#top" className="brand">
          <span className="brand-mark">kc</span>
          <span className="brand-name">{profile.name}</span>
        </a>
        <nav className="nav-links">
          {link('projects', 'Projects')}
          {link('stack', 'Stack')}
          {link('about', 'About')}
          {link('contact', 'Contact')}
        </nav>
      </div>
    </header>
  )
}

function ChapterTitle({ num, children }) {
  return (
    <div className="chapter">
      <span className="chapter-num">Chapter {pad(num)}</span>
      <h2 className="chapter-title">{children}</h2>
    </div>
  )
}

function Hero() {
  const [photoOk, setPhotoOk] = useState(Boolean(profile.photo))
  return (
    <section className="hero container" id="top">
      <div className="page">
        <div className="panel panel-main speed-lines">
          <p className="caption-box">Chapter 01 · {profile.role}</p>
          <div className="bubble bubble-hero">
            Hi! I'm <strong>{profile.shortName || profile.name}</strong>!
          </div>
          <h1 className="title">{profile.shortName || profile.name}</h1>
          <p className="fullname">{profile.name}</p>
          <p className="narration">{profile.tagline}</p>
          <div className="actions">
            <a className="btn btn-primary" href="#projects">See my capstone</a>
            <a className="btn" href={profile.github} target="_blank" rel="noreferrer">
              GitHub <Arrow />
            </a>
          </div>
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
      {featured.map((p) => (
        <article className={`panel featured ${p.capstone ? 'capstone' : ''}`} key={p.title}>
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
      ))}
      <div className="grid">
        {rest.map((p, i) => (
          <article className="panel card" key={p.title}>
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
        {techStack.map((g) => (
          <div key={g.group} className="panel stack-group">
            <h4>{g.group}</h4>
            <ul className="stack-items">
              {g.items.map((t) => (
                <li key={t.name} className="tech">
                  <span className="tech-icon">
                    {t.icon ? (
                      <img src={`${DEVICON}${t.icon}.svg`} alt="" loading="lazy" width="28" height="28" className={t.invert ? 'invert' : undefined} />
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
      <div className="soft-skills">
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
        <div className="panel about-story halftone-soft">
          {profile.about.map((para, i) => (
            <p key={i} className="narration-box">{para}</p>
          ))}
          {profile.location && <p className="bubble bubble-small">I'm based in {profile.location}!</p>}
        </div>
        <div className="side-col">
          <div className="panel info-panel">
            <span className="sfx sfx-corner" aria-hidden="true">学!</span>
            <h4>Education</h4>
            <p className="edu-degree">{edu.degree}</p>
            <p className="edu-school">{edu.school}</p>
            <p className="edu-detail">{edu.detail}</p>
            <Tags tags={edu.coursework} />
          </div>
          <div className="panel info-panel">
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
      <div className="panel contact speed-lines">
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
  const active = useScrollEffects()
  return (
    <>
      <Nav active={active} />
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
