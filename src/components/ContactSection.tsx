import { CONTACTS } from '../data/content';
import { ArrowRight, Facebook, Github, Linkedin, Mail, Youtube } from './icons';

const ICONS: Record<string, typeof Mail> = {
  email: Mail,
  linkedin: Linkedin,
  github: Github,
  youtube: Youtube,
  facebook: Facebook,
};

export default function ContactSection() {
  return (
    <section id="contact" className="section" aria-label="Contact">
      <div className="container">
        <div className="section-label">
          Contact <span className="sep">/</span> 004
        </div>

        <div className="contact-grid">
          <div className="contact-title">
            <h2 className="display">
              Have an
              <br />
              <span className="display-outline">idea?</span>
              <br />
              Let’s connect.
            </h2>
            <p>
              I’m always interested in technology, smart buildings, IoT, automation, and
              opportunities to build something meaningful.
            </p>
          </div>

          <div className="contact-links">
            {CONTACTS.map((c) => {
              const Icon = ICONS[c.id] ?? Mail;
              return (
                <a
                  key={c.id}
                  className="contact-row"
                  href={c.href}
                  {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  aria-label={`${c.label}: ${c.value}`}
                >
                  <span className="icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <span className="who">
                    <b>{c.label}</b>
                    <span>{c.value}</span>
                  </span>
                  <span className="arrow" aria-hidden="true">
                    <ArrowRight />
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
