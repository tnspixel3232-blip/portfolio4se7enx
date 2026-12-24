export type Shot = {
  src: string;
  alt: string;
  caption: string;
};

export type ProjectLink = {
  label: string;
  href: string;
  kind: 'repo' | 'demo' | 'community';
};

export type Project = {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  tech: string[];
  shots: Shot[];
  links: ProjectLink[];
  achievement?: string;
  note?: string;
};

/**
 * Four projects. Each entry says what it is and what has actually been
 * verified — the descriptions follow the public repositories.
 */
export const projects: Project[] = [
  {
    id: 'se7enx',
    index: '01',
    title: 'SE7ENX',
    subtitle: 'Intelligent building platform',
    description:
      'An intelligent building platform exploring natural interaction, building automation and digital twins — a dashboard, a device layer and a spatial view of the building.',
    tech: ['React · Three.js', 'KNX · MQTT', 'Digital twin'],
    shots: [
      {
        src: '/images/se7enx/home-dashboard.webp',
        alt: 'SE7ENX dashboard with building overview and device controls',
        caption: 'Dashboard — rooms, devices and building state',
      },
      {
        src: '/images/se7enx/devices.webp',
        alt: 'SE7ENX device list with lighting, shutters and climate controls',
        caption: 'Device layer',
      },
      {
        src: '/images/se7enx/simulation.webp',
        alt: 'SE7ENX simulated device states',
        caption: 'Simulation mode',
      },
    ],
    links: [
      { label: 'Repository', href: 'https://github.com/Ab40D/se7enx-development', kind: 'repo' },
      { label: 'Community', href: 'https://discord.gg/mbAgnsdsG', kind: 'community' },
    ],
    achievement: 'First Place — Thirduni Spotlight 2026',
    note: 'Prototype: device states and several protocol integrations are simulated. The dashboard, device and room views, the 2D building twin and the account layer are implemented and verified in the repository.',
  },
  {
    id: 'aurel',
    index: '02',
    title: 'AUREL HOUSE',
    subtitle: 'Five-level digital twin',
    description:
      'A five-level digital twin and building management project combining architectural visualisation with engineering monitoring concepts — technical plant to rooftop mechanical.',
    tech: ['Digital twin', 'KNX integration', 'Monitoring'],
    shots: [
      {
        src: '/images/aurel/01-main-3d-cutaway.webp',
        alt: 'AUREL HOUSE five-level architectural cutaway',
        caption: 'Five-level cutaway',
      },
      {
        src: '/images/aurel/07-operations-energy-analytics.webp',
        alt: 'AUREL HOUSE operations and energy analytics view',
        caption: 'Operations and energy view',
      },
      {
        src: '/images/aurel/05-twin-2d-5level-cutaway.webp',
        alt: 'AUREL HOUSE 2D building twin',
        caption: '2D building twin',
      },
    ],
    links: [{ label: 'Repository', href: 'https://github.com/Ab40D/aurel-house-smart-hotel-bms', kind: 'repo' }],
    note: 'A prototype and integration interface — it does not certify physical commissioning of the building.',
  },
  {
    id: 'neurohand',
    index: '03',
    title: 'NEUROHAND',
    subtitle: 'Gesture learning studio',
    description:
      'An experimental 3D gesture-learning studio exploring computer vision and natural human–computer interaction, with a procedural hand that can be taught new gestures.',
    tech: ['MediaPipe', 'Three.js', 'Python'],
    shots: [
      {
        src: '/images/neurohand/neo01.webp',
        alt: 'NEUROHAND procedural hand interface',
        caption: 'Procedural hand and gesture capture',
      },
    ],
    links: [
      { label: 'Repository', href: 'https://github.com/Ab40D/NEUROHAND', kind: 'repo' },
      { label: 'Watch demo', href: 'https://www.youtube.com/watch?v=6DZNtQNQqWQ', kind: 'demo' },
    ],
  },
  {
    id: 'nexora',
    index: '04',
    title: 'NEXORA',
    subtitle: 'Local-first interaction platform',
    description:
      'A local-first smart-building platform exploring connected devices and intuitive interaction — voice, gestures and spatial feedback behind one interface.',
    tech: ['Local-first', 'IoT', '3D interface'],
    shots: [
      { src: '/images/nexora/01.webp', alt: 'NEXORA interface', caption: 'Interface' },
      { src: '/images/nexora/02.webp', alt: 'NEXORA device view', caption: 'Connected devices' },
    ],
    links: [{ label: 'Repository', href: 'https://github.com/Ab40D/NEXORA', kind: 'repo' }],
    note: 'An experimental platform under active development.',
  },
];

export const projectById = (id: string) => projects.find((project) => project.id === id);
