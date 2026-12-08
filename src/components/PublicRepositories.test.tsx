import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { defaultContent } from '../data/portfolio';
import { SiteContext } from '../context/site-context';
import PublicRepositories from './PublicRepositories';

function renderRepositories(content = structuredClone(defaultContent)) {
  return render(
    <SiteContext.Provider
      value={{ content, revision: 'published-test', previewMode: false, loadError: null }}
    >
      <PublicRepositories />
    </SiteContext.Provider>,
  );
}

describe('public repository index', () => {
  it('links every exact public source and labels the six checked demos, one unverified demo, and unfinished repos', () => {
    const { container } = renderRepositories();
    expect(container.querySelectorAll('#repository-list > li')).toHaveLength(12);
    for (const repository of defaultContent.publicRepositories) {
      expect(
        screen.getByRole('link', { name: `GitHub repository: ${repository.name}` }),
      ).toHaveAttribute('href', repository.url);
      const row = container.querySelectorAll('#repository-list > li')[
        defaultContent.publicRepositories.indexOf(repository)
      ] as HTMLElement;
      if (repository.demo.availability === 'verified') {
        expect(
          within(row).getByRole('link', { name: `Vercel demo: ${repository.name}` }),
        ).toHaveAttribute('href', repository.demo.url);
      } else if (repository.demo.availability === 'unverified') {
        expect(
          within(row).getByRole('link', { name: `Unverified Vercel demo: ${repository.name}` }),
        ).toHaveTextContent('Demo · unverified');
        expect(within(row).getByRole('link', { name: /Unverified Vercel demo/ })).toHaveAttribute(
          'href',
          repository.demo.url,
        );
      } else {
        expect(within(row).queryByRole('link', { name: /Vercel demo/ })).not.toBeInTheDocument();
        expect(within(row).getByText('No web demo')).toBeInTheDocument();
      }
    }
    expect(screen.getAllByText('README only')).toHaveLength(2);
    expect(screen.getByText('Empty repository')).toBeInTheDocument();
    container
      .querySelectorAll('a')
      .forEach((link) => expect(link).toHaveAttribute('rel', 'noopener noreferrer'));
  });

  it('searches only the public index, clears accessibly, and exposes verification limits on demand', async () => {
    const user = userEvent.setup();
    const { container } = renderRepositories();
    const search = screen.getByRole('searchbox', { name: 'Search public repositories' });
    await user.type(search, 'skillpath TYPEscript');
    expect(container.querySelectorAll('#repository-list > li')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'learn-skill-' })).toBeInTheDocument();
    expect(screen.getByText('1 of 12 public repositories')).toBeInTheDocument();
    await user.click(screen.getByText('Link checks & limitations'));
    expect(
      screen.getByText(/AI generation, sign-in, and cloud sync were not tested/),
    ).toBeVisible();
    await user.keyboard('{Escape}');
    // Escape only clears a focused search input, not unrelated disclosures.
    await user.click(search);
    await user.keyboard('{Escape}');
    expect(search).toHaveValue('');
    expect(container.querySelectorAll('#repository-list > li')).toHaveLength(12);
    await user.type(search, 'not-a-repository');
    expect(container.querySelectorAll('#repository-list > li')).toHaveLength(0);
    expect(screen.getByText(/No matching public repositories/)).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Clear repository search' })[0]!);
    expect(search).toHaveValue('');
    expect(search).toHaveFocus();
  });

  it('honors published order, hidden rows, edited fields, and an intentionally empty older publication', () => {
    const content = structuredClone(defaultContent);
    content.publicRepositories = [content.publicRepositories[6]!, content.publicRepositories[0]!];
    content.publicRepositories[0]!.visible = false;
    content.publicRepositories[1]!.name = 'Published repository';
    content.publicRepositories[1]!.description = 'Published description, not factory fallback.';
    const view = renderRepositories(content);
    expect(view.container.querySelectorAll('#repository-list > li')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Published repository' })).toBeInTheDocument();
    expect(screen.getByText('Published description, not factory fallback.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'chess' })).not.toBeInTheDocument();
    view.unmount();
    content.publicRepositories = [];
    const empty = renderRepositories(content);
    expect(empty.container).toBeEmptyDOMElement();
  });
});
