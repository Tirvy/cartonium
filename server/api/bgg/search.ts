import { XMLParser } from 'fast-xml-parser';
import type { GameBoxSearchResult } from '#shared/types/frontend';
import { apiURL } from './common';

const parser = new XMLParser({
  ignoreAttributes: false,
});

function parseGameData(item: any): GameBoxSearchResult {
  return {
    id: Number(item['@_id']),
    title: item.name?.['@_value'],
    year: Number(item.yearpublished?.['@_value']),
  };
}

function formatResult(data: any): GameBoxSearchResult[] {
  const items = data.items?.item;
  if (Array.isArray(items)) {
    return items.map((item: any) => parseGameData(item));
  }
  if (items) {
    return [parseGameData(items)];
  }
  return [];
}

async function getGameData(searchTexts: string[]): Promise<GameBoxSearchResult[]> {
  for (const searchText of searchTexts) {
    const res = await $fetch(`${apiURL}/search`, { query: { query: searchText } });
    const parsed = parser.parse(res as string);
    if (parsed.items?.item) {
      return formatResult(parsed);
    }
  }

  return [];
}

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const searchTexts: string[] = Array.isArray(query.titles) ? query.titles : [query.titles];

    if (!searchTexts.length) {
      return { query: 'titles must be a string' };
    }

    return { items: await getGameData(searchTexts) };
  } catch (error: unknown) {
    console.error('[bgg/search]', error);
    return { items: [], error: error instanceof Error ? error.message : 'BGG search failed' };
  }
});
