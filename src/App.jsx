import { useEffect, useState } from 'react'
import { profile, skills, projects } from './data.js'

function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('theme') || null
    } catch {
      return null
    }
  })
  useEffect(() => {
    const root = document.documentElement
    if (theme) root.dataset.theme = theme
    else delete root.dataset.theme
    try {
      theme ? localStorage.setItem('theme', theme) : localStorage.removeItem('theme')
    } catch {
      /* storage unavailable */
    }
  }, [theme])
  const toggle = () => {
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const current = theme || (systemDark ? 'dark' : 'light')
    setTheme(current === 'dark' ? 'light' : 'dark')
  }
  return toggle
}

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)

function Nav({ onToggleTheme }) {
  return (
    <header className="nav">
      <div className="container nav-inner">
        <a href="#top" className="brand">
          <span className="brand-mark">kc</span>
          <span>{profile.name}</span>
        </a>
        <nav className="nav-links">
          <a href="#projects">Projects</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
          <button className="icon-btn" onClick={onToggleTheme} aria-label="Toggle dark mode">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
            </svg>
          </button>
        </nav>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero container" id="top">
      <p className="eyebrow">{profile.role}</p>
      <h1>
        Hi, I'm <span className="accent">{profile.name}</span>.
      </h1>
      <p className="lead">{profile.tagline}</p>
      <div className="hero-actions">
        <a className="btn btn-primary" href="#projects">See my work</a>
        <a className="btn" href={profile.github} target="_blank" rel="noreferrer">
          GitHub <Arrow />
        </a>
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
  // Decorative stand-in for a screenshot: a little photo-booth strip.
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

function Projects() {
  const featured = projects.filter((p) => p.featured)
  const rest = projects.filter((p) => !p.featured)
  return (
    <section className="section container" id="projects">
      <h2 className="section-title">Projects</h2>
      {featured.map((p) => (
        <article className="featured" key={p.title}>
          <div className="featured-body">
            <p className="eyebrow">Featured project</p>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <Tags tags={p.tags} />
            <Links p={p} />
          </div>
          <a className="featured-visual" href={p.demo || p.code} target="_blank" rel="noreferrer" aria-label={`Open ${p.title}`}>
            <PhotoStrip />
          </a>
        </article>
      ))}
      <div className="grid">
        {rest.map((p) => (
          <article className="card" key={p.title}>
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

function About() {
  return (
    <section className="section container about" id="about">
      <div>
        <h2 className="section-title">About</h2>
        {profile.about.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
        {profile.location && <p className="muted">Based in {profile.location}</p>}
      </div>
      <div className="skills">
        {skills.map((s) => (
          <div key={s.group} className="skill-group">
            <h4>{s.group}</h4>
            <Tags tags={s.items} />
          </div>
        ))}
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
    <section className="section container contact" id="contact">
      <h2 className="section-title">Get in touch</h2>
      <p className="lead">Have a project in mind or just want to say hi? My inbox is open.</p>
      <div className="hero-actions">
        {links.map((l, i) => (
          <a key={l.label} className={`btn ${i === 0 ? 'btn-primary' : ''}`} href={l.href} target="_blank" rel="noreferrer">
            {l.label} <Arrow />
          </a>
        ))}
      </div>
    </section>
  )
}

export default function App() {
  const toggleTheme = useTheme()
  return (
    <>
      <Nav onToggleTheme={toggleTheme} />
      <main>
        <Hero />
        <Projects />
        <About />
        <Contact />
      </main>
      <footer className="footer container">
        © {new Date().getFullYear()} {profile.name} · Built with React + Vite
      </footer>
    </>
  )
}
