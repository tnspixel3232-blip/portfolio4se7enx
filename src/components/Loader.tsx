/* ============================================================
   Loader — brief, elegant loading veil.
   A name mark + a thin fill line, then a soft fade away.
   ============================================================ */
export default function Loader({ done }: { done: boolean }) {
  return (
    <div className={`site-loader ${done ? 'is-done' : ''}`} aria-hidden={done ? 'true' : undefined} aria-live="off">
      <p className="site-loader-name">Abdelkhalek Mammeri</p>
      <div className="site-loader-track" aria-hidden="true">
        <span className="site-loader-line" />
      </div>
      <p className="site-loader-hint">Preparing</p>
    </div>
  );
}
