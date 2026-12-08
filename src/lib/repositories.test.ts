// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { defaultContent } from '../data/portfolio';
import { reviewedPublicRepositories } from '../data/public-repositories';
import { siteContentSchema } from './site-schema';
import { createRepositoryReviewImport } from './repository-review';
import { repositoryUrlKey } from './repositories';

const copy = () => structuredClone(defaultContent);

describe('reviewed public repository snapshot', () => {
  it('keeps all twelve exact public identities without conflating similarly named projects', () => {
    expect(reviewedPublicRepositories.map((row) => row.name).sort()).toEqual(
      [
        'ads-blockker',
        'agent-bucket',
        'allu',
        'browser-agent-connecter',
        'chess',
        'Govt-HS-Sirah-',
        'leadscout',
        'learn-skill',
        'learn-skill-',
        'omni-voice',
        'portfilio',
        'RASA-by-Gulab',
      ].sort(),
    );
    expect(new Set(reviewedPublicRepositories.map((row) => row.url)).size).toBe(12);
    expect(
      reviewedPublicRepositories.every(
        (row) => row.url === `https://github.com/vikas-bhar/${row.name}`,
      ),
    ).toBe(true);
    expect(siteContentSchema.safeParse(defaultContent).success).toBe(true);
    expect(defaultContent.projects).toHaveLength(11);
    expect(defaultContent.projects.filter((project) => project.featured)).toHaveLength(4);
    expect(
      defaultContent.projects.filter((project) => project.id === 'rasa-direct-ordering'),
    ).toHaveLength(1);
  });

  it('separates six retrieved demo pages from one unverified link and five source-only repositories', () => {
    const rows = reviewedPublicRepositories;
    expect(rows.filter((row) => row.demo.availability === 'verified')).toHaveLength(6);
    expect(
      rows.filter((row) => row.demo.availability === 'unverified').map((row) => row.name),
    ).toEqual(['chess']);
    expect(rows.filter((row) => row.demo.availability === 'unavailable')).toHaveLength(5);
    expect(rows.filter((row) => row.status === 'readme-only').map((row) => row.name)).toEqual([
      'browser-agent-connecter',
      'learn-skill',
    ]);
    expect(rows.filter((row) => row.status === 'empty').map((row) => row.name)).toEqual([
      'omni-voice',
    ]);
    expect(rows.find((row) => row.name === 'learn-skill')?.demo.availability).toBe('unavailable');
    expect(rows.find((row) => row.name === 'learn-skill-')?.demo.url).toBe(
      'https://learn-skill-rho.vercel.app/',
    );
    expect(rows.find((row) => row.name === 'ads-blockker')?.description).toContain('ShieldAd');
    expect(
      defaultContent.projects.find((project) => project.id === 'focuspulse')?.source.availability,
    ).toBe('unverified');
    expect(defaultContent.projects[0]!.source).toMatchObject({
      url: 'https://github.com/vikas-bhar/kaasin-sathi',
      availability: 'private',
    });
  });

  it('parses older publications with an empty index rather than silently injecting factory links', () => {
    const older = { ...copy(), publicRepositories: undefined };
    older.profile.name = 'Published owner';
    const parsed = siteContentSchema.parse(older);
    expect(parsed.publicRepositories).toEqual([]);
    expect(parsed.profile.name).toBe('Published owner');
    expect(parsed.projects).toEqual(older.projects);
  });

  it('validates repository IDs, real dates, exact source URLs, unique URLs, and demo evidence', () => {
    for (const change of [
      (content: typeof defaultContent) => {
        content.publicRepositories[0]!.url = 'https://github.com/vikas-bhar';
      },
      (content: typeof defaultContent) => {
        content.publicRepositories[0]!.url = 'javascript:alert(1)';
      },
      (content: typeof defaultContent) => {
        content.publicRepositories[0]!.checkedOn = '2026-02-31';
      },
      (content: typeof defaultContent) => {
        content.publicRepositories[0]!.id = content.publicRepositories[1]!.id;
      },
      (content: typeof defaultContent) => {
        content.publicRepositories[1]!.url = content.publicRepositories[0]!.url.toUpperCase() + '/';
      },
      (content: typeof defaultContent) => {
        content.publicRepositories[0]!.demo = {
          availability: 'unverified',
          url: 'https://example.com',
          reason: '',
        };
      },
    ]) {
      const content = copy();
      change(content);
      expect(siteContentSchema.safeParse(content).success).toBe(false);
    }
    expect(repositoryUrlKey('https://github.com/VIKAS-BHAR/Allu.git/')).toBe(
      repositoryUrlKey('https://github.com/vikas-bhar/allu'),
    );
  });
});

