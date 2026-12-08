import { useRef, useState } from 'react';
import { ArrowUpRight, Code2, Search, X } from 'lucide-react';
import { Github } from './SocialIcons';
import { useSiteContent } from '../hooks/useSiteContent';
import { repositoryStatusLabels } from '../lib/repositories';

export default function PublicRepositories() {
  const { content } = useSiteContent();
  const [query, setQuery] = useState('');
  const searchInput = useRef<HTMLInputElement>(null);
  const clearSearch = () => {
    setQuery('');
    searchInput.current?.focus();
  };
  const repositories = content.publicRepositories.filter((repository) => repository.visible);
  if (!repositories.length) return null;
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = repositories.filter((repository) => {
    const text = [repository.name, repository.description, ...repository.tags]
      .join(' ')
      .toLowerCase();
    return terms.every((term) => text.includes(term));
  });

  return (
    <section className="repository-archive" aria-labelledby="repository-heading">
      <div className="repository-archive-heading">
        <div>
          <p className="eyebrow">
            <Code2 size={14} aria-hidden="true" /> PUBLIC CODE
          </p>
          <h3 id="repository-heading">Public repositories & demos</h3>
          <p>
            Explore the source on GitHub and matched Vercel previews. Tools without web demos and
            unfinished repositories are labeled separately from the case studies above.
          </p>
        </div>
        <div className="project-search repository-search">
          <label htmlFor="repository-search">Search public repositories</label>
          <div className="project-search-field">
            <Search size={16} aria-hidden="true" />
            <input
              ref={searchInput}
              id="repository-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setQuery('');
              }}
              placeholder="Repository name or technology"
              aria-controls="repository-list"
              aria-describedby="repository-count"
            />
            {query && (
              <button
                type="button"
                className="project-search-clear"
                aria-label="Clear repository search"
                onClick={clearSearch}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
      <p id="repository-count" className="repository-count" aria-live="polite" aria-atomic="true">
        {matches.length} of {repositories.length} public repositories
      </p>
      <ul id="repository-list" className="repository-list">
        {matches.map((repository) => (
          <li key={repository.id} className="repository-card paper-card paper-card-note">
            <div className="repository-card-heading">
              <h4>
                <a href={repository.url} target="_blank" rel="noopener noreferrer">
                  <Github size={16} aria-hidden="true" />
                  {repository.name}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </h4>
              <span className="paper-label">{repositoryStatusLabels[repository.status]}</span>
            </div>
            <p className="repository-description">{repository.description}</p>
            {repository.tags.length > 0 && (
              <ul
                className="paper-chips repository-tags"
                aria-label={`${repository.name} technologies`}
              >
                {repository.tags.map((tag, index) => (
                  <li key={`${tag}-${index}`}>{tag}</li>
                ))}
              </ul>
            )}
            <div className="repository-links">
              <a
                className="text-link"
                href={repository.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`GitHub repository: ${repository.name}`}
              >
                View source <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              {repository.demo.availability === 'unavailable' ? (
                <span className="repository-demo-note">No web demo</span>
              ) : (
                <a
                  className="text-link repository-demo"
                  href={repository.demo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${repository.demo.availability === 'verified' ? 'Vercel demo' : 'Unverified Vercel demo'}: ${repository.name}`}
                >
                  {repository.demo.availability === 'verified'
                    ? 'Vercel demo'
                    : 'Demo · unverified'}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              )}
            </div>
            <details className="repository-evidence">
              <summary>Link checks & limitations</summary>
              {repository.checkedOn && <p>Public repository reviewed {repository.checkedOn}.</p>}
              <p>
                {repository.demo.availability === 'verified'
                  ? `Public page checked ${repository.demo.verifiedOn}; not an end-to-end product test.`
                  : repository.demo.reason}
              </p>
              {repository.evidenceNote && <p>{repository.evidenceNote}</p>}
            </details>
          </li>
        ))}
      </ul>
      {!matches.length && (
        <div className="repository-empty paper-card paper-card-note">
          <p>No matching public repositories. Try a different name or technology.</p>
          <button type="button" className="text-link" onClick={clearSearch}>
            Reset repository search
          </button>
        </div>
      )}
    </section>
  );
}
