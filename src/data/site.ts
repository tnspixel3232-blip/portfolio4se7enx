export const site = {
  name: 'Abdelkhalek Mammeri',
  handle: 'AB40D',
  role: 'Embedded Systems / IIoT / Smart Building Automation',
  location: 'El Bayadh, Algeria',
  coordinates: '33.6800 N / 1.0200 E',
  title: 'Engineering, Embedded Systems & Intelligent Automation',
  description:
    'Explore the engineering projects of Abdelkhalek Mammeri, spanning smart buildings, embedded systems, IoT, digital twins, automation and human-computer interaction.',
  year: '2026',
  url: 'https://se7en-bay.vercel.app/',
  links: {
    github: 'https://github.com/Ab40D',
    linkedin: 'https://www.linkedin.com/in/abdelkhalekmammeri/',
    discord: 'https://discord.gg/mbAgnsdsG',
    site: 'https://se7en-bay.vercel.app/',
  },
  /* A verified contact link is used instead of an invented email address.
     To enable a mailto CTA, add a verified address in `contactEmail` — the
     Contact section renders it only when this string is non-empty. */
  contactEmail: '',
  /* The CV supplied by Abdelkhalek Mammeri, served as a static file. */
  cv: '/cv/Abdelkhalek-Mammeri-CV.pdf',
  intro:
    "I'm an electronics and embedded-systems student exploring the intersection of hardware, software, automation and intelligent environments.",
  introSecondary: [
    'My projects range from physical device integration and embedded control to interactive digital twins and human-machine interfaces.',
    'I enjoy building systems that go beyond a screen and exploring how technology can become more natural and accessible.',
  ],
  approach: [
    {
      label: 'LOCAL-FIRST RELIABILITY',
      body: 'Keep essential building functions available without cloud dependency. The bridge, the broker and the twin are designed to run on local infrastructure.',
    },
    {
      label: 'INTEROPERABILITY',
      body: 'Connect field devices, industrial protocols, APIs and software services — KNX, MQTT, Home Assistant, Shelly and REST behind one interaction layer.',
    },
    {
      label: 'HUMAN-CENTRED HMI',
      body: 'Make complex building systems easier to understand and operate, through voice, gesture, spatial visualisation and accessible interfaces.',
    },
    {
      label: 'HARDWARE HONESTY',
      body: 'Simulated values are labelled simulated. Live hardware feedback is reported as live only when the physical integration has actually been verified.',
    },
  ],
} as const;

export const navigation = [
  { id: 'enter', index: '00', label: 'Home' },
  { id: 'building', index: '01', label: 'Building' },
  { id: 'works', index: '02', label: 'Projects' },
  { id: 'signal', index: '03', label: 'Signal' },
  { id: 'recognition', index: '04', label: 'Recognition' },
  { id: 'trajectory', index: '05', label: 'Experience' },
  { id: 'about', index: '06', label: 'About' },
  { id: 'contact', index: '07', label: 'Contact' },
] as const;

export type BuildingLevel = {
  code: string;
  index: string;
  name: string;
  system: string;
  description: string;
  nodes: string;
  href: string;
};

/* The five levels of the hero building. Each level maps to a real part of the
   work and links to the section of the site where that work is documented. */
export const buildingLevels: BuildingLevel[] = [
  {
    code: 'L0',
    index: '00',
    name: 'Technical Plant',
    system: 'INFRASTRUCTURE / POWER / DISTRIBUTION',
    description:
      'Ground level. Distribution boards, power monitoring and field wiring — where the physical world meets the protocol stack.',
    nodes: '08 nodes',
    href: '#trajectory',
  },
  {
    code: 'L1',
    index: '01',
    name: 'Human Interface',
    system: 'VOICE / GESTURE / TOUCH / LANGUAGE',
    description:
      'The layer people actually touch. Speech, hands, spatial interfaces and four languages, including right-to-left Arabic.',
    nodes: '12 nodes',
    href: '#se7enx',
  },
  {
    code: 'L2',
    index: '02',
    name: 'Automation',
    system: 'KNX / MQTT / SHELLY / HOME ASSISTANT',
    description:
      'Where intent becomes a telegram or a topic. Group addresses, allowlists, command routing and confirmed state read-back.',
    nodes: '16 nodes',
    href: '#se7enx',
  },
  {
    code: 'L3',
    index: '03',
    name: 'Digital Twin',
    system: '3D SPATIAL MODEL / SYSTEM STATE',
    description:
      'The building as a readable object: five levels, 52 integration points, 2D and 3D representations of what is actually happening.',
    nodes: '21 nodes',
    href: '#aurel',
  },
  {
    code: 'L4',
    index: '04',
    name: 'Operations',
    system: 'MONITORING / ENERGY / MAINTENANCE',
    description:
      'What the building reports over time. Energy, water, faults, work orders and the difference between monitoring and command.',
    nodes: '09 nodes',
    href: '#aurel',
  },
];
