export type VerificationLevel = 'verified' | 'fake' | 'simulated' | 'hardware' | 'absent';

export type VerificationRow = {
  label: string;
  level: VerificationLevel;
  note: string;
};

export type Shot = {
  src: string;
  alt: string;
  caption: string;
  wide?: boolean;
  portrait?: boolean;
  fit?: 'cover' | 'contain';
};

export type ProjectVariant = 'flagship' | 'award' | 'twin' | 'split' | 'hand' | 'pipeline' | 'device' | 'network';

export type Project = {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  positioning: string;
  year: string;
  status: string;
  kind: string;
  variant: ProjectVariant;
  what: string;
  how: string;
  why: string;
  dimensions?: { label: string; body: string }[];
  tech: string[];
  shots: Shot[];
  links: { label: string; href: string; kind: 'repo' | 'video' | 'community' | 'award' }[];
  verification?: VerificationRow[];
  details: { label: string; items: string[] }[];
  note?: string;
};

export const verificationLabels: Record<VerificationLevel, string> = {
  verified: 'VERIFIED',
  fake: 'FAKE / PROTOCOL MOCK',
  simulated: 'SIMULATED',
  hardware: 'HARDWARE PENDING',
  absent: 'NOT IMPLEMENTED',
};

export const projects: Project[] = [
  {
    id: 'se7enx',
    index: '01',
    title: 'SE7ENX',
    subtitle: 'Intelligent building platform',
    positioning: 'An intelligent building platform designed to make spaces more connected, accessible and intuitive.',
    year: '2026',
    status: 'COMMUNITY PREVIEW / ACTIVE',
    kind: 'PLATFORM',
    variant: 'flagship',
    what:
      'A local-first building management platform that unifies device control, automation and human interaction in one interface — a web dashboard, a Python bridge that speaks KNX and MQTT, and an interaction layer built around voice, gesture and space.',
    how:
      'A Next.js dashboard talks to a self-hosted SE7ENX Bridge over the local network. The bridge pairs with a code, keeps an allowlist of KNX group addresses and fans commands out to KNX (via xknx and a KNXnet/IP interface), MQTT, Home Assistant and Shelly devices. A device command is only reported as confirmed when the device itself reads back the new state.',
    why:
      'Most building automation assumes a trained operator and a dedicated app per system. SE7ENX explores the opposite: a building you can talk to, point at and read, that keeps working when the internet does not.',
    dimensions: [
      {
        label: 'HUMAN INTERACTION',
        body: 'Voice interaction through the browser speech API, hand gestures through MediaPipe, and a four-language interface (EN / FR / AR / DZ) with right-to-left Arabic. Gesture recognition is verified with synthetic video — not yet measured with real users.',
      },
      {
        label: 'BUILDING AUTOMATION',
        body: 'KNX with group-address allowlists, MQTT with confirmation only by state topic, Home Assistant over WebSocket, Shelly Gen1 and Gen2+, and Node-RED webhooks. Implemented against protocol fakes; physical actuators still need commissioning.',
      },
      {
        label: 'DIGITAL TWIN',
        body: 'A 2D building twin with floor filtering and room focus is verified, and a 3D lamp twin reflects reported device colour. A 3D whole-building twin does not exist yet — this portfolio’s building is an illustration, not a product feature.',
      },
    ],
    tech: ['Next.js', 'TypeScript', 'Python', 'FastAPI', 'xknx', 'MQTT', 'MediaPipe', 'Web Speech', 'Docker', 'PWA', 'Android'],
    shots: [
      {
        src: '/images/se7enx/home-dashboard.webp',
        alt: 'SE7ENX dashboard showing device cards labelled simulated, with a real-hardware / fake-studio status bar.',
        caption: 'Dashboard — every card states the provenance of its state: real hardware, fake protocol, or simulated.',
        wide: true,
      },
      {
        src: '/images/se7enx/live-knx.webp',
        alt: 'SE7ENX interface showing live KNX confirmation from a bridged light.',
        caption: 'Live KNX path — confirmation is only claimed after the device reports back.',
      },
      {
        src: '/images/se7enx/rgb-controls.webp',
        alt: 'Colour control panel for a smart light, with colour, temperature and effect controls.',
        caption: 'Colour and temperature control, refused before sending when a value is out of range.',
      },
      {
        src: '/images/se7enx/arabic-rtl.webp',
        alt: 'SE7ENX interface in Arabic with right-to-left layout.',
        caption: 'Arabic interface with right-to-left layout — one of four supported language sets.',
      },
      {
        src: '/images/se7enx/connectivity.webp',
        alt: 'Pairing wizard performing a connectivity test against a bridge.',
        caption: 'Pairing wizard — connectivity test before any command is allowed.',
      },
      {
        src: '/images/se7enx/devices.webp',
        alt: 'Appliance device list showing relays, dimmers and covers.',
        caption: 'Device management from the appliance build, with an emergency stop on the client.',
      },
      {
        src: '/images/se7enx/simulation.webp',
        alt: 'Simulation mode of the SE7ENX dashboard.',
        caption: 'Simulation mode — a browser-only hub that mirrors the real API.',
      },
      {
        src: '/images/se7enx/mobile-360.webp',
        alt: 'SE7ENX mobile layout on a 360 pixel wide viewport.',
        caption: 'Mobile layout at 360 px — the dashboard, not the twin, is the primary mobile view.',
        portrait: true,
      },
    ],
    links: [
      { label: 'REPOSITORY', href: 'https://github.com/Ab40D/se7enx-development', kind: 'repo' },
      { label: 'COMMUNITY', href: 'https://discord.gg/mbAgnsdsG', kind: 'community' },
    ],
    verification: [
      {
        label: 'Dashboard, devices, rooms, accounts, roles, audit ledger',
        level: 'verified',
        note: 'Unit tests and Playwright against the real code.',
      },
      {
        label: '2D building twin, 3D lamp twin, automations, health and energy centre',
        level: 'verified',
        note: 'Model unit tests, Playwright with software WebGL, demo E2E.',
      },
      {
        label: 'KNX switching, brightness, relative dimming (no colour)',
        level: 'fake',
        note: 'Real xknx against a protocol-level fake interface. Physical actuators not commissioned.',
      },
      {
        label: 'MQTT, Home Assistant, Shelly integrations',
        level: 'fake',
        note: 'Real Mosquitto and fake servers built from vendor documentation. No physical devices yet.',
      },
      {
        label: 'Public demo hub, locks and security alarm',
        level: 'simulated',
        note: 'Browser-only demo. Sensitive commands require confirmation.',
      },
      {
        label: '3D whole-building twin, KNX colour, Tuya',
        level: 'absent',
        note: 'Documented as not implemented in the current release.',
      },
    ],
    details: [
      {
        label: 'SECURITY POSTURE',
        items: [
          'Every sensitive bridge endpoint requires a session; foreign origins are rejected.',
          'Group addresses are default-deny for reads and writes; tokens are random 256-bit values stored hashed.',
          'Requests are strictly validated with a 16 KiB body limit, and negative KNX confirmations are reported as errors — never as success.',
          'The published audit documents open risks: Home Assistant tokens in browser storage, stale cached state, plain-HTTP default transport and a client-side emergency stop.',
        ],
      },
      {
        label: 'HONEST STATUS',
        items: [
          'Implementation is verified against the code, and integrations are verified against protocol fakes.',
          'Real KNX actuators, real Home Assistant instances and real Shelly families have not been commissioned.',
          'The 3D whole-building twin does not exist yet; only the single-lamp 3D view does.',
          'PWA is untested on physical phones; the Android client builds in CI but has never run on a device.',
        ],
      },
    ],
    note: 'Statuses above paraphrase docs/FEATURE_MATRIX.md and docs/HARDWARE_TEST_MATRIX.md as of the 2026-12-23 release candidate.',
  },
  {
    id: 'thirduni',
    index: '02',
    title: 'SE7ENX × THIRDUNI',
    subtitle: 'Open Smart Building Lab prototype',
    positioning:
      'A human-to-building interaction prototype: a browser 3D room you can speak to and point at, built for the Thirduni Community.',
    year: '2026',
    status: 'AWARDED / PROTOTYPE',
    kind: 'PROTOTYPE',
    variant: 'award',
    what:
      'An interactive smart-building prototype that combines a browser-based 3D room, graphical controls, voice commands and hand gestures, in English, French, Arabic and Algerian Darija.',
    how:
      'A React and Three.js scene represents a room and its devices — lights, dimmers, shutters and plugs. Interaction arrives through three channels: pointer and keyboard on the 3D objects, browser speech recognition for commands, and MediaPipe hand tracking through the camera. Zustand keeps device state consistent across the input methods.',
    why:
      'Interacting with a building should not require a manual. The prototype asks whether a unified, natural interface can make building automation understandable to someone who has never heard of a group address.',
    tech: ['React', 'TypeScript', 'Vite', 'Three.js', 'React Three Fiber', 'Zustand', 'MediaPipe', 'Web Speech'],
    shots: [],
    links: [
      { label: 'REPOSITORY', href: 'https://github.com/Ab40D/SE7ENX-Thirduni-Demo-', kind: 'repo' },
      { label: 'WATCH DEMO', href: 'https://www.youtube.com/watch?v=jmIqzMuaxs8&t=7s', kind: 'video' },
    ],
    details: [
      {
        label: 'WHAT IS SIMULATED',
        items: [
          'Device states in this demo are simulated; the prototype does not directly control physical building devices.',
          'KNX, Home Assistant, Shelly, Tuya, MQTT, Node-RED, PLC and SCADA integrations are not claimed as working features of this demo.',
          'Voice and camera interaction depend on browser support, permissions and the processing environment.',
          'The prototype must not be used for safety-critical operations, security systems, alarms or real building control.',
        ],
      },
      {
        label: 'INTERACTION CHANNELS',
        items: [
          '3D room: select and control devices in the scene.',
          'Voice: supported commands through the browser speech API.',
          'Gesture: camera-based hand tracking as an experimental hands-free method.',
          'Language: English, French, Arabic and Algerian Darija, with right-to-left layout for Arabic.',
        ],
      },
    ],
    note: 'Labelled as a simulated prototype throughout — no physical hardware is controlled by this demo.',
  },
  {
    id: 'aurel',
    index: '03',
    title: 'AUREL HOUSE',
    subtitle: 'Spatial Digital Twin & Building Management System',
    positioning: 'Spatial Digital Twin & Building Management System for a five-level hospitality property.',
    year: '2026',
    status: 'PROTOTYPE / LOCAL-FIRST',
    kind: 'DIGITAL TWIN',
    variant: 'twin',
    what:
      'A local-first platform that represents a five-level hotel as a live spatial object: architecture, building systems, operational information, equipment monitoring and engineering workflows in one interface.',
    how:
      'React and React Three Fiber render the property as a cutaway, an exterior, an exploded five-level view and a 2D twin. A FastAPI service with SQLite in WAL mode holds 52 defined KNX integration points, 39 registered assets, scenarios and analytics; KNXnet/IP through xknx supplies building data, and WebSocket pushes state to the interface.',
    why:
      'A building is easier to operate when its data has a place. AUREL HOUSE explores whether spatial context — this room, this level, this asset — makes monitoring and engineering decisions faster and less ambiguous than a table alone.',
    dimensions: [
      { label: 'GROUND', body: 'Technical plant and infrastructure — pumps, tanks, distribution and UPS.' },
      { label: 'LEVEL 01', body: 'Restaurant and commercial kitchen, with occupancy-aware services.' },
      { label: 'LEVEL 02', body: 'Guest rooms R201 to R206, with room status monitoring.' },
      { label: 'LEVEL 03', body: 'Executive suites S301 to S304.' },
      { label: 'ROOFTOP', body: 'Mechanical and building services, including standby generation.' },
    ],
    tech: ['React', 'TypeScript', 'Three.js', 'React Three Fiber', 'FastAPI', 'SQLite', 'KNXnet/IP', 'xknx', 'WebSocket'],
    shots: [
      {
        src: '/images/aurel/01-main-3d-cutaway.webp',
        alt: 'AUREL HOUSE 3D architectural cutaway of a five-level building with coloured device nodes on each floor.',
        caption: 'Cutaway — the whole property as one inspectable object, with device nodes per level.',
        wide: true,
      },
      {
        src: '/images/aurel/02-main-3d-exterior.webp',
        alt: 'Exterior 3D visualisation of the AUREL HOUSE property.',
        caption: 'Exterior view — the same model, read architecturally.',
      },
      {
        src: '/images/aurel/03-exploded-5level-3d.webp',
        alt: 'Exploded five-level view of the building with floors separated vertically.',
        caption: 'Exploded five-level view, used here as the inspiration for this portfolio’s hero.',
      },
      {
        src: '/images/aurel/05-twin-2d-5level-cutaway.webp',
        alt: 'Two-dimensional five-level cutaway twin used for navigating floors.',
        caption: '2D twin — navigation and inspection without the 3D cost.',
      },
      {
        src: '/images/aurel/08-engineer-knx-registry.webp',
        alt: 'KNX engineering registry listing group addresses and integration points.',
        caption: 'KNX registry — 52 defined integration points, with write protection by default.',
      },
      {
        src: '/images/aurel/07-operations-energy-analytics.webp',
        alt: 'Operations dashboard with energy, water and maintenance analytics.',
        caption: 'Operations — energy, water, maintenance and building performance.',
      },
      {
        src: '/images/aurel/06-siemens-fire-multizone-3d.webp',
        alt: 'Fire monitoring interface with multiple zones shown in 3D.',
        caption: 'Fire monitoring — a passive, read-only four-channel architecture.',
      },
      {
        src: '/images/aurel/04-scenario-water-failure-asset.webp',
        alt: 'Water failure scenario visualised at asset level in the 3D model.',
        caption: 'Scenario simulation — asset-level fault visualisation and operational response.',
      },
    ],
    links: [{ label: 'REPOSITORY', href: 'https://github.com/Ab40D/aurel-house-smart-hotel-bms', kind: 'repo' }],
    details: [
      {
        label: 'ENGINEERING PRINCIPLES',
        items: [
          'Local-first architecture: local infrastructure, reduced dependency on external services.',
          'Monitoring and command execution are treated as separate functions, with protected write access.',
          'Simulated values are identified as simulated; live hardware feedback is shown as live only when verified.',
          'Fire monitoring is passive and read-only by design.',
        ],
      },
      {
        label: 'SCOPE',
        items: [
          'Screenshots document the interface, the architectural visualisation and the engineering capabilities.',
          'The presence of an integration interface does not certify physical commissioning of the referenced devices.',
          'Failure and recovery scenarios are exercised in the platform, not on a commissioned site.',
        ],
      },
    ],
  },
  {
    id: 'nexora',
    index: '04',
    title: 'NEXORA',
    subtitle: 'Local-first smart building platform',
    positioning: 'One interface, multiple ways to interact with your building.',
    year: '2026',
    status: 'UNDER DEVELOPMENT',
    kind: 'PLATFORM',
    variant: 'split',
    what:
      'An experimental, local-first smart-building platform that brings device control, visual feedback and several interaction methods into one place — evolving from a smart-light experience toward a broader platform.',
    how:
      'A unified interaction layer handles manual controls, voice commands and camera-based hand gestures, while a 3D interface gives visual feedback about the current lighting experience. It is designed to run on a local machine or home server.',
    why:
      'Building automation usually splits device control, automation logic and interfaces across separate apps. NEXORA tests whether a single interaction layer — rather than one application per system — is a better model.',
    tech: ['Next.js', 'TypeScript', 'Three.js', 'MediaPipe', 'Web Speech', 'Docker'],
    shots: [
      {
        src: '/images/nexora/01.webp',
        alt: 'NEXORA introduction screen with a 3D room illustration and a real-light or simulation choice.',
        caption: 'Entry — choose a real light or the simulated experience.',
        wide: true,
      },
      {
        src: '/images/nexora/02.webp',
        alt: 'NEXORA platform interface beyond the introduction screen.',
        caption: 'The platform beyond the introduction.',
      },
      {
        src: '/images/nexora/03.webp',
        alt: 'NEXORA camera and hand-gesture interaction view.',
        caption: 'Camera and hand-gesture interaction.',
      },
    ],
    links: [{ label: 'REPOSITORY', href: 'https://github.com/Ab40D/NEXORA', kind: 'repo' }],
    details: [
      {
        label: 'RELATION TO SE7ENX',
        items: [
          'NEXORA keeps its own identity and is presented separately from SE7ENX.',
          'It shares the underlying engineering interests — local-first operation, unified interaction, visual feedback.',
          'It is under active development; the verification level of individual integrations depends on the current implementation.',
        ],
      },
    ],
  },
  {
    id: 'neurohand',
    index: '05',
    title: 'NEUROHAND',
    subtitle: '3D gesture learning and recognition studio',
    positioning: 'Your hand. Your language.',
    year: '2026',
    status: 'EXPERIMENTAL / LOCAL-FIRST',
    kind: 'HCI STUDIO',
    variant: 'hand',
    what:
      'A gesture learning studio where a hand becomes a programmable interface: capture a movement, name it, assign it a meaning, and teach the recognition system your own gesture vocabulary.',
    how:
      'MediaPipe Tasks Vision tracks 21 hand landmarks in the browser and derives joint angles, abduction, thumb opposition, palm orientation and wrist rotation. Those values drive a fully procedural Three.js hand with hierarchical joints — MCP, PIP and DIP — so the digital hand follows the real one, then plays back captured gestures.',
    why:
      'Gesture interfaces usually come with a fixed vocabulary chosen by someone else. NEUROHAND asks what happens when the vocabulary belongs to the person using it.',
    tech: ['TypeScript', 'Three.js', 'MediaPipe', 'WebGL', 'Computer Vision', 'Kinematics'],
    shots: [
      {
        src: '/images/neurohand/neo01.webp',
        alt: 'NEUROHAND title screen: a graphite mechanical hand emerging from darkness.',
        caption: 'NEUROHAND — the mechanical hand is procedural, generated at runtime.',
        wide: true,
        fit: 'contain',
      },
    ],
    links: [
      { label: 'REPOSITORY', href: 'https://github.com/Ab40D/NEUROHAND', kind: 'repo' },
      { label: 'WATCH DEMO', href: 'https://www.youtube.com/watch?v=6DZNtQNQqWQ', kind: 'video' },
    ],
    details: [
      {
        label: 'TRACKING AND ARTICULATION',
        items: [
          '21 landmarks, two-hand detection, tracking confidence and inference latency.',
          'Exponential smoothing and tracking-loss handling; the most confident hand is selected automatically.',
          'Procedural hand built from hierarchical joints, tapered phalanges, machined joint rings and graphite PBR materials.',
          'Capture, name and teach: user-defined gesture libraries rather than a fixed command set.',
        ],
      },
      {
        label: 'NOTE',
        items: [
          'Recognition quality depends on lighting, camera quality and hand visibility.',
          'The hand on this page is a simplified portfolio illustration, not the NEUROHAND codebase itself.',
        ],
      },
    ],
  },
  {
    id: 'sign-language',
    index: '06',
    title: 'HAND-SIGN RECOGNITION',
    subtitle: 'Two-class static handshape recognition for device control',
    positioning: 'A computer vision and machine learning prototype that maps two predefined handshapes to Arduino commands.',
    year: '2026',
    status: 'RESEARCH PROTOTYPE',
    kind: 'COMPUTER VISION',
    variant: 'pipeline',
    what:
      'A prototype that recognises two static handshapes associated with selected ASL forms and uses them to switch a physical output through an Arduino.',
    how:
      'A webcam frame is processed by MediaPipe into 21 landmarks, normalised into 63 features, and classified by a Random Forest into ON or OFF. Confidence and stability checks gate the command before it is mapped to LIGHT_ON or LIGHT_OFF and sent over USB serial at 9600 baud.',
    why:
      'It is a deliberately small, complete pipeline: camera to classifier to firmware to LED. Small enough to measure honestly, complete enough to show where computer vision stops and embedded control starts.',
    tech: ['Python', 'OpenCV', 'MediaPipe', 'scikit-learn', 'NumPy', 'Arduino', 'C++'],
    shots: [
      {
        src: '/images/sign/flowchart.webp',
        alt: 'Flowchart of the hand-sign recognition pipeline from camera capture to Arduino output.',
        caption: 'Documented pipeline — landmark extraction, feature normalisation, classification, serial command.',
      },
      {
        src: '/images/sign/architecture.webp',
        alt: 'System architecture diagram of the recognition prototype.',
        caption: 'System architecture from the project documentation.',
      },
    ],
    links: [{ label: 'REPOSITORY', href: 'https://github.com/Ab40D/sign-language-recognition', kind: 'repo' }],
    details: [
      {
        label: 'SCOPE AND TERMINOLOGY',
        items: [
          'Two predefined static handshapes. Not a general-purpose American Sign Language translator.',
          'No grammar, no sentences, no facial expressions, no continuous signing.',
          'A simulation mode allows development without connected hardware.',
          'Modules are separated into vision, recognition, command processing and hardware communication.',
        ],
      },
    ],
    note: 'Described exactly as documented: a two-class handshape recognition prototype.',
  },
  {
    id: 'gesture-lighting',
    index: '07',
    title: 'GESTURE → SMART LIGHTING',
    subtitle: 'Real-time hand gesture control of a physical light',
    positioning: 'A hand gesture that ends in a real lamp switching on.',
    year: '2026',
    status: 'HARDWARE DEMONSTRATED',
    kind: 'HUMAN-MACHINE INTERFACE',
    variant: 'device',
    what:
      'A computer vision interface in which a camera reads a hand and a physical light responds, with the lighting state visible in the same window.',
    how:
      'MediaPipe tracks the hand in real time. A recognised gesture becomes an ON or OFF command, sent through the Home Assistant REST API, which switches a Shelly relay and therefore the lamp itself. The application window shows both the tracking and the resulting light state.',
    why:
      'The interesting part is not the gesture — it is the chain. One gesture crosses computer vision, an automation platform, a network relay and mains wiring, and the only trustworthy feedback is the physical lamp.',
    tech: ['Python', 'OpenCV', 'MediaPipe', 'Home Assistant', 'Shelly', 'REST API'],
    shots: [
      {
        src: '/images/gesture/onndoff.webp',
        alt: 'Camera window showing hand tracking beside the resulting light state, on and off.',
        caption: 'The interface: tracked hand, recognised gesture, and the resulting lighting state.',
        wide: true,
      },
      {
        src: '/images/gesture/architecture.webp',
        alt: 'Architecture diagram of the gesture to Home Assistant to Shelly pipeline.',
        caption: 'Documented architecture from the repository.',
      },
    ],
    links: [
      {
        label: 'REPOSITORY',
        href: 'https://github.com/Ab40D/Real-Time-Hand-Gesture-Control-for-Smart-Lighting',
        kind: 'repo',
      },
      { label: 'WATCH DEMO', href: 'https://www.youtube.com/watch?v=qdAkY2eS1vQ&t=19s', kind: 'video' },
    ],
    details: [
      {
        label: 'CONTROL FLOW',
        items: [
          'Camera → MediaPipe hand tracking → gesture recognition.',
          'Gesture → ON/OFF command → Home Assistant REST API.',
          'Home Assistant → Shelly smart switch → physical light.',
          'Visual feedback of tracking and lighting state inside the application.',
        ],
      },
    ],
  },
  {
    id: 'mqtt',
    index: '08',
    title: 'IoT MQTT COMMAND SYSTEM',
    subtitle: 'Real-time remote command routing',
    positioning: 'A generic command pipeline: dashboard to broker to Android device, with no cloud in the path.',
    year: '2026',
    status: 'FUNCTIONAL / LOCAL NETWORK',
    kind: 'INFRASTRUCTURE',
    variant: 'network',
    what:
      'A real-time IoT command system that delivers commands from a Node-RED dashboard to any Android device over MQTT, using Tasker to listen and Termux to execute.',
    how:
      'Node-RED runs on a ZimaBoard 832 and publishes to a Mosquitto broker hosted in a Proxmox LXC container. An Android device subscribes to the topic through Tasker and hands the payload to Termux, which runs the shell command. The demo use case is media control; the mechanism is generic.',
    why:
      'Messaging is the quiet backbone of every connected building. This project isolates that backbone and makes routing, topics and delivery visible — the same pattern used in the SE7ENX automation layer.',
    tech: ['Node-RED', 'Mosquitto', 'MQTT', 'Proxmox VE', 'ZimaBoard', 'Tasker', 'Termux', 'Android'],
    shots: [
      {
        src: '/images/mqtt/architecture.webp',
        alt: 'Architecture diagram: Node-RED dashboard publishes to a Mosquitto broker, an Android device subscribes.',
        caption: 'Architecture — publisher, broker, subscriber, action.',
        wide: true,
      },
      {
        src: '/images/mqtt/node-red.webp',
        alt: 'Node-RED flow editor showing the command dashboard flow.',
        caption: 'Node-RED — the command sender and dashboard.',
      },
      {
        src: '/images/mqtt/explorer.webp',
        alt: 'MQTT Explorer showing live topic traffic.',
        caption: 'MQTT Explorer — observing live topic traffic while routing commands.',
      },
      {
        src: '/images/mqtt/termux.webp',
        alt: 'Termux terminal on Android executing the received command.',
        caption: 'Termux — the received payload executed on the device.',
      },
    ],
    links: [{ label: 'REPOSITORY', href: 'https://github.com/Ab40D/iot-mqtt-command-system', kind: 'repo' }],
    details: [
      {
        label: 'LAYERS',
        items: [
          'Flow automation: Node-RED builds and sends MQTT commands from a dashboard.',
          'Message broker: Mosquitto routes messages between publisher and subscriber.',
          'Server hardware: ZimaBoard 832 hosts Node-RED; Proxmox VE hosts Mosquitto in an LXC container.',
          'Android automation: Tasker listens on the topic, Termux executes the shell command.',
        ],
      },
    ],
  },
];

