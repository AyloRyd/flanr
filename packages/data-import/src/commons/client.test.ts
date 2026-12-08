import { describe, expect, it } from 'vitest';
import type { CommonsFile } from './metadata.ts';
import { fetchCommonsFiles } from './client.ts';

const userAgent = 'FlanrTest/0.0';

async function collect(batches: AsyncGenerator<CommonsFile[]>) {
  const all: CommonsFile[][] = [];
  for await (const batch of batches) all.push(batch);
  return all;
}

const page = (title: string) => ({
  title,
  imageinfo: [{ extmetadata: { License: { value: 'cc0' } } }],
});

describe('fetchCommonsFiles', () => {
  it('asks for files in batches of 50 with a User-Agent', async () => {
    const requests: { url: URL; userAgent: string | undefined }[] = [];
    const fakeFetch = (async (url: URL, init?: RequestInit) => {
      requests.push({ url, userAgent: (init?.headers as Record<string, string>)['User-Agent'] });
      const titles = url.searchParams.get('titles')?.split('|') ?? [];
      return new Response(JSON.stringify({ query: { pages: titles.map(page) } }));
    }) as typeof fetch;
    const names = Array.from({ length: 70 }, (_, i) => `Flag ${i}.svg`);

    const batches = await collect(fetchCommonsFiles(names, { userAgent, fetch: fakeFetch }));

    expect(batches.map((batch) => batch.length)).toEqual([50, 20]);
    expect(requests[0]?.userAgent).toBe(userAgent);
    expect(requests[0]?.url.searchParams.get('titles')?.split('|')[0]).toBe('File:Flag 0.svg');
    expect(requests[0]?.url.searchParams.get('maxlag')).toBe('5');
  });

  it('follows normalised and redirected titles back to the names asked for', async () => {
    const fakeFetch = (async () =>
      new Response(
        JSON.stringify({
          query: {
            normalized: [{ from: 'File:Old_name.svg', to: 'File:Old name.svg' }],
            redirects: [{ from: 'File:Old name.svg', to: 'File:New name.svg' }],
            pages: [page('File:New name.svg'), { title: 'File:Gone.svg', missing: true }],
          },
        }),
      )) as typeof fetch;

    const [batch] = await collect(
      fetchCommonsFiles(['Old_name.svg', 'Gone.svg'], { userAgent, fetch: fakeFetch }),
    );

    expect(batch).toMatchObject([
      { name: 'Old_name.svg', missing: false, currentName: 'New name.svg', licenceCode: 'cc0' },
      { name: 'Gone.svg', missing: true },
    ]);
  });

  it('waits and tries again when Wikimedia lags', async () => {
    let calls = 0;
    const waits: number[] = [];
    const fakeFetch = (async () => {
      calls++;
      return calls === 1
        ? new Response(JSON.stringify({ error: { code: 'maxlag', info: 'lag' } }), {
            headers: { 'Retry-After': '2' },
          })
        : new Response(JSON.stringify({ query: { pages: [page('File:A.svg')] } }));
    }) as typeof fetch;

    const [batch] = await collect(
      fetchCommonsFiles(['A.svg'], {
        userAgent,
        fetch: fakeFetch,
        sleep: async (ms) => void waits.push(ms),
      }),
    );

    expect(waits).toEqual([2000]);
    expect(batch?.[0]?.missing).toBe(false);
  });
});
