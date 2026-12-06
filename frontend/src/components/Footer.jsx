import React from 'react';
import { Link } from 'react-router-dom';
import identity from '../content/identity.json';
import { IconShieldCheck } from './Icons';

export default function Footer() {
  const { person, project } = identity;
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-main)' }}>
            <IconShieldCheck size={16} className="text-primary" />
            <span>{project.name}</span>
          </div>
          <p style={{ marginTop: '0.35rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            {'Built and maintained by '}
            <a href={person.url} target="_blank" rel="noopener noreferrer" className="about-link">
              {person.name}
            </a>
            {project.sourceName ? ` · Source: ${project.sourceName}` : ''}
          </p>
        </div>

        <nav aria-label="Footer navigation" className="footer-links">
          <Link to="/about" className="footer-nav-link">About &amp; contact</Link>
          <a href={project.repo} target="_blank" rel="noopener noreferrer" className="footer-nav-link">
            Source on GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
