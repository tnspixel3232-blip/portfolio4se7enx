import Reveal from './Reveal';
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
        <Reveal>
          <div className="section-label">
            Contact <span className="sep">/</span> 04
          </div>
          <h2 className="display section-title">
            Let&rsquo;s build something
            <br />
            <span className="display-outline">intelligent.</span>
          </h2>
          <p className="contact-support">
            Interested in smart buildings, automation, IoT, or technology? Let&rsquo;s connect.
          </p>
        </Reveal>

        <div className="contact-links">
          {CONTACTS.map((c, i) => {
            const Icon = ICONS[c.id] ?? Mail;
            return (
              <Reveal
                as="a"
                key={c.id}
                delay={i * 70}
                className="contact-row"
                href={c.href}
                aria-label={`${c.label}: ${c.value}`}
                {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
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
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
