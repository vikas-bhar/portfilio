import { projects as reviewedProjects } from '../data/portfolio';
import { reviewedPublicRepositories } from '../data/public-repositories';
import type { SiteContent } from './site-schema';
import { repositoryUrlKey } from './repositories';

const oldEvidence: Record<string, string> = {
  'kisan-sathi':
    'Public onboarding retrieved; Expo web build confirmed in Vercel. Offline and ML behavior have not been independently tested.',
  'rasa-direct-ordering':
    'Public concept page, menu, and ordering controls retrieved. No order was submitted and no commercial outcome is claimed.',
  'rahat-hospital':
    'Project retained, but its deployment returned a Vercel 404 / DEPLOYMENT_NOT_FOUND page on 2026-11-11. No medical-service availability is implied.',
};
const sameUrl = (a: string | undefined, b: string) =>
  a !== undefined && repositoryUrlKey(a) === repositoryUrlKey(b);

/** Explicit, local working-copy import only. It never saves, publishes, or contacts an API. */
export function createRepositoryReviewImport(content: SiteContent) {
  const next = structuredClone(content);
  const addedRepositories: string[] = [];
  const updatedProjects: string[] = [];
  const knownIds = new Set(next.publicRepositories.map((repository) => repository.id));
  const knownUrls = new Set(
    next.publicRepositories.map((repository) => repositoryUrlKey(repository.url)),
  );
  let skippedRepositories = 0;
  for (const repository of reviewedPublicRepositories) {
    if (knownUrls.has(repositoryUrlKey(repository.url))) continue;
    // Never overwrite an owner-edited row, even if its ID was repurposed for another repository.
    if (knownIds.has(repository.id) || next.publicRepositories.length >= 60) {
      skippedRepositories++;
      continue;
    }
    next.publicRepositories.push(structuredClone(repository));
    knownIds.add(repository.id);
    knownUrls.add(repositoryUrlKey(repository.url));
    addedRepositories.push(repository.name);
  }
  next.projects = next.projects.map((project) => {
    const reviewed = reviewedProjects.find((item) => item.id === project.id);
    if (!reviewed) return project;
    let changed = false;
    const source = project.source;
    if (
      (project.id === 'rasa-direct-ordering' &&
        source.availability === 'private' &&
        sameUrl(source.url, 'https://github.com/vikas-bhar/RASA-by-Gulab')) ||
      (project.id === 'kisan-sathi' &&
        source.availability === 'private' &&
        ['leadscout.', 'leadscout..'].some((name) =>
          sameUrl(source.url, `https://github.com/vikas-bhar/${name}`),
        )) ||
      (project.id === 'sheet-craft' &&
        source.availability === 'unverified' &&
        sameUrl(project.demo.url, 'https://sheet-craft-two.vercel.app')) ||
      (project.id === 'rahat-hospital' &&
        source.availability === 'unverified' &&
        [
          'https://rahat-hospital-reserch-centre.vercel.app',
          'https://rahat-hospital-reserch-centre-w9oe.vercel.app',
        ].some((url) => sameUrl(project.demo.url, url)))
    ) {
      project.source = structuredClone(reviewed.source);
      changed = true;
    }
    if (
      project.id === 'rahat-hospital' &&
      project.demo.availability !== 'verified' &&
      sameUrl(project.demo.url, 'https://rahat-hospital-reserch-centre.vercel.app')
    ) {
      project.demo = structuredClone(reviewed.demo);
      changed = true;
      if (project.context === 'Earlier project · deployment unavailable')
        project.context = reviewed.context;
    }
    if (changed) {
      // Replace only the known stale factory note; custom narratives remain the owner's copy.
      if (project.evidenceNote === oldEvidence[project.id])
        project.evidenceNote = reviewed.evidenceNote;
      updatedProjects.push(project.title);
    }
    return project;
  });
  return { content: next, addedRepositories, updatedProjects, skippedRepositories };
}
