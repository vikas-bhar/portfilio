import type { ProjectDemo, PublicRepository } from '../lib/site-schema';

/** A reviewed snapshot, not a live GitHub/Vercel sync. See docs/PROJECT_VERIFICATION.md. */
export const repositoryReviewDate = '2026-11-11';
export const reviewedRahatDemo: ProjectDemo = {
  availability: 'verified',
  url: 'https://rahat-hospital-reserch-centre-w9oe.vercel.app/',
  verifiedOn: repositoryReviewDate,
};
const checkedDemo = (url: string): ProjectDemo => ({
  availability: 'verified',
  url,
  verifiedOn: repositoryReviewDate,
});
const noDemo = (reason: string): ProjectDemo => ({ availability: 'unavailable', reason });

export const reviewedPublicRepositories: PublicRepository[] = [
  {
    id: 'repo-allu',
    name: 'allu',
    url: 'https://github.com/vikas-bhar/allu',
    description:
      'Farmer’s Life: a Three.js farm simulation with planting, watering, harvesting, and clock-based crop growth.',
    status: 'code',
    tags: ['JavaScript', 'Three.js', 'localStorage'],
    visible: true,
    checkedOn: repositoryReviewDate,
    demo: checkedDemo('https://allu-eight.vercel.app/'),
    evidenceNote:
      'Public repository metadata, README, and package manifest reviewed. The Vercel dashboard export matches this repository; the public farm page was retrieved. Gameplay and saved-state behavior were not independently tested.',
  },
  {
    id: 'repo-learn-skill-app',
    name: 'learn-skill-',
    url: 'https://github.com/vikas-bhar/learn-skill-',
    description:
      'SkillPath AI: an adaptive-learning application with diagnostic assessments, skill roadmaps, study notes, and a persistent demo mode.',
    status: 'code',
    tags: ['React', 'TypeScript', 'Express', 'Firebase'],
    visible: true,
    checkedOn: repositoryReviewDate,
    demo: checkedDemo('https://learn-skill-rho.vercel.app/'),
    evidenceNote:
      'Public README and package manifest reviewed. The exact trailing-hyphen repository matches both the GitHub homepage and Vercel export. The landing page was retrieved; AI generation, sign-in, and cloud sync were not tested.',
  },
  {
    id: 'repo-leadscout',
    name: 'leadscout',
    url: 'https://github.com/vikas-bhar/leadscout',
    description:
      'A freelancer client-discovery application presenting business-gap analysis and draft outreach pitches.',
    status: 'code',
    tags: ['Next.js', 'TypeScript', 'Supabase'],
    visible: true,
    checkedOn: repositoryReviewDate,
    demo: checkedDemo('https://leadscout-ashy.vercel.app/'),
    evidenceNote:
      'Public repository and package manifest reviewed; the GitHub homepage and Vercel export agree. The public page explicitly labels sample leads and pitches. No live scan, outreach, payment, or claimed performance was verified. This is not Kisan Sathi’s differently named source.',
  },
  {
    id: 'repo-govt-hs-sirah',
    name: 'Govt-HS-Sirah-',
    url: 'https://github.com/vikas-bhar/Govt-HS-Sirah-',
    description:
      'A PM Shri High School Sirah information-site project with notices, a photo gallery, and a school magazine.',
    status: 'code',
    tags: ['HTML', 'JavaScript', 'Express'],
    visible: true,
    checkedOn: repositoryReviewDate,
    demo: checkedDemo('https://govths-sirah.vercel.app/'),
    evidenceNote:
      'The exact repository is linked in the Vercel export; its public page, README, and package manifest were reviewed. The README says shared Supabase publishing still needs configuration. No school endorsement or production administration is implied. This is separate from LSSS School.',
  },
  {
    id: 'repo-portfilio',
    name: 'portfilio',
    url: 'https://github.com/vikas-bhar/portfilio',
    description:
      'This React and TypeScript portfolio, with an Express content API, authenticated draft publishing, résumé exports, and AI-readable text.',
    status: 'code',
    tags: ['React', 'TypeScript', 'Express', 'Vite'],
    visible: true,
    checkedOn: repositoryReviewDate,
    demo: checkedDemo('https://portfilio-three-alpha.vercel.app/'),
    evidenceNote:
      'Public source confirmed. The Vercel export maps this deployment to the exact repository, and the public portfolio page was retrieved. This demo alias does not change the configured canonical domain or establish that this branch is deployed.',
  },
  {
    id: 'repo-rasa-by-gulab',
    name: 'RASA-by-Gulab',
    url: 'https://github.com/vikas-bhar/RASA-by-Gulab',
    description:
      'The public Next.js source for the existing Rasa by Gulab direct-ordering concept—not an official restaurant website.',
    status: 'code',
    tags: ['Next.js', 'React', 'TypeScript'],
    visible: true,
    checkedOn: repositoryReviewDate,
    demo: checkedDemo('https://rasa-by-gulab.vercel.app/'),
    evidenceNote:
      'GitHub now reports this exact repository as public. The package manifest and concept-preview page were reviewed. Sample business details remain explicitly unconfirmed; no order was placed. The existing flagship remains one project, not a duplicate card.',
  },
  {
    id: 'repo-chess',
    name: 'chess',
    url: 'https://github.com/vikas-bhar/chess',
    description:
      'Wizard Chess: a Three.js chess project with a gothic scene, PWA assets, and a Python online-room server described in the README.',
    status: 'code',
    tags: ['JavaScript', 'Three.js', 'Python', 'PWA'],
    visible: true,
    checkedOn: repositoryReviewDate,
    demo: {
      availability: 'unverified',
      url: 'https://chess-eta-puce.vercel.app/',
      reason:
        'The Vercel dashboard export lists this URL but also says “No Production Deployment”. A page fetch failed; a working deployment and online rooms are not confirmed.',
    },
    evidenceNote:
      'Public repository contents and README reviewed only. The exported deployment link is provided as unverified, not as proof of playable or production multiplayer chess.',
  },
  {
    id: 'repo-ads-blockker',
    name: 'ads-blockker',
    url: 'https://github.com/vikas-bhar/ads-blockker',
    description:
      'ShieldAd: a filter-list compiler, Manifest V3 browser extension, and Android DNS-only VPN project described by its README.',
    status: 'code',
    tags: ['JavaScript', 'Node.js', 'Chrome MV3', 'Kotlin'],
    visible: true,
    checkedOn: repositoryReviewDate,
    demo: noDemo(
      'No matching Vercel web demo was supplied; browser and Android tools are source-only here.',
    ),
    evidenceNote:
      'Public repository root and README reviewed, not the installed extension or Android app. ShieldAd is a separate project; it is not evidence for FocusPulse’s native-daemon architecture.',
  },
  {
    id: 'repo-agent-bucket',
    name: 'agent-bucket',
    url: 'https://github.com/vikas-bhar/agent-bucket',
    description:
      'A source repository for scoped JSON context bundles and protected-path checks for AI coding workflows.',
    status: 'code',
    tags: ['Node.js', 'CLI', 'JSON'],
    visible: true,
    checkedOn: repositoryReviewDate,
    demo: noDemo('No matching Vercel demo was supplied for this command-line tool.'),
    evidenceNote:
      'Public repository root and README reviewed. The tool was not executed and its guardrail behavior is not independently verified.',
  },
  {
    id: 'repo-browser-agent-connecter',
    name: 'browser-agent-connecter',
    url: 'https://github.com/vikas-bhar/browser-agent-connecter',
    description:
      'A public repository currently containing a title-only README; no application implementation was found in the reviewed root.',
    status: 'readme-only',
    tags: [],
    visible: true,
    checkedOn: repositoryReviewDate,
    demo: noDemo('No implementation or matching Vercel demo was supplied.'),
    evidenceNote:
      'Public root listing contains only README.md. No browser-agent integration is claimed.',
  },
  {
    id: 'repo-learn-skill',
    name: 'learn-skill',
    url: 'https://github.com/vikas-bhar/learn-skill',
    description:
      'A separate README-only public repository, distinct from the implemented learn-skill- application.',
    status: 'readme-only',
    tags: [],
    visible: true,
    checkedOn: repositoryReviewDate,
    demo: noDemo(
      'No demo is matched to this exact repository; SkillPath AI belongs to learn-skill-.',
    ),
    evidenceNote:
      'The reviewed root contains a one-character README only. Do not attach the trailing-hyphen repository’s demo here.',
  },
  {
    id: 'repo-omni-voice',
    name: 'omni-voice',
    url: 'https://github.com/vikas-bhar/omni-voice',
    description:
      'An empty public repository. It is not the separate, privately labeled omnivoice repository in the supplied export.',
    status: 'empty',
    tags: [],
    visible: true,
    checkedOn: repositoryReviewDate,
    demo: noDemo(
      'No source files or matching Vercel demo were available for this exact repository.',
    ),
    evidenceNote:
      'GitHub public metadata confirms the repository; the contents API reports it is empty. No voice application or technology stack is claimed.',
  },
];
