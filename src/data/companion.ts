import type { NodePose } from '../scenes/guide/NodeModel';

/**
 * NODE's scripted lines. NODE is a guide, not a live assistant: every line is
 * written in advance, tied to a section that actually exists on the page.
 */
export type CompanionLine = {
  id: string;
  text: string;
  pose: NodePose;
};

export const companionLines: CompanionLine[] = [
  {
    id: 'enter',
    text: "Welcome. I'm NODE. Let's explore the engineering work together — you can ignore me and scroll.",
    pose: 'greet',
  },
  {
    id: 'building',
    text: 'Five levels, one system. Hover a level to inspect it, or select one to open the details.',
    pose: 'point',
  },
  {
    id: 'works',
    text: 'Eight documented builds, each labelled by what has actually been verified.',
    pose: 'talk',
  },
  {
    id: 'se7enx',
    text: 'This is SE7ENX, an intelligent building platform. Follow the loop from human intent to feedback.',
    pose: 'talk',
  },
  {
    id: 'thirduni',
    text: 'A simulated prototype, awarded First Place at Thirduni Spotlight 2026. Simulated — and labelled that way.',
    pose: 'greet',
  },
  {
    id: 'aurel',
    text: 'Here you can explore a five-level digital twin and its building management concepts.',
    pose: 'point',
  },
  {
    id: 'nexora',
    text: 'NEXORA: one local-first interface for voice, gestures and 3D feedback. Still in development.',
    pose: 'think',
  },
  {
    id: 'neurohand',
    text: 'Take a look at how hand gestures become interactive inputs. Try the poses below the hand.',
    pose: 'think',
  },
  {
    id: 'sign-language',
    text: 'Two handshapes, one decision. This is a static prototype — not a sign-language translator.',
    pose: 'talk',
  },
  {
    id: 'gesture-lighting',
    text: 'From camera to lamp: gesture, Home Assistant, Shelly, physical light. Watch the chain.',
    pose: 'point',
  },
  {
    id: 'mqtt',
    text: 'Commands travel across the network. Follow the path from Node-RED to the device on the floor.',
    pose: 'point',
  },
  {
    id: 'signal',
    text: 'Seven stages from human intent to physical feedback. Select a stage to see the project behind it.',
    pose: 'talk',
  },
  {
    id: 'recognition',
    text: 'The work has been recognised twice. Both awards are documented, nothing else is claimed.',
    pose: 'greet',
  },
  {
    id: 'trajectory',
    text: 'Experience and education, in order — training, field observation and teaching.',
    pose: 'talk',
  },
  {
    id: 'about',
    text: 'The person behind the systems: local-first, interoperability, human-centred interfaces, hardware honesty.',
    pose: 'idle',
  },
  {
    id: 'contact',
    text: "Interested in collaborating? Let's connect. The links are real and monitored.",
    pose: 'point',
  },
];

/** The sections NODE watches, in page order. */
export const companionSections = [
  'enter',
  'building',
  'works',
  'se7enx',
  'thirduni',
  'aurel',
  'nexora',
  'neurohand',
  'sign-language',
  'gesture-lighting',
  'mqtt',
  'signal',
  'recognition',
  'trajectory',
  'about',
  'contact',
] as const;

export const companionLineFor = (id: string): CompanionLine =>
  companionLines.find((line) => line.id === id) ?? companionLines[0];
