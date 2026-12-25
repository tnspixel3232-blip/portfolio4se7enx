import { SE7ENX_URL } from '../data/content';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-left">
          <b>Designed &amp; Developed by Abdelkhalek Mammeri</b>
          <span>Creator of SE7ENX — an experimental local-first smart-building platform</span>
        </div>
        <div className="footer-right">
          <a href={SE7ENX_URL} target="_blank" rel="noopener noreferrer">
            SE7ENX
          </a>
        </div>
      </div>
    </footer>
  );
}
