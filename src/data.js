// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE to personalise the portfolio.
//  Everything on the page comes from here.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'K C Joy V. Asne',
  shortName: 'K C Joy', // used in the big hero title
  role: 'IT Student · Web & Software Developer',
  photo: '/profile.jpg', // save your photo as public/profile.jpg
  tagline:
    'I build full-stack web and mobile systems with PHP, MySQL, JavaScript, Flutter and PWA technologies — and I lead the teams that ship them.',
  about: [
    'I’m a detail-oriented Information Technology student at PHINMA Cagayan de Oro College, specializing in System Development.',
    'I like leading and delivering real-world projects — from a role-based Learning Management System to client-based booking platforms. I’m looking to bring strong development skills and a problem-solving mindset to a Web Developer or Software Developer role.',
  ],
  education: {
    degree: 'Bachelor of Science in Information Technology',
    school: 'PHINMA Cagayan de Oro College',
    detail: 'Specialization in Business Informatics Management and System Development',
    coursework: [
      'Data Analyst 101',
      'Introduction to Data Analytics',
      'Introduction to Cyber Security',
      'JavaScript for Beginners',
      'Microsoft Office Training 2019',
    ],
  },
  experience: [
    'Project Manager and Developer of our Capstone Project',
    'Student leader on and off campus',
  ],
  activities: [
    { role: 'CITE College Director', org: 'City Scholars Association, PHINMA COC', years: '2025 – Present' },
    { role: 'Active Member', org: 'Google Developer Group (GDG) Philippines', years: '2024 – Present' },
    { role: 'Puerto Representative', org: 'Debate Empire PHINMA COC', years: '2023 – 2024' },
  ],
  location: 'Cagayan de Oro, Philippines',
  email: 'kcjoyasne@gmail.com',
  github: 'https://github.com/kcbells',
  linkedin: 'https://www.linkedin.com/in/kcjoy-asne-0973a02b2/',
  resume: '', // e.g. '/resume.pdf' (put the file in /public) — leave empty to hide
}

// Tech stack. `icon` = a Devicon path (https://devicon.dev); otherwise `mono` = short text badge.
export const techStack = [
  {
    group: 'Front-end',
    items: [
      { name: 'HTML5', icon: 'html5/html5-original' },
      { name: 'CSS3', icon: 'css3/css3-original' },
      { name: 'JavaScript', icon: 'javascript/javascript-original' },
      { name: 'React', icon: 'react/react-original' },
      { name: 'Bootstrap', icon: 'bootstrap/bootstrap-original' },
      { name: 'Vite', icon: 'vitejs/vitejs-original' },
      { name: 'PWA', mono: 'PWA' },
    ],
  },
  {
    group: 'Back-end & Database',
    items: [
      { name: 'PHP', icon: 'php/php-original' },
      { name: 'Node.js', icon: 'nodejs/nodejs-original' },
      { name: 'MySQL', icon: 'mysql/mysql-original' },
      { name: 'SQLite', icon: 'sqlite/sqlite-original' },
      { name: 'REST APIs', mono: 'API' },
      { name: 'JWT Auth', mono: 'JWT' },
      { name: 'WebRTC', mono: 'RTC' },
    ],
  },
  {
    group: 'Mobile',
    items: [
      { name: 'Flutter', icon: 'flutter/flutter-original' },
      { name: 'Dart', icon: 'dart/dart-original' },
    ],
  },
  {
    group: 'AI Integrations',
    items: [
      { name: 'Groq', mono: 'GQ' },
      { name: 'Gemini', mono: 'GM' },
      { name: 'OpenRouter', mono: 'OR' },
      { name: 'Hugging Face', mono: 'HF' },
    ],
  },
  {
    group: 'Design & Data',
    items: [
      { name: 'Figma', icon: 'figma/figma-original' },
      { name: 'Tableau', mono: 'TB' },
      { name: 'Excel / Sheets', mono: 'XLS' },
      { name: 'Microsoft VBA', mono: 'VBA' },
    ],
  },
  {
    group: 'Tools & Deployment',
    items: [
      { name: 'Git', icon: 'git/git-original' },
      { name: 'GitHub', icon: 'github/github-original' },
      { name: 'GitHub Actions', icon: 'githubactions/githubactions-original' },
      { name: 'VS Code', icon: 'vscode/vscode-original' },
      { name: 'XAMPP', mono: 'XA' },
    ],
  },
]

