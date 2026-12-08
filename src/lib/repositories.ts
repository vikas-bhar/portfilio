export const repositoryStatusLabels = {
  code: 'Source code',
  'readme-only': 'README only',
  empty: 'Empty repository',
} as const;

/** GitHub repository names are case-insensitive; presentation keeps their exact spelling. */
export const repositoryUrlKey = (url: string) =>
  url
    .trim()
    .replace(/\/+$/, '')
    .replace(/\.git$/i, '')
    .toLowerCase();
