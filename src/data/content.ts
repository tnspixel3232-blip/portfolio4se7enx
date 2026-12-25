/* ------------------------------------------------------------------
   Content & data — single source of truth for the portfolio
------------------------------------------------------------------ */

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
