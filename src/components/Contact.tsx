import { site } from '../data/site';
import { Reveal } from './ui';

const contacts = [
  { label: 'GitHub', href: site.links.github, handle: '@Ab40D' },
  { label: 'LinkedIn', href: site.links.linkedin, handle: 'Abdelkhalek Mammeri' },
  { label: 'SE7ENX Community', href: site.links.discord, handle: 'Discord server' },
];

export default function Contact() {
  return (
    <section id="contact" className="section contact" data-node="contact">
      <div className="shell">
        <Reveal>
          <p className="section__index">04 — Contact</p>
          <h2 className="contact__title display">Let&rsquo;s build something.</h2>
          <p className="contact__lead">
            Interested in engineering, intelligent systems or collaboration? Feel free to connect.
          </p>
        </Reveal>

        <Reveal delay={60}>
          <ul className="contact__list">
            {contacts.map((item) => (
              <li key={item.label}>
                <a href={item.href} target="_blank" rel="noreferrer noopener">
                  <span className="contact__label">{item.label}</span>
                  <span className="contact__handle">{item.handle}</span>
                  <span className="contact__arrow" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
