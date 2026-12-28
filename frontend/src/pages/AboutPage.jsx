import React, { useState } from 'react';
import about from '../content/about.json';
import identity from '../content/identity.json';

export default function AboutPage() {
  const { person, contact, project, portfolio = [] } = identity;
  const [selectedId, setSelectedId] = useState(contact.categories[0]?.id || 'bug');
  const selected = contact.categories.find((c) => c.id === selectedId) || contact.categories[0];

  const subject = encodeURIComponent(`[${project.slug}] ${selected.label}`);
  const body = encodeURIComponent(selected.fields.map((f) => `${f}:\n\n`).join(''));
  const mailHref = `mailto:${contact.primaryEmail}?subject=${subject}&body=${body}`;

  return (
    <div className="about-wrap">
      <article className="about-card">
        <header className="about-header">
          <h1 className="about-title">{`About ${project.name}`}</h1>
          <p className="about-summary">{about.summary}</p>
        </header>

        <div className="about-body">
          <section>
            <h2 className="about-h2">Why this API exists</h2>
            <p className="about-p">{about.problem}</p>
            <p className="about-p">{about.whyBuilt}</p>
          </section>

          <section>
            <h2 className="about-h2">Who it is for</h2>
            <ul className="about-list">
              {about.audiences.map((audience) => (
                <li key={audience}>{audience}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="about-h2">How the data is made</h2>
            <p className="about-p">{about.howMade}</p>
            <p className="about-p">
              {'Source: '}
              {project.sourceUrl ? (
                <a href={project.sourceUrl} target="_blank" rel="noopener noreferrer" className="about-link">
                  {project.sourceName}
                </a>
              ) : (
                project.sourceName
              )}
              {project.sourceLicense ? ` — ${project.sourceLicense}` : ''}
            </p>
            {Array.isArray(project.notProvided) && project.notProvided.length > 0 ? (
              <p className="about-p">{`Not provided: ${project.notProvided.join(', ')}.`}</p>
            ) : null}
          </section>

          <section>
            <h2 className="about-h2">Creator &amp; source code</h2>
            <dl className="about-dl">
              <div>
                <dt>Built by</dt>
                <dd>{person.name}</dd>
              </div>
              <div>
                <dt>Website</dt>
                <dd>
                  <a href={person.url} target="_blank" rel="noopener noreferrer" className="about-link">
                    {person.url}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Source code</dt>
                <dd>
                  <a href={project.repo} target="_blank" rel="noopener noreferrer" className="about-link">
                    {project.repo}
                  </a>
                </dd>
              </div>
            </dl>
          </section>

          <section id="contact">
            <h2 className="about-h2">Contact</h2>
            <p className="about-p" style={{ marginBottom: '0.85rem' }}>
              Pick what fits your message to pre-fill an email with the fields I need to act on it.
            </p>

            <div className="about-tabs" role="tablist" aria-label="Contact topic">
              {contact.categories.map((cat) => {
                const isSelected = cat.id === selected.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedId(cat.id)}
                    className={`about-btn${isSelected ? ' about-btn-primary' : ''}`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="about-contact-panel">
              <p style={{ fontWeight: 600, color: 'var(--text-main)' }}>{selected.label}</p>
              <p className="about-p" style={{ marginTop: '0.25rem' }}>{selected.when}</p>

              <p className="about-kicker">What to include</p>
              <ul className="about-list" style={{ marginTop: '0.4rem' }}>
                {selected.fields.map((field) => (
                  <li key={field}>{field}</li>
                ))}
              </ul>

              <div className="about-actions">
                <a href={mailHref} className="about-btn about-btn-primary">
                  {`Compose email — ${contact.primaryEmail}`}
                </a>
                {project.repo ? (
                  <a
                    href={`${project.repo}/issues/new`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="about-btn"
                  >
                    Open GitHub issue
                  </a>
                ) : null}
              </div>

              <p style={{ marginTop: '0.75rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                {'Backup email if the primary address bounces: '}
                <a href={`mailto:${contact.secondaryEmail}`} className="about-link">
                  {contact.secondaryEmail}
                </a>
              </p>
            </div>
          </section>

          {portfolio.length > 0 ? (
            <section id="more-apis" aria-labelledby="more-apis-title">
              <h2 id="more-apis-title" className="about-h2">{`More free India data APIs by ${person.name}`}</h2>
              <ul className="about-list">
                {portfolio.map((p) => (
                  <li key={p.portal}>
                    <a href={p.portal} className="about-link">{p.name}</a>
                    {` — ${p.oneLiner}${p.category ? ` (${p.category})` : ''}`}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <p className="about-updated">{`Last updated: ${about.updated}`}</p>
        </div>
      </article>
    </div>
  );
}