describe('deliberate working-copy link import', () => {
  it('adds missing repositories and corrects only recognized historical link records without mutating input', () => {
    const older = copy();
    older.publicRepositories = [];
    older.profile.name = 'Already published owner';
    older.projects[0]!.visible = false;
    older.projects[0]!.description = 'Owner-edited description';
    older.projects[0]!.source = {
      availability: 'private',
      url: 'https://github.com/vikas-bhar/leadscout..',
      reason: 'Earlier mapping.',
    };
    older.projects[3]!.source = {
      availability: 'private',
      url: 'https://github.com/vikas-bhar/RASA-by-Gulab',
      reason: 'Earlier private source.',
    };
    older.projects[5]!.source = { availability: 'unverified', reason: 'Earlier unknown source.' };
    const rahat = older.projects.find((project) => project.id === 'rahat-hospital')!;
    rahat.demo = {
      availability: 'unavailable',
      url: 'https://rahat-hospital-reserch-centre.vercel.app',
      reason: 'Old 404.',
    };
    rahat.source = { availability: 'unverified', reason: 'Earlier unknown source.' };
    rahat.context = 'Earlier project · deployment unavailable';
    rahat.evidenceNote =
      'Project retained, but its deployment returned a Vercel 404 / DEPLOYMENT_NOT_FOUND page on 2026-11-11. No medical-service availability is implied.';
    const before = structuredClone(older);
    const plan = createRepositoryReviewImport(older);
    expect(older).toEqual(before);
    expect(plan.addedRepositories).toHaveLength(12);
    expect(plan.updatedProjects).toHaveLength(4);
    expect(plan.content.profile.name).toBe('Already published owner');
    expect(plan.content.projects.map((project) => project.id)).toEqual(
      older.projects.map((project) => project.id),
    );
    expect(plan.content.projects[0]).toMatchObject({
      visible: false,
      description: 'Owner-edited description',
      source: { url: 'https://github.com/vikas-bhar/kaasin-sathi' },
    });
    expect(plan.content.projects[3]!.source.availability).toBe('public');
    expect(plan.content.projects.find((project) => project.id === 'rahat-hospital')!.demo).toEqual(
      defaultContent.projects.find((project) => project.id === 'rahat-hospital')!.demo,
    );
    expect(
      plan.content.projects.find((project) => project.id === 'rahat-hospital')!.evidenceNote,
    ).not.toContain('returned a Vercel 404');
    expect(siteContentSchema.safeParse(plan.content).success).toBe(true);
    const again = createRepositoryReviewImport(plan.content);
    expect(again.addedRepositories).toEqual([]);
    expect(again.updatedProjects).toEqual([]);
    expect(again.content).toEqual(plan.content);
  });

  it('preserves edited or hidden rows and custom project URLs instead of restoring defaults', () => {
    const published = copy();
    published.publicRepositories = [
      published.publicRepositories[2]!,
      published.publicRepositories[0]!,
    ];
    published.publicRepositories[1]!.visible = false;
    published.publicRepositories[1]!.description = 'Owner’s reviewed custom copy.';
    published.publicRepositories[1]!.url = 'https://github.com/VIKAS-BHAR/ALLU/';
    published.projects[0]!.source = {
      availability: 'public',
      url: 'https://github.com/owner/custom-farm',
    };
    published.projects[3]!.source = {
      availability: 'private',
      url: 'https://github.com/owner/custom-rasa',
      reason: 'Custom private source.',
    };
    const rahat = published.projects.find((project) => project.id === 'rahat-hospital')!;
    rahat.demo = {
      availability: 'unverified',
      url: 'https://owner.example.com',
      reason: 'Owner’s newer demo.',
    };
    const plan = createRepositoryReviewImport(published);
    expect(plan.addedRepositories).toHaveLength(10);
    expect(plan.updatedProjects).toEqual([]);
    expect(plan.content.publicRepositories.slice(0, 2)).toEqual(published.publicRepositories);
    expect(plan.content.projects).toEqual(published.projects);
  });

  it('does not overwrite repurposed IDs or exceed the sixty-row schema limit', () => {
    const content = copy();
    content.publicRepositories = [
      { ...content.publicRepositories[0]!, url: 'https://github.com/owner/custom' },
    ];
    const conflict = createRepositoryReviewImport(content);
    expect(conflict.skippedRepositories).toBe(1);
    expect(conflict.content.publicRepositories[0]!.url).toBe('https://github.com/owner/custom');
    content.publicRepositories = Array.from({ length: 60 }, (_, index) => ({
      ...content.publicRepositories[0]!,
      id: `repo-custom-${index}`,
      url: `https://github.com/owner/custom-${index}`,
    }));
    const limit = createRepositoryReviewImport(content);
    expect(limit.addedRepositories).toHaveLength(0);
    expect(limit.skippedRepositories).toBe(12);
    expect(limit.content.publicRepositories).toHaveLength(60);
  });
});