export const softSkills = ['Project Management', 'UI / UX', 'QA', 'Graphic Design']

// `capstone: true` → the big highlighted panel at the top of Projects.
// `featured: true` → large card with an illustration.
// `demo` = live link, `code` = repository link. Leave either '' to hide it.
// `note` = small text shown under the links.
export const projects = [
  {
    title: 'CITE LMS',
    subtitle: 'Phinmaed Learning · Capstone Project · Project Manager & Developer',
    capstone: true,
    featured: true,
    visual: 'lms',
    interactive: 'lms', // shows the clickable LMS demo (src/LmsDemo.jsx) in the capstone panel
    description:
      'An installable learning management system for PHINMA Cagayan de Oro College’s College of Information Technology (CITE). Admins, deans, program heads, instructors and students each get their own role-based portal for running classes end to end.',
    highlights: [
      'AI quiz generator that turns lesson material into quizzes, with a Groq → Gemini → OpenRouter → Hugging Face fallback chain and a daily usage cap',
      'Live classes over WebRTC, plus messaging, group chat, announcements, calendar and a built-in AI assistant',
      'Quizzes with AI-assisted essay grading, integrity monitoring and auto-checked answers',
      'Gradebooks per class and globally with Excel (XLSX) export, and bulk class-list import',
      'Curriculum, sections, subject offerings and faculty assignments across campuses',
      'Installable PWA with offline support; JWT login with OTP and rate limiting',
    ],
    tags: ['PHP', 'MySQL', 'JavaScript', 'PWA', 'WebRTC', 'AI APIs'],
    demo: 'https://cit.boats',
    code: '',
    note: 'Source code is private',
  },
  {
    title: 'Photo Booth',
    featured: true,
    visual: 'photobooth',
    description:
      'A camera photo booth that runs entirely in the browser. Strike a pose, style the strip with custom frame colours, manga-panel borders and ornaments, then download it. Photos are made on your device and never uploaded.',
    tags: ['React', 'Vite', 'Camera API', 'Canvas'],
    demo: 'https://kcbells.github.io/photo-booth/',
    code: 'https://github.com/kcbells/photo-booth',
  },
  {
    title: 'Group Task Tracker',
    interactive: 'tracker', // shows the clickable demo (src/TrackerDemo.jsx) on the card
    description:
      'An installable app for student groups to assign tasks, track deadlines and chat — with email alerts (Gmail SMTP), @mentions, video meetings over WebRTC and a responsive layout.',
    tags: ['PHP', 'MySQL', 'JavaScript', 'PWA', 'WebRTC'],
    demo: 'https://tracker.site.je',
    code: 'https://github.com/kcbells/Group-task-traccker',
  },
  {
    title: 'G7 MotoHelmet Inventory System',
    description:
      'A role-based inventory and sales system for a multi-branch helmet store, with separate dashboards for head office and branch staff, multiple payment methods and automatic stock updates on every sale.',
    tags: ['PHP', 'MySQL'],
    demo: '',
    code: 'https://github.com/kcbells/G7-MotoHelmet-Inventory-System',
  },
  {
    title: 'Multi-Event Tabulation & Scoring System',
    description:
      'A role-based tabulation and scoring system for PHINMA COC multi-event competitions.',
    tags: ['PHP', 'MySQL'],
    demo: '',
    code: 'https://github.com/kcbells/Multi_Tabulation_System',
  },
  {
    title: 'Edge Resort Booking System',
    description: 'A hotel and restaurant booking app for a resort, built as a mobile app.',
    tags: ['Flutter', 'Dart', 'SQLite'],
    demo: '',
    code: 'https://github.com/kcbells/The-Edge',
  },
]
