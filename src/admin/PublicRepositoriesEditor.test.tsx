import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defaultContent } from '../data/portfolio';
import { normalizeContent } from './helpers';
import PublicRepositoriesEditor from './PublicRepositoriesEditor';

describe('protected repository editing', () => {
  it('imports into the working copy only and keeps publication behind the existing workflow', async () => {
    const user = userEvent.setup();
    const content = structuredClone(defaultContent);
    content.publicRepositories = [];
    content.profile.name = 'Existing published identity';
    const onChange = vi.fn();
    const fetch = vi.spyOn(globalThis, 'fetch');
    render(<PublicRepositoriesEditor content={content} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Import reviewed GitHub & Vercel links' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]![0].publicRepositories).toHaveLength(12);
    expect(onChange.mock.calls[0]![0].profile.name).toBe('Existing published identity');
    expect(content.publicRepositories).toHaveLength(0);
    expect(
      screen.getByText(/working copy only\. Save draft → Preview → Publish/),
    ).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
    fetch.mockRestore();
  });

  it('edits selected evidence, URLs and visibility without mutating other content', async () => {
    const user = userEvent.setup();
    const content = structuredClone(defaultContent);
    const onChange = vi.fn();
    render(
      <PublicRepositoriesEditor
        content={content}
        onChange={onChange}
        initialSelectedId="repo-chess"
      />,
    );
    expect(screen.getByLabelText('Repository name')).toHaveValue('chess');
    expect(screen.getByLabelText('Repository demo availability')).toHaveValue('unverified');
    expect(
      screen.getByRole('button', { name: 'Import reviewed GitHub & Vercel links' }),
    ).toBeDisabled();
    await user.click(screen.getByLabelText('Show repository on the site'));
    const updated = onChange.mock.lastCall![0];
    expect(
      updated.publicRepositories.find((row: { name: string }) => row.name === 'chess').visible,
    ).toBe(false);
    expect(updated.projects).toEqual(content.projects);
    expect(content.publicRepositories.find((row) => row.name === 'chess')!.visible).toBe(true);
    expect(
      (screen.getByLabelText('Repository demo explanation') as HTMLTextAreaElement).value,
    ).toContain('No Production Deployment');
  });

  it('creates hidden empty rows and normalizes technology lines without claiming a demo', async () => {
    const user = userEvent.setup();
    const content = structuredClone(defaultContent);
    content.publicRepositories[0]!.tags = [' JavaScript ', '', ' Three.js '];
    const normalized = normalizeContent(content);
    expect(normalized.success).toBe(true);
    if (normalized.success)
      expect(normalized.data.publicRepositories[0]!.tags).toEqual(['JavaScript', 'Three.js']);
    const onChange = vi.fn();
    render(
      <PublicRepositoriesEditor
        content={content}
        onChange={onChange}
        initialSelectedId={content.publicRepositories[0]!.id}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Add repository' }));
    const created = onChange.mock.lastCall![0].publicRepositories.at(-1);
    expect(created).toMatchObject({
      visible: false,
      status: 'empty',
      demo: { availability: 'unavailable' },
    });
    expect(content.publicRepositories).toHaveLength(12);
  });
});
