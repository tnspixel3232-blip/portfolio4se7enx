import { projects, type Project } from '../data/projects';
import { site } from '../data/site';
import { Arrow, Photo, Reveal } from './ui';

function ProjectRow({ project, flip, first }: { project: Project; flip: boolean; first: boolean }) {
  const [lead, ...rest] = project.shots;

  return (
    <article
      className={['project', flip ? 'project--flip' : ''].filter(Boolean).join(' ')}
      id={project.id}
      data-node={project.id}
    >
      <div className="project__media">
        <Photo shot={lead} shots={project.shots} index={0} />
        {rest.length > 0 ? (
          <div className="project__thumbs">
            {rest.map((shot, index) => (
              <Photo key={shot.src} shot={shot} shots={project.shots} index={index + 1} variant="thumb" />
            ))}
          </div>
        ) : null}
      </div>

      <div className="project__body">
        <p className="project__index">
          <span>{project.index}</span>
          <i aria-hidden="true" />
          <span>{project.subtitle}</span>
        </p>

        <h3 className="project__title">{project.title}</h3>
        <p className="project__desc">{project.description}</p>

        {project.achievement ? (
          <p className="project__award">
            <span aria-hidden="true">✦</span>
            {project.achievement}
          </p>
        ) : null}

        <ul className="project__tags">
          {project.tech.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        {project.note ? <p className="project__note">{project.note}</p> : null}

        <div className="project__links">
          {project.links.map((link, index) => (
            <a
              key={link.href + link.label}
              className={index === 0 ? 'btn btn--line btn--sm' : 'project__link'}
              href={link.href}
              target="_blank"
              rel="noreferrer noopener"
            >
              {link.label}
              <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>

      {first ? <span className="visually-hidden">Featured project</span> : null}
    </article>
  );
}

export default function Projects() {
  return (
    <section id="work" className="section work">
      <div className="shell">
        <Reveal>
          <header className="section__head work__head">
            <p className="section__index">01 — Selected work</p>
            <h2 className="section__title">Selected work</h2>
            <p className="section__lead">
              Four builds across intelligent buildings, digital twins and human–computer interaction. Each one lists
              what exists today — simulated work is named as simulated.
            </p>
          </header>
        </Reveal>

        <div className="work__list">
          {projects.map((project, index) => (
            <Reveal as="div" key={project.id} delay={index * 40} className="work__row">
              <ProjectRow project={project} flip={index % 2 === 1} first={index === 0} />
            </Reveal>
          ))}
        </div>

        <Reveal>
          <a className="work__all" href={site.links.github} target="_blank" rel="noreferrer noopener">
            Explore all projects on GitHub
            <Arrow className="work__all-arrow" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
