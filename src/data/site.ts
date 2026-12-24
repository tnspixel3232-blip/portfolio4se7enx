export const site = {
  name: 'Abdelkhalek Mammeri',
  handle: 'AB40D',
  location: 'Algeria',
  statement: 'Building ideas into connected systems.',
  intro:
    'Electronics and embedded-systems student exploring intelligent buildings, IoT, automation and human interaction.',
  about: [
    "I'm Abdelkhalek Mammeri, an electronics and embedded-systems student based in Algeria.",
    'I enjoy building practical projects that bring together hardware, software, automation and intelligent interfaces.',
    'From connected devices to smart-building platforms, my work explores how technology can become more useful, accessible and natural to interact with.',
  ],
  links: {
    github: 'https://github.com/Ab40D',
    linkedin: 'https://www.linkedin.com/in/abdelkhalekmammeri/',
    discord: 'https://discord.gg/mbAgnsdsG',
    site: 'https://se7en-bay.vercel.app/',
    cv: '/cv/Abdelkhalek-Mammeri-CV.pdf',
  },
  recognition: {
    rank: 'First place',
    event: 'Thirduni Spotlight 2026',
    project: 'SE7ENX',
    body: 'Awarded for SE7ENX, an intelligent building platform presented as a simulated prototype.',
  },
  nav: [
    { id: 'home', label: 'Home' },
    { id: 'work', label: 'Work' },
    { id: 'light', label: 'Try the Light' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ],
} as const;

export const navigation = site.nav;
