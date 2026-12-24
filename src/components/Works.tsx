import { projects } from '../data/projects';
import { scrollToSection } from '../lib/scroll';
import { Reveal, SectionHead } from './ui';
import ProjectArticle from './ProjectArticle';
import Experiments from './Experiments';

export default function Works() {
  return (
    <section id="works" className="section works" aria-labelledby="works-title">
      <div className="shell">
        <SectionHead
          id="works-title"
          index="03 / SELECTED WORKS"
          title={
            <>
              The work,{' '}
              <br />
              <em>not the CV.</em>
            </>
          }
          aside={
            <>
              <p className="lead">
                Eight projects, each one a different distance from the hardware. Every entry states what it is, how it
                works, and what has actually been verified.
              </p>
              <p className="body">
                Screenshots are the projects’ own interfaces. Where something is simulated, mocked or still waiting for
                physical commissioning, the page says so in the same place it makes the claim.
              </p>
            </>
          }
        />

        <div className="works__intro">
          <div className="works__counter">
            <strong>{String(projects.length).padStart(2, '0')}</strong>
            <span>documented builds</span>
          </div>
          <nav className="works__index" aria-label="Project index">
            {projects.map((project) => (
              <a
                key={project.id}
                href={`#${project.id}`}
                className="works__index-item"
                onClick={(event) => {
                  event.preventDefault();
                  scrollToSection(project.id);
                }}
              >
                <span>{project.index}</span>
                {project.title}
              </a>
            ))}
          </nav>
        </div>

        <div className="works__list">
          {projects.map((project) => (
            <ProjectArticle key={project.id} project={project} />
          ))}
        </div>

        <Reveal>
          <Experiments />
        </Reveal>
      </div>
    </section>
  );
}
