import { afterEach, describe, expect, it, vi } from 'vitest';
import { BlobStore, ConflictError, createStore, resetMemoryBlobStore } from './store';

afterEach(() => {
  resetMemoryBlobStore();
  vi.unstubAllEnvs();
});

describe('in-memory BlobStore stub contract', () => {
  it('reads stored content with its ETag', async () => {
    const store = new BlobStore('test-token-not-a-real-secret', 'isolated/v1');
    expect(await store.read('published')).toBeNull();
    await store.write('published', { revision: 'one' }, null);
    const stored = await store.read<{ revision: string }>('published');
    expect(stored?.value).toEqual({ revision: 'one' });
    expect(typeof stored?.etag).toBe('string');
  });

  it('does not overwrite first creation and requires matching ETag on subsequent writes', async () => {
    const store = new BlobStore('test-token-not-a-real-secret', 'isolated/v1');
    await store.write('draft', { revision: 'one' }, null);
    await expect(store.write('draft', { revision: 'dup' }, null)).rejects.toBeInstanceOf(
      ConflictError,
    );
    const current = await store.read('draft');
    await store.write('draft', { revision: 'two' }, current!.etag);
    expect((await store.read<{ revision: string }>('draft'))?.value).toEqual({ revision: 'two' });
    await expect(store.write('draft', { revision: 'stale' }, 'old-etag')).rejects.toBeInstanceOf(
      ConflictError,
    );
  });

  it('separates production and preview namespaces by default', async () => {
    vi.stubEnv('BLOB_READ_WRITE_TOKEN', 'test-token-not-a-real-secret');
    vi.stubEnv('PORTFOLIO_BLOB_PREFIX', '');
    vi.stubEnv('VERCEL_ENV', 'preview');
    await createStore().write('published', { env: 'preview' }, null);
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(await createStore().read('published')).toBeNull();
  });
});
