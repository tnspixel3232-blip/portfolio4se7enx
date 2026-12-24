const LINK = [
  { label: 'HAND', sub: 'gesture held' },
  { label: 'CAMERA', sub: 'frame capture' },
  { label: 'VISION', sub: 'MediaPipe tracking' },
  { label: 'COMMAND', sub: 'ON / OFF' },
  { label: 'HOME ASSISTANT', sub: 'REST API' },
  { label: 'SHELLY', sub: 'relay switches' },
  { label: 'LAMP', sub: 'physical light' },
];

export default function GestureChain() {
  return (
    <div>
      <div className="chain" role="img" aria-label="Chain from a hand gesture through a camera, MediaPipe vision, a command, Home Assistant, a Shelly relay, to a physical lamp">
        {LINK.map((item, index) => (
          <div className="chain__link" key={item.label} data-last={index === LINK.length - 1}>
            <span className="chain__index">{String(index + 1).padStart(2, '0')}</span>
            <span className="chain__label">{item.label}</span>
            <span className="chain__sub">{item.sub}</span>
            {index < LINK.length - 1 ? <span className="chain__pulse" aria-hidden="true" /> : null}
          </div>
        ))}
      </div>
      <p className="micro" style={{ marginTop: 10 }}>
        ONE GESTURE CROSSES FOUR SYSTEMS. THE LAMP IS THE ONLY HONEST CONFIRMATION.
      </p>
    </div>
  );
}
