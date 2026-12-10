// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE to personalise the portfolio.
//  Everything on the page comes from here.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'kcbells', // ← replace with your real name
  role: 'Web Developer',
  tagline:
    'I build web apps — from PHP + MySQL systems to interactive React front-ends.',
  about: [
    // ← replace with a few sentences about yourself
    'I enjoy turning ideas into working software: clean interfaces, practical back-ends, and projects people actually use.',
    'Most of my work is in PHP, JavaScript and React. I am always learning something new.',
  ],
  location: '', // e.g. 'Philippines' — leave empty to hide
  email: '', // e.g. 'you@example.com' — leave empty to hide
  github: 'https://github.com/kcbells',
  linkedin: '', // full URL — leave empty to hide
  resume: '', // e.g. '/resume.pdf' (put the file in /public) — leave empty to hide
}

export const skills = [
  { group: 'Front-end', items: ['HTML', 'CSS', 'JavaScript', 'React', 'Vite'] },
  { group: 'Back-end', items: ['PHP', 'MySQL'] },
  { group: 'Tools', items: ['Git', 'GitHub', 'XAMPP', 'VS Code'] },
]

// `featured: true` shows the large card at the top of the Projects section.
// `demo` = live link, `code` = repository link. Leave either '' to hide it.
export const projects = [
  {
    title: 'Photo Booth',
    featured: true,
    description:
      'A camera photo booth that runs entirely in the browser. Strike a pose, style the strip with custom frame colours, manga-panel borders and ornaments, then download it. Photos are made on your device and never uploaded.',
    tags: ['React', 'Vite', 'Camera API', 'Canvas'],
    demo: 'https://kcbells.github.io/photo-booth/',
    code: 'https://github.com/kcbells/photo-booth',
  },
  {
    title: 'Multi Tabulation System',
    description: 'A PHP tabulation system for scoring events. ← edit this description',
    tags: ['PHP', 'MySQL'],
    demo: '',
    code: 'https://github.com/kcbells/Multi_Tabulation_System',
  },
  {
    title: 'G7 MotoHelmet Inventory System',
    description: 'An inventory management system for a helmet shop. ← edit this description',
    tags: ['PHP', 'MySQL'],
    demo: '',
    code: 'https://github.com/kcbells/G7-MotoHelmet-Inventory-System',
  },
  {
    title: 'Group Task Tracker',
    description: 'A tool for tracking tasks across a team. ← edit this description',
    tags: ['Web'],
    demo: '',
    code: 'https://github.com/kcbells/Group-task-traccker',
  },
]
