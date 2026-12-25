/* ------------------------------------------------------------------
   Content & data — single source of truth for the portfolio
------------------------------------------------------------------ */

export type RoomId =
  | 'smart-living'
  | 'building-control'
  | 'natural-interaction'
  | 'operations-lab';

export interface Room {
  id: RoomId;
  num: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  concepts: { term: string; detail: string }[];
  /** Vertical placement — 0 = bottom */
  floor: number;
  status: string;
}

export const ROOMS: Room[] = [
  {
    id: 'smart-living',
    num: '01',
    title: 'Smart Living Suite',
    shortTitle: 'Smart Living',
    tagline: 'Intelligent everyday space',
    description:
      'Imagine a room that understands its environment and responds naturally to the people inside it. Lighting, comfort scenarios and connected devices adapt on their own, guided by the room’s occupants — not the other way around.',
    concepts: [
      { term: 'Smart lighting', detail: 'Adaptive scenes and occupancy-aware lighting control.' },
      { term: 'Presence detection', detail: 'Presence and occupancy sensing at room level.' },
      { term: 'Automation', detail: 'Comfort scenarios that switch on when you arrive.' },
      { term: 'Connected devices', detail: 'Smart switches and sensors on one local bus.' },
    ],
    floor: 0,
    status: 'SIMULATION',
  },
  {
    id: 'building-control',
    num: '02',
    title: 'Building Control Center',
    shortTitle: 'Control Center',
    tagline: 'The building’s automation brain',
    description:
      'One intelligent interface connecting the systems that make a building work. Lighting groups, HVAC, blinds and sensors converge on a central view — operators see the whole building from one place.',
    concepts: [
      { term: 'KNX lighting', detail: 'KNX-based lighting and blinds control.' },
      { term: 'HVAC & sensors', detail: 'Environmental monitoring and control concepts.' },
      { term: 'Centralised monitoring', detail: 'One screen for the whole building.' },
      { term: 'Automatisation', detail: 'Occupancy and time-based building scenarios.' },
    ],
    floor: 1,
    status: 'SIMULATION',
  },
  {
    id: 'natural-interaction',
    num: '03',
    title: 'Natural Interaction Room',
    shortTitle: 'Natural Interaction',
    tagline: 'Beyond the switch',
    description:
      'Control should feel natural. Your voice, gestures and touch become interfaces to the spaces around you — a building you converse with, not one you operate.',
    concepts: [
      { term: 'Voice commands', detail: 'Talking to the building instead of pressing buttons.' },
      { term: 'Hand gestures', detail: 'Proximity and gesture-based control concepts.' },
      { term: 'Touch interfaces', detail: 'Screens and surfaces as direct controls.' },
      { term: '3D visualization', detail: 'Live 3D building models for full context.' },
    ],
    floor: 2,
    status: 'SIMULATION',
  },
  {
    id: 'operations-lab',
    num: '04',
    title: 'SE7ENX Operations Lab',
    shortTitle: 'Operations Lab',
    tagline: 'The infrastructure behind the vision',
    description:
      'An intelligent building needs a reliable foundation: local control, connected systems and transparent operation. The lab ties devices, networks and permissions together — locally first.',
    concepts: [
      { term: 'Local-first architecture', detail: 'The building works even without cloud.' },
      { term: 'MQTT & device integrations', detail: 'Shelly, ESP32 and Home Assistant on one bus.' },
      { term: 'KNX communication', detail: 'Bridges to legacy and modern building systems.' },
      { term: 'Security & logs', detail: 'Permissions, event logs and system monitoring.' },
    ],
    floor: 3,
    status: 'SIMULATION',
  },
];

export const TECH_LIST = [
  'KNX',
  'MQTT',
  'Node-RED',
  'Home Assistant',
  'Shelly',
  'ESP32',
  'Arduino',
  'Python',
  'TypeScript',
  'Three.js',
  'Docker',
  'IoT',
];

export const CONTACTS = [
  {
    id: 'email',
    label: 'Email',
    value: 'abdelkhalekmammeri@gmail.com',
    href: 'mailto:abdelkhalekmammeri@gmail.com',
    external: false,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    value: 'linkedin.com/in/abdelkhalekmammeri',
    href: 'https://www.linkedin.com/in/abdelkhalekmammeri/',
    external: true,
  },
  {
    id: 'github',
    label: 'GitHub',
    value: 'github.com/Ab40D',
    href: 'https://github.com/Ab40D',
    external: true,
  },
  {
    id: 'youtube',
    label: 'YouTube',
    value: 'youtube.com/@abdelkhalekmammeri',
    href: 'https://www.youtube.com/@abdelkhalekmammeri',
    external: true,
  },
  {
    id: 'facebook',
    label: 'Facebook',
    value: 'facebook.com/Se7enXxX',
    href: 'https://www.facebook.com/Se7enXxX',
    external: true,
  },
] as const;

export const SE7ENX_URL = 'https://se7enx-community-preview.vercel.app/';

export const HERO_INTRO =
  "I'm Abdelkhalek Mammeri, an electronics graduate from Algeria passionate about connecting the physical and digital worlds. My interests include IoT, embedded systems, industrial automation, and smart buildings.";
