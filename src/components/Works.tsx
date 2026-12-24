import { useMemo, useState } from 'react';
import { projectFilterMap, projectFilters, projects, type ProjectFilterId } from '../data/projects';
import { scrollToSection } from '../lib/scroll';
import { Reveal, SectionHead } from './ui';
import ProjectArticle from './ProjectArticle';
import Experiments from './Experiments';

export default function Works() {
  const [filter, setFilter] = useState<ProjectFilterId>('all');

  const visible = useMemo(
    () => (filter === 'all' ? projects : projects.filter((project) => projectFilterMap[project.id]?.includes(filter))),
    [filter],
  );

  return (
    <section id="works" className="section works" aria-labelledby="works-title">
      <div className="shell">
        <SectionHead
          id="works-title"
          index="02 / SELECTED WORKS"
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
            <strong>{String(visible.length).padStart(2, '0')}</strong>
            <span>{filter === 'all' ? 'documented builds' : `of ${projects.length} documented builds`}</span>
          </div>
          <nav className="works__index" aria-label="Project index">
            {visible.map((project) => (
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

        <div className="works__filters" role="group" aria-label="Filter projects by discipline">
          {projectFilters.map((entry) => {
            const count =
              entry.id === 'all'
                ? projects.length
                : projects.filter((project) => projectFilterMap[project.id]?.includes(entry.id)).length;
            return (
              <button
                key={entry.id}
                type="button"
                className="filter-chip"
                aria-pressed={filter === entry.id}
                onClick={() => setFilter(entry.id)}
              >
                <span>{entry.label}</span>
                <em>{String(count).padStart(2, '0')}</em>
              </button>
            );
          })}
          <span className="works__filter-note">
            {filter === 'all' ? 'Showing every build' : projectFilters.find((entry) => entry.id === filter)?.note}
          </span>
        </div>

        <div className="works__list">
          {visible.map((project) => (
            <div key={project.id} className="works__item">
              <ProjectArticle project={project} />
            </div>
          ))}
        </div>

        <Reveal>
          <Experiments />
        </Reveal>
      </div>
    </section>
  );
}
