// Sample data for the CITE LMS interactive demo. Nothing here is real student data.

export const SUBJECTS = [
  { id: 'net', code: 'IT 311', name: 'Networking 2', section: 'BSIT 3-A', students: 38, lesson: 'Lesson 4 · IP Addressing & Subnetting' },
  { id: 'web', code: 'IT 312', name: 'Web Systems & Technologies', section: 'BSIT 3-B', students: 35, lesson: 'Lesson 2 · HTML, CSS & JavaScript Basics' },
  { id: 'ias', code: 'IT 305', name: 'Information Assurance & Security', section: 'BSIT 3-A', students: 40, lesson: 'Lesson 3 · Security Policies' },
]

export const SECTIONS = ['All sections', 'BSIT 3-A', 'BSIT 3-B']

export const STUDENTS = ['Andrea Lim', 'Bryan Santos', 'Carla Uy', 'Dino Ramos', 'Ella Cruz', 'Franz Go']
export const YOU = 'You (demo student)'

// Question bank the demo "generates" from.
export const BANK = {
  net: {
    mc: [
      { q: 'Which class does the IP address 172.16.5.4 belong to?', options: ['Class A', 'Class B', 'Class C', 'Class D'], answer: 'Class B' },
      { q: 'What is the default subnet mask of a Class C network?', options: ['255.0.0.0', '255.255.0.0', '255.255.255.0', '255.255.255.255'], answer: '255.255.255.0' },
      { q: 'How many usable hosts are in a /26 subnet?', options: ['30', '62', '64', '126'], answer: '62' },
      { q: 'Which device operates mainly at Layer 3 of the OSI model?', options: ['Hub', 'Switch', 'Router', 'Repeater'], answer: 'Router' },
      { q: 'Which protocol automatically assigns IP addresses to hosts?', options: ['DNS', 'DHCP', 'ARP', 'FTP'], answer: 'DHCP' },
      { q: 'What does a VLAN do?', options: ['Encrypts traffic', 'Splits one switch into separate logical networks', 'Speeds up Wi-Fi', 'Replaces the router'], answer: 'Splits one switch into separate logical networks' },
    ],
    tf: [
      { q: 'IPv6 addresses are 128 bits long.', answer: 'True' },
      { q: 'A /24 network has 256 usable host addresses.', answer: 'False' },
      { q: 'Routers forward packets based on MAC addresses.', answer: 'False' },
      { q: 'Private ranges such as 192.168.x.x are not routed on the public internet.', answer: 'True' },
      { q: 'A single switch can be configured with multiple VLANs.', answer: 'True' },
      { q: 'ARP maps IP addresses to MAC addresses.', answer: 'True' },
    ],
    fib: [
      { q: 'The protocol that translates domain names into IP addresses is ____.', answer: 'DNS' },
      { q: 'A /30 subnet gives ____ usable host addresses.', answer: '2', alt: ['two'] },
      { q: 'The IPv4 loopback address is 127.0.0.____.', answer: '1', alt: ['one'] },
      { q: 'The OSI layer responsible for routing is the ____ layer.', answer: 'Network' },
    ],
  },
  web: {
    mc: [
      { q: 'Which HTML tag creates a hyperlink?', options: ['<link>', '<a>', '<href>', '<nav>'], answer: '<a>' },
      { q: 'Which CSS property changes the text colour?', options: ['font-color', 'text-color', 'color', 'foreground'], answer: 'color' },
      { q: 'Which keyword declares a block-scoped variable that can be reassigned?', options: ['var', 'let', 'const', 'static'], answer: 'let' },
      { q: 'What does DOM stand for?', options: ['Document Object Model', 'Data Output Method', 'Digital Order Model', 'Display Object Manager'], answer: 'Document Object Model' },
      { q: 'Which HTTP method is normally used to submit a form that creates data?', options: ['GET', 'POST', 'HEAD', 'TRACE'], answer: 'POST' },
      { q: 'Which CSS layout is best for laying items out in one row or column?', options: ['Flexbox', 'Float', 'Tables', 'position: absolute'], answer: 'Flexbox' },
    ],
    tf: [
      { q: 'JavaScript and Java are the same language.', answer: 'False' },
      { q: 'CSS stands for Cascading Style Sheets.', answer: 'True' },
      { q: 'The <img> tag needs a closing </img> tag.', answer: 'False' },
      { q: 'A PWA can work offline using a service worker.', answer: 'True' },
      { q: 'PHP runs on the server, not in the browser.', answer: 'True' },
      { q: 'In JavaScript, === compares both value and type.', answer: 'True' },
    ],
    fib: [
      { q: 'The HTML element for the largest heading is <____>.', answer: 'h1' },
      { q: 'The CSS property that adds space inside an element’s border is ____.', answer: 'padding' },
      { q: 'The JavaScript method that prints to the browser console is console.____().', answer: 'log' },
      { q: 'MySQL is a relational ____ management system.', answer: 'database' },
    ],
  },
}

export const TYPE_LABEL = { mc: 'Multiple Choice', tf: 'True / False', fib: 'Fill in the Blank' }

// One quiz already published, with scores, so the gradebook and student view work right away.
export const seedQuizzes = () => [
  {
    id: 'q-seed',
    title: 'Quiz 1 · Subnetting Basics',
    subject: 'net',
    questions: [
      { type: 'mc', points: 1, ...BANK.net.mc[0] },
      { type: 'mc', points: 1, ...BANK.net.mc[2] },
      { type: 'mc', points: 1, ...BANK.net.mc[4] },
      { type: 'tf', points: 1, ...BANK.net.tf[0] },
      { type: 'tf', points: 1, ...BANK.net.tf[1] },
      { type: 'fib', points: 1, ...BANK.net.fib[0] },
    ],
  },
]

export const seedScores = () => ({
  'q-seed': { 'Andrea Lim': 6, 'Bryan Santos': 4, 'Carla Uy': 5, 'Dino Ramos': 3, 'Ella Cruz': 6, 'Franz Go': 5 },
})

export const seedTodos = () => [
  { id: 1, text: 'Grade 12 essay answers · IT 311', done: false },
  { id: 2, text: 'Publish Quiz 2 for IT 312', done: false },
  { id: 3, text: 'Upload Lesson 5 slides', done: true },
]

export const seedAnnouncements = () => [
  { id: 1, text: 'Midterm exam schedule is now posted in the Calendar.', when: 'Yesterday' },
]
