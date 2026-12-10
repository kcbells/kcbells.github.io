import { profile, skills, projects } from './data.js'

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)

const pad = (n) => String(n).padStart(2, '0')

function Nav() {
  return (
    <header className="nav">
      <div className="container nav-inner">
        <a href="#top" className="brand">
          <span className="brand-mark">kc</span>
          <span className="brand-name">{profile.name}</span>
        </a>
        <nav className="nav-links">
          <a href="#projects">Projects</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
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
  return (
    <section className="hero container" id="top">
      <div className="page">
        <div className="panel panel-main speed-lines">
          <p className="caption-box">Chapter 01 · {profile.role}</p>
          <div className="bubble bubble-hero">
            Hi! I'm <strong>{profile.name}</strong>!
          </div>
          <h1 className="title">{profile.name}</h1>
          <p className="narration">{profile.tagline}</p>
          <div className="actions">
            <a className="btn btn-primary" href="#projects">See my work</a>
            <a className="btn" href={profile.github} target="_blank" rel="noreferrer">
              GitHub <Arrow />
            </a>
          </div>
        </div>
        <div className="panel panel-sfx halftone" aria-hidden="true">
          <span className="sfx sfx-jp">ドン!</span>
        </div>
        <div className="panel panel-sfx2 halftone-pop" aria-hidden="true">
          <span className="sfx sfx-en">CODE!</span>
        </div>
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

function Projects() {
  const featured = projects.filter((p) => p.featured)
  const rest = projects.filter((p) => !p.featured)
  return (
    <section className="section container" id="projects">
      <ChapterTitle num={2}>Projects</ChapterTitle>
      {featured.map((p) => (
        <article className="panel featured" key={p.title}>
          <div className="featured-body">
            <p className="caption-box">★ Featured</p>
            <h3>{p.title}</h3>
            <p className="narration">{p.description}</p>
            <Tags tags={p.tags} />
            <Links p={p} />
          </div>
          <a className="featured-visual speed-lines" href={p.demo || p.code} target="_blank" rel="noreferrer" aria-label={`Open ${p.title}`}>
            <span className="sfx sfx-flash" aria-hidden="true">パシャ!</span>
            <PhotoStrip />
          </a>
        </article>
      ))}
      <div className="grid">
        {rest.map((p, i) => (
          <article className="panel card" key={p.title}>
            <span className="ep">Ep. {pad(i + 2)}</span>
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
    <section className="section container" id="about">
      <ChapterTitle num={3}>About me</ChapterTitle>
      <div className="about">
        <div className="panel about-story halftone-soft">
          {profile.about.map((para, i) => (
            <p key={i} className="narration-box">{para}</p>
          ))}
          {profile.location && <p className="bubble bubble-small">I'm based in {profile.location}!</p>}
        </div>
        <div className="skills">
          {skills.map((s) => (
            <div key={s.group} className="panel skill-group">
              <h4>{s.group}</h4>
              <Tags tags={s.items} />
            </div>
          ))}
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
      <ChapterTitle num={4}>Get in touch</ChapterTitle>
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
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Projects />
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