export const experiments = [
  {
    title: 'KNX + Shelly Lamp Control',
    blurb:
      'A KNX push button drives a Shelly relay through a KNX IP interface — a retrofit pattern for extending existing KNX installations with low-cost IoT actuators.',
    tech: ['KNX', 'KNXnet/IP', 'Shelly', 'HTTP REST', 'ETS'],
    href: 'https://github.com/Ab40D/knx-shelly-lamp-control',
    image: '/images/experiments/knx-ets6.webp',
    alt: 'ETS project showing KNX group addresses configured for the lamp control experiment.',
  },
  {
    title: 'Voice-Controlled Arduino',
    blurb:
      'Speech becomes a serial command. Python parses the sentence into LIGHT_ON, sends it over USB, and the Arduino answers with LIGHT_STATE:ON.',
    tech: ['Python', 'Speech Recognition', 'Arduino', 'Serial'],
    href: 'https://github.com/Ab40D/voice-controlled-arduino',
    image: '/images/experiments/voice-arduino.webp',
    alt: 'Diagram of the voice to Python to serial to Arduino to LED pipeline.',
  },
  {
    title: 'Smart Light + Tasker',
    blurb:
      'Screen state becomes automation: turning the phone screen on or off posts to the Home Assistant REST API, which switches a Shelly relay. Entirely local.',
    tech: ['Tasker', 'Home Assistant', 'Shelly', 'REST'],
    href: 'https://github.com/Ab40D/Smart-Light-Control-Using-Tasker-and-Home-Assistant',
    image: '/images/experiments/tasker-blueprint.webp',
    alt: 'Home Assistant automation blueprint wiring phone screen events to a light.',
  },
  {
    title: 'ESP32-S3 Simple Light',
    blurb:
      'A focused bring-up exercise: wiring, flashing and controlling a light on an ESP32-S3 N16R8, documented as a step-by-step guide.',
    tech: ['ESP32-S3', 'Arduino', 'GPIO', 'HTML guide'],
    href: 'https://github.com/Ab40D/ESP32S3N16R8SimpleLight',
    image: '/images/experiments/esp32.webp',
    alt: 'ESP32-S3 development board with a light connected.',
  },
  {
    title: 'Arduino LCD Animation',
    blurb:
      'A 16x2 character LCD driven through three chained animations — typing, marquee scroll and a PWM contrast pulse — with custom 5x8 bitmaps.',
    tech: ['Arduino', 'C++', 'LiquidCrystal', 'PWM'],
    href: 'https://github.com/Ab40D/arduino-lcd-animation',
    image: '/images/experiments/lcd.webp',
    alt: 'Arduino Uno with a 16x2 LCD displaying custom animation characters.',
  },
];

/* Category filters for the project index. Purely editorial grouping —
   no project is hidden by default. */
export const projectFilters = [
  { id: 'all', label: 'All work', note: 'Everything' },
  { id: 'buildings', label: 'Smart buildings', note: 'BMS · twins · KNX' },
  { id: 'automation', label: 'IoT & automation', note: 'MQTT · field devices' },
  { id: 'interfaces', label: 'Human interfaces', note: 'Vision · gesture · voice' },
] as const;

export type ProjectFilterId = (typeof projectFilters)[number]['id'];

export const projectFilterMap: Record<string, ProjectFilterId[]> = {
  se7enx: ['buildings'],
  thirduni: ['buildings', 'interfaces'],
  aurel: ['buildings'],
  nexora: ['interfaces', 'automation'],
  neurohand: ['interfaces'],
  'sign-language': ['interfaces'],
  'gesture-lighting': ['automation', 'interfaces'],
  mqtt: ['automation'],
};
