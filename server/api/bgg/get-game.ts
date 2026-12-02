import { XMLParser } from 'fast-xml-parser';
import { apiURL } from './common';

const parser = new XMLParser({
  ignoreAttributes: false,
});

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const searchText = String(query.query || '').trim();
    if (!searchText) {
      return { result: { query: 'user must be a string' } };
    }
    const res = await $fetch(`${apiURL}/search`, { query: { query: searchText, exact: 1 } });
    return parser.parse(res as string);
  } catch (error: unknown) {
    console.error('[bgg/get-game]', error);
    return { result: [], error: error instanceof Error ? error.message : 'BGG search failed' };
  }
});
