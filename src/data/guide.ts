export type NodePose = 'idle' | 'greet' | 'point' | 'think' | 'talk' | 'look';

export type GuideChapter = {
  id: string;
  label: string;
  heading: string;
  text: string;
  target: string;
  pose: NodePose;
};

/* All narration is scripted and factual. NODE is not a live assistant and
   does not improvise. */
export const guideChapters: GuideChapter[] = [
  {
    id: 'intro',
    label: '00 / Welcome',
    heading: 'A guide, not a chatbot',
    text: "Welcome. I'm NODE, the guide to this engineering world. Everything here is built from documented work — including the parts that are still experiments.",
    target: 'building',
    pose: 'greet',
  },
  {
    id: 'building',
    label: '01 / The building',
    heading: 'Five levels, one system',
    text: 'This building has five levels, from technical plant to operations. Each level maps to a layer of the work: the physical installation, the human interface, automation, the digital twin, and what the building reports over time.',
    target: 'building',
    pose: 'point',
  },
  {
    id: 'se7enx',
    label: '02 / SE7ENX',
    heading: 'The flagship platform',
    text: 'This is SE7ENX, an intelligent building platform exploring how people can interact with connected spaces through voice, gestures and digital interfaces.',
    target: 'se7enx',
    pose: 'talk',
  },
  {
    id: 'aurel',
    label: '03 / AUREL HOUSE',
    heading: 'Spatial digital twin',
    text: 'AUREL HOUSE is a five-level digital twin project combining architectural visualisation with building management concepts. Fifty-two KNX integration points, and a write-protected command path.',
    target: 'aurel',
    pose: 'point',
  },
  {
    id: 'neurohand',
    label: '04 / NEUROHAND',
    heading: 'Gesture learning',
    text: 'NEUROHAND is an experimental gesture-learning environment using computer vision and interactive 3D articulation. You can teach it your own gestures.',
    target: 'neurohand',
    pose: 'think',
  },
  {
    id: 'thirduni',
    label: '05 / Thirduni',
    heading: 'First Place, 2026',
    text: 'SE7ENX received First Place at Thirduni Spotlight 2026. The prototype is simulated, and it is labelled that way on every screen.',
    target: 'thirduni',
    pose: 'greet',
  },
  {
    id: 'signal',
    label: '06 / Signal path',
    heading: 'How a command travels',
    text: 'Every project here follows the same chain: a human input, a sensor, processing, a controller, communication, a physical device, and feedback. Select a stage to see which project proves it.',
    target: 'signal',
    pose: 'talk',
  },
  {
    id: 'contact',
    label: '07 / Contact',
    heading: 'The way out',
    text: "If you're building something in this space — smart buildings, embedded control, human interfaces — the contact section is open. Engineering through experimentation.",
    target: 'contact',
    pose: 'point',
  },
];
