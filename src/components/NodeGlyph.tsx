/** Small vector portrait of NODE, used in the launcher and panel header. */
export default function NodeGlyph({ active = false }: { active?: boolean }) {
  return (
    <svg className="node-glyph" viewBox="0 0 28 24" aria-hidden="true" data-active={active}>
      <rect x="2.5" y="2.5" width="23" height="16" rx="4" fill="none" stroke="currentColor" strokeOpacity="0.55" />
      <rect x="6" y="6.8" width="16" height="7.4" rx="2" fill="#0b0c0f" stroke="currentColor" strokeOpacity="0.35" />
      <rect className="node-glyph__eye" x="8.4" y="9.3" width="4.2" height="2.6" rx="1" fill="#e8b65a" />
      <rect className="node-glyph__eye" x="15.4" y="9.3" width="4.2" height="2.6" rx="1" fill="#e8b65a" />
      <path d="M14 2.5v-2" stroke="currentColor" strokeOpacity="0.5" />
      <circle cx="14" cy="0.9" r="1.1" fill="#6b8cff" />
      <path d="M9.5 16.4h9" stroke="currentColor" strokeOpacity="0.55" />
    </svg>
  );
}
