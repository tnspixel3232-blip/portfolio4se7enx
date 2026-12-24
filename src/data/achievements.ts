export type Achievement = {
  year: string;
  rank: string;
  title: string;
  event: string;
  detail: string;
  place: string;
};

export const achievements: Achievement[] = [
  {
    year: '2026',
    rank: '01',
    title: 'First Place',
    event: 'Thirduni Spotlight',
    detail:
      'SE7ENX was selected as the winning project of Thirduni Spotlight 2026, delivered with the U.S. Department of State and the U.S. Embassy in Algiers.',
    place: 'THIRDUNI COMMUNITY · 2026',
  },
  {
    year: '2025',
    rank: '02',
    title: 'First Place',
    event: 'University Entrepreneurship Competition',
    detail:
      'First place at the university entrepreneurship competition organised by the Centre de Développement de l’Entrepreneuriat (CDE), November 2025.',
    place: 'CENTRE DE DÉVELOPPEMENT DE L’ENTREPRENEURIAT · EL BAYADH',
  },
];

export const credentials = [
  { label: 'Google IT Support Professional Certificate', note: 'CERTIFICATION' },
  { label: 'Node-RED Fundamentals & Advanced', note: 'CERTIFICATION' },
  { label: 'KNX ETS eCampus', note: 'TRAINING' },
  { label: 'SONELTECH — PLC Level 1', note: 'TRAINING · BIR TOUTA, SEP 2026' },
  { label: 'Thirduni Applied AI Programme', note: 'PROGRAMME' },
];

export type TimelineItem = {
  period: string;
  title: string;
  organisation: string;
  kind: 'EDUCATION' | 'EXPERIENCE' | 'TRAINING' | 'RECOGNITION';
  detail: string;
  current?: boolean;
};

/* Ordered newest first. Every entry is supported by the CV or the public
   repositories; nothing here is inferred. */
export const timeline: TimelineItem[] = [
  {
    period: '2026 — PRESENT',
    title: 'M1 — Embedded Systems',
    organisation: 'Centre Universitaire Nour Bachir, El Bayadh',
    kind: 'EDUCATION',
    detail:
      'Master 1 in embedded systems, building on industrial equipment electronics: firmware, industrial protocols and system integration.',
    current: true,
  },
  {
    period: 'OCT 2026 — PRESENT',
    title: 'Technical Instructor — Networks & Internet',
    organisation: 'CFPA Chetit Mebarka',
    kind: 'EXPERIENCE',
    detail:
      'Practical training in computer networks and Internet fundamentals: IPv4 addressing, subnet masks, MAC addressing, DNS and default gateways.',
    current: true,
  },
  {
    period: 'SEP 2026',
    title: 'PLC Level 1',
    organisation: 'SONELTECH, Bir Touta',
    kind: 'TRAINING',
    detail: 'Industrial PLC training — programme structure, I/O wiring and PLC fundamentals on training hardware.',
  },
  {
    period: 'DEC 2025',
    title: 'SCADA Observation',
    organisation: 'Sonelgaz / SAEGD',
    kind: 'EXPERIENCE',
    detail: 'Observed industrial SCADA operations and control-room workflows in a utility environment.',
  },
  {
    period: 'NOV 2025',
    title: 'First Place — Entrepreneurship Competition',
    organisation: 'Centre de Développement de l’Entrepreneuriat (CDE)',
    kind: 'RECOGNITION',
    detail: 'First place at the university entrepreneurship competition with an engineering project.',
  },
  {
    period: 'SEP 2025 — PRESENT',
    title: 'Assistant',
    organisation: 'GAM Assurances, El Bayadh',
    kind: 'EXPERIENCE',
    detail: 'Day-to-day administrative and operational support in an insurance environment.',
    current: true,
  },
  {
    period: '2023 — 2026',
    title: 'BSc — Industrial Equipment Electronics',
    organisation: 'Centre Universitaire Nour Bachir, El Bayadh',
    kind: 'EDUCATION',
    detail:
      'Electronics of industrial equipment: sensors, actuators, industrial wiring, control and automation fundamentals.',
  },
  {
    period: '—',
    title: 'IT Support',
    organisation: 'CODA Systems',
    kind: 'EXPERIENCE',
    detail: 'Technical support in an IT services environment — systems, users and troubleshooting.',
  },
];

export const technicalAreas = [
  'Embedded Systems',
  'PLC',
  'CODESYS',
  'KNX',
  'BMS',
  'SCADA',
  'IoT',
  'MQTT',
  'Python',
  'FastAPI',
  'Linux',
  'Proxmox',
  'Three.js',
  'Computer Vision',
];

export const labEnvironment = [
  'WAGO modular and compact PLCs',
  'KNX training suitcase',
  'ZimaBoard / Proxmox',
  'Shelly Gen3 2PM',
  'Linux-based tooling',
];
