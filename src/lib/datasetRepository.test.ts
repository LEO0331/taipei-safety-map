import { describe, expect, it, vi } from 'vitest';
import { boundedJson, createDatasetRepository, validateDatasetShape } from './datasetRepository';
describe('dataset repository', () => {
  it('shares in-flight requests and only fetches selected fields', async () => {
    const fetcher = vi.fn(async () => new Response('[{"id":"synthetic"}]'));
    const repository = createDatasetRepository(fetcher, '/data/');
    const result = await Promise.all([repository.fields(['shelters']), repository.fields(['shelters'])]);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(result[0]).toEqual(result[1]);
    expect(Object.keys(result[0])).toEqual(['shelters']);
  });
  it('isolates failures and permits retry without manufacturing empty records', async () => {
    const fetcher = vi.fn(async (url: RequestInfo | URL) => String(url).includes('shelters') ? new Response('null') : new Response('[{}]'));
    const repository = createDatasetRepository(fetcher, '/data/');
    await expect(repository.fields(['shelters'])).rejects.toThrow();
    await expect(repository.fields(['aeds'])).resolves.toEqual({aeds:[{}]});
    await expect(repository.fields(['shelters'])).rejects.toThrow();
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
  it('rejects malformed payloads and enforces the streaming byte limit', async () => {
    expect(() => validateDatasetShape([null], 'array')).toThrow();
    await expect(boundedJson(new Response('[12345]'), 3)).rejects.toThrow();
    await expect(boundedJson(new Response('invalid'))).rejects.toThrow();
  });
});
