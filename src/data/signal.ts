export type SignalStage = {
  code: string;
  label: string;
  short: string;
  body: string;
  evidence: string;
  projectId: string;
  projectLabel: string;
};

/* Seven stages of the same chain, each one anchored to work documented in a
   public repository. Nothing here is hypothetical. */
export const signalStages: SignalStage[] = [
  {
    code: 'S1',
    label: 'Human Input',
    short: 'A hand, a voice, a button.',
    body: 'Every system on this site starts with an intention expressed by a person: a handshape held in front of a camera, a spoken sentence, or a physical KNX push button.',
    evidence: 'MediaPipe hand tracking · Web Speech recognition · KNX push button',
    projectId: 'gesture-lighting',
    projectLabel: 'Gesture → Smart Lighting',
  },
  {
    code: 'S2',
    label: 'Sensor / Camera',
    short: 'The physical world becomes numbers.',
    body: 'A camera delivers frames. MediaPipe returns 21 hand landmarks. On the bus side, a KNX IP interface exposes telegrams from the installation as network packets.',
    evidence: '21 landmarks · 63 normalised features · KNXnet/IP tunnelling',
    projectId: 'neurohand',
    projectLabel: 'NEUROHAND',
  },
  {
    code: 'S3',
    label: 'Processing',
    short: 'Meaning is extracted.',
    body: 'Landmarks are normalised, features are computed, and a classifier or a rule set decides what the input means. Confidence and stability checks decide whether that meaning is allowed to act.',
    evidence: 'Random Forest · joint-angle estimation · confidence thresholds',
    projectId: 'sign-language',
    projectLabel: 'Hand-Sign Recognition',
  },
  {
    code: 'S4',
    label: 'Controller',
    short: 'Intent becomes a command.',
    body: 'The decision is turned into something executable: a serial command for an Arduino, an HTTP call to a bridge, or a service call inside Home Assistant.',
    evidence: 'LIGHT_ON over USB serial · FastAPI bridge · REST service call',
    projectId: 'se7enx',
    projectLabel: 'SE7ENX',
  },
  {
    code: 'S5',
    label: 'Communication',
    short: 'The command travels.',
    body: 'The command crosses a transport: MQTT topics and a broker, KNX group addresses, or HTTP and WebSocket on the local network. This is where most engineering decisions are actually made.',
    evidence: 'Mosquitto · xknx group addresses · WebSocket state push',
    projectId: 'mqtt',
    projectLabel: 'IoT MQTT Command System',
  },
  {
    code: 'S6',
    label: 'Physical Device',
    short: 'Something moves.',
    body: 'A relay closes, a lamp lights, a blind travels. The physical output is the only part of the chain a person can actually see — which makes it the test of everything above it.',
    evidence: 'Shelly relay · lamp · KNX actuator',
    projectId: 'gesture-lighting',
    projectLabel: 'Gesture → Smart Lighting',
  },
  {
    code: 'S7',
    label: 'Feedback',
    short: 'And the system answers back.',
    body: 'A command is not a result. SE7ENX reports a state as confirmed only when the device itself reads back the new value — otherwise the interface says accepted, or nothing at all.',
    evidence: 'State read-back · “confirmed” only on reported state',
    projectId: 'se7enx',
    projectLabel: 'SE7ENX',
  },
];
