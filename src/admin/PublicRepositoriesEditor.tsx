import { useMemo, useState } from 'react';
import { reviewedPublicRepositories, repositoryReviewDate } from '../data/public-repositories';
import { createRepositoryReviewImport } from '../lib/repository-review';
import { repositoryStatusLabels } from '../lib/repositories';
import type { ProjectDemo, PublicRepository } from '../lib/site-schema';
import { CheckField, Field, LinesField, MoveButtons, Panel, SelectField } from './Fields';
import { moveItem, today, uniqueId } from './helpers';
import type { ContentEditorProps } from './types';

export default function PublicRepositoriesEditor({
  content,
  onChange,
  initialSelectedId,
}: ContentEditorProps & { initialSelectedId?: string }) {
  const [selectedId, setSelectedId] = useState(
    initialSelectedId ?? content.publicRepositories[0]?.id ?? '',
  );
  const [notice, setNotice] = useState('');
  const plan = useMemo(() => createRepositoryReviewImport(content), [content]);
  const rows = content.publicRepositories;
  const index = Math.max(
    0,
    rows.findIndex((repository) => repository.id === selectedId),
  );
  const selected = rows[index];
  const update = (patch: Partial<PublicRepository>) => {
    onChange({
      ...content,
      publicRepositories: rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    });
    setNotice('');
  };
  const path = (key: string) => `publicRepositories.${index}.${key}`;
  const add = () => {
    const repository: PublicRepository = {
      id: uniqueId('repo'),
      name: 'New repository',
      url: '',
      description: 'Add a factual description of this public repository.',
      status: 'empty',
      tags: [],
      visible: false,
      demo: { availability: 'unavailable', reason: 'No web demo has been supplied.' },
      evidenceNote: '',
    };
    onChange({ ...content, publicRepositories: [...rows, repository] });
    setSelectedId(repository.id);
    setNotice('');
  };
  const demoState = (availability: string) => {
    const url = selected?.demo.url ?? '';
    const demo: ProjectDemo =
      availability === 'verified'
        ? {
            availability,
            url,
            verifiedOn:
              selected?.demo.availability === 'verified' ? selected.demo.verifiedOn : today(),
          }
        : availability === 'unverified'
          ? { availability, url, reason: 'Owner-provided URL; not independently verified.' }
          : { availability: 'unavailable', reason: 'No web demo has been supplied.' };
    update({ demo });
  };

  return (
    <Panel
      title="Public repositories & demos"
      description="A separate public-code index. README-only and empty repositories are not presented as finished projects. These rows use the same protected draft/preview/publish workflow."
    >
      <p className="admin-field-help">
        Reviewed snapshot: {reviewedPublicRepositories.length} public repositories ·{' '}
        {repositoryReviewDate}. This is not a live account sync. Import adds missing rows and
        corrects recognized legacy Rasa, Kisan, Sheet Craft, and Rahat links only. Existing
        repository rows, custom URLs, project order, visibility, and custom narratives are
        preserved.
      </p>
      <div className="admin-review-import">
        <button
          type="button"
          className="admin-button"
          disabled={!plan.addedRepositories.length && !plan.updatedProjects.length}
          onClick={() => {
            onChange(plan.content);
            setNotice(
              `Added ${plan.addedRepositories.length} repositories and updated ${plan.updatedProjects.length} recognized project link records in this working copy only. Save draft → Preview → Publish when ready.`,
            );
          }}
        >
          Import reviewed GitHub & Vercel links
        </button>
        <p className="admin-field-help">
          {plan.addedRepositories.length} missing repositories · {plan.updatedProjects.length}{' '}
          recognized project updates
          {plan.updatedProjects.length > 0 && `: ${plan.updatedProjects.join(', ')}`}
          {plan.skippedRepositories > 0 &&
            ` · ${plan.skippedRepositories} skipped (ID conflict or 60-row limit)`}
        </p>
      </div>
      {notice && (
        <p className="admin-notice" aria-live="polite">
          {notice}
        </p>
      )}
      <details className="admin-repository-details" open={initialSelectedId ? true : undefined}>
        <summary>Edit public repository links ({rows.length})</summary>
        <div className="admin-repository-controls">
          {rows.length > 0 && (
            <SelectField
              label="Choose public repository"
              value={selected?.id ?? ''}
              onChange={setSelectedId}
              options={rows.map((row) => ({
                value: row.id,
                label: `${row.name}${row.visible ? '' : ' (hidden)'}`,
              }))}
            />
          )}
          <button type="button" className="admin-button" onClick={add} disabled={rows.length >= 60}>
            Add repository
          </button>
          {selected && (
            <MoveButtons
              index={index}
              length={rows.length}
              label={`${selected.name} repository`}
              onMove={(direction) =>
                onChange({ ...content, publicRepositories: moveItem(rows, index, direction) })
              }
              onRemove={() => {
                if (
                  window.confirm(
                    `Remove ${selected.name} from this working copy? Save and publish to update the site.`,
                  )
                )
                  onChange({ ...content, publicRepositories: rows.filter((_, i) => i !== index) });
              }}
            />
          )}
        </div>
        {selected ? (
          <div className="admin-repository-fields" key={selected.id}>
            <CheckField
              label="Show repository on the site"
              checked={selected.visible}
              onChange={(visible) => update({ visible })}
            />
            <div className="admin-field-grid">
              <Field
                label="Repository name"
                value={selected.name}
                onChange={(name) => update({ name })}
                path={path('name')}
                required
                maxLength={160}
              />
              <Field
                label="Repository GitHub URL"
                value={selected.url}
                onChange={(url) => update({ url })}
                path={path('url')}
                type="url"
                required
                maxLength={2000}
                help="Use the exact public github.com/owner/repository URL, not a profile or a similarly named private project."
              />
              <SelectField
                label="Repository contents"
                value={selected.status}
                onChange={(status) => update({ status: status as PublicRepository['status'] })}
                options={Object.entries(repositoryStatusLabels).map(([value, label]) => ({
                  value,
                  label,
                }))}
                path={path('status')}
              />
              <Field
                label="Repository reviewed on (optional)"
                type="date"
                value={selected.checkedOn ?? ''}
                onChange={(checkedOn) => update({ checkedOn: checkedOn || undefined })}
                path={path('checkedOn')}
              />
            </div>
            <Field
              label="Repository description"
              value={selected.description}
              onChange={(description) => update({ description })}
              path={path('description')}
              area
              required
              maxLength={1500}
            />
            <LinesField
              label="Repository technologies"
              value={selected.tags}
              onChange={(tags) => update({ tags })}
              path={path('tags')}
              help="One per line, up to eight. Leave empty when no implementation is available."
            />
            <div className="admin-field-grid">
              <SelectField
                label="Repository demo availability"
                value={selected.demo.availability}
                onChange={demoState}
                path={path('demo.availability')}
                options={[
                  { value: 'verified', label: 'Public page checked (not a full product test)' },
                  { value: 'unverified', label: 'Provided link · unverified' },
                  { value: 'unavailable', label: 'No web demo / unavailable' },
                ]}
              />
              {selected.demo.availability !== 'unavailable' && (
                <Field
                  label="Repository demo URL"
                  value={selected.demo.url}
                  onChange={(url) => update({ demo: { ...selected.demo, url } })}
                  path={path('demo.url')}
                  type="url"
                  required
                  maxLength={2000}
                />
              )}
              {selected.demo.availability === 'verified' && (
                <Field
                  label="Repository demo page checked on"
                  value={selected.demo.verifiedOn}
                  onChange={(verifiedOn) =>
                    update({ demo: { ...selected.demo, verifiedOn } as ProjectDemo })
                  }
                  path={path('demo.verifiedOn')}
                  type="date"
                  required
                />
              )}
            </div>
            {selected.demo.availability !== 'verified' && (
              <Field
                label="Repository demo explanation"
                value={selected.demo.reason}
                onChange={(reason) => update({ demo: { ...selected.demo, reason } as ProjectDemo })}
                path={path('demo.reason')}
                area
                maxLength={1000}
                required
              />
            )}
            <Field
              label="Repository evidence & limitations"
              value={selected.evidenceNote}
              onChange={(evidenceNote) => update({ evidenceNote })}
              path={path('evidenceNote')}
              area
              maxLength={2000}
            />
          </div>
        ) : (
          <p className="admin-field-help">
            No public repositories in this publication yet. Import the reviewed links or add a row.
          </p>
        )}
      </details>
    </Panel>
  );
}
