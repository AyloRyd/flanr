import {
  extmetadataFields,
  parseCommonsPage,
  type CommonsFile,
  type CommonsPageJson,
} from './metadata.ts';

const endpoint = 'https://commons.wikimedia.org/w/api.php';
// The API takes at most 50 titles per request.
const batchSize = 50;
const maxAttempts = 5;
const defaultRetrySeconds = 5;

export interface CommonsClientOptions {
  /** Identifies the client to Wikimedia, as their User-Agent policy requires. */
  userAgent: string;
  fetch?: typeof fetch;
  sleep?: (milliseconds: number) => Promise<void>;
}

/**
 * Fetches the licence and author of Commons files in batches, one request at a time, with the
 * same manners towards Wikimedia as the Wikidata client: maxlag, and waiting when told to.
 */
export async function* fetchCommonsFiles(
  names: string[],
  options: CommonsClientOptions,
): AsyncGenerator<CommonsFile[]> {
  for (let start = 0; start < names.length; start += batchSize) {
    const batch = names.slice(start, start + batchSize);
    const pages = await requestPages(batch, options);
    yield batch.map((name) => parseCommonsPage(name, pages.get(name)));
  }
}

async function requestPages(
  names: string[],
  options: CommonsClientOptions,
): Promise<Map<string, CommonsPageJson>> {
  const doFetch = options.fetch ?? fetch;
  const sleep = options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
  const url = new URL(endpoint);
  url.search = new URLSearchParams({
    action: 'query',
    titles: names.map((name) => `File:${name}`).join('|'),
    prop: 'imageinfo',
    iiprop: 'extmetadata|mime|size',
    iiextmetadatafilter: extmetadataFields.join('|'),
    iiextmetadatalanguage: 'en',
    redirects: '1',
    format: 'json',
    formatversion: '2',
    maxlag: '5',
  }).toString();

  for (let attempt = 1; ; attempt++) {
    const response = await doFetch(url, { headers: { 'User-Agent': options.userAgent } });
    const body = response.ok ? ((await response.json()) as CommonsResponse) : null;
    if (body?.query) return pagesByRequestedName(names, body.query);

    const retryable =
      body?.error?.code === 'maxlag' || response.status === 429 || response.status >= 500;
    if (!retryable || attempt >= maxAttempts) {
      throw new Error(
        `Commons request failed: ${body?.error?.info ?? `HTTP ${response.status}`} (${names[0]}…)`,
      );
    }
    const retrySeconds = Number(response.headers.get('Retry-After')) || defaultRetrySeconds;
    await sleep(retrySeconds * 1000 * attempt);
  }
}

interface TitleChange {
  from: string;
  to: string;
}

interface CommonsResponse {
  query?: { pages?: CommonsPageJson[]; normalized?: TitleChange[]; redirects?: TitleChange[] };
  error?: { code: string; info: string };
}

/**
 * Keys the pages by the names that were asked for. Commons answers under the normalised title
 * (underscores become spaces) and, for a renamed file, under the title it redirects to.
 */
function pagesByRequestedName(
  names: string[],
  query: NonNullable<CommonsResponse['query']>,
): Map<string, CommonsPageJson> {
  const pageByTitle = new Map((query.pages ?? []).map((page) => [page.title, page]));
  const follow = (changes: TitleChange[] | undefined, title: string) =>
    changes?.find((change) => change.from === title)?.to ?? title;

  const result = new Map<string, CommonsPageJson>();
  for (const name of names) {
    const title = follow(query.redirects, follow(query.normalized, `File:${name}`));
    const page = pageByTitle.get(title);
    if (page) result.set(name, page);
  }
  return result;
}
