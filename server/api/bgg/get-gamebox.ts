import { apiURL } from "./common";
import { XMLParser } from "fast-xml-parser";
import type { GameBoxDataBgg } from '#shared/types/frontend'

const parser = new XMLParser({
  ignoreAttributes: false,
});

function getGoodRating(poll: any[]) {
  const ratings = poll.find((item: any) => item['@_name'] === 'suggested_numplayers');
  return arrize(ratings.results).map((item: any) => {
    const results = {
      best: +item.result.find((item: any) => item['@_value'] === 'Best')["@_numvotes"],
      good: +item.result.find((item: any) => item['@_value'] === 'Recommended')["@_numvotes"],
      bad: +item.result.find((item: any) => item['@_value'] === 'Not Recommended')["@_numvotes"],
    }
    return {
      results,
      players: +item["@_numplayers"]
    }
  }).filter((item: any) => {
    return item.results.best > item.results.bad || item.results.good > item.results.bad;
  }).filter((item: any) => {
    return !!item.players
  }).map((item: any) => {
    return item.players
  })
}

function getName(obj: any): string {
  return arrize(obj.items.item.name).find((item: any) => item['@_type'] === 'primary')['@_value']
}

export default defineEventHandler(async (event): Promise<GameBoxDataBgg | null> => {
  try {
    const query = getQuery(event);
    const id = +(query.id as string);

    if (!id) {
      return null;
    }

    const res = await $fetch(`${apiURL}/thing`, { query: { id: id, stats: 1, } });
    const ret = parser.parse(res as string);

    const retObject: GameBoxDataBgg = {
      title: getName(ret),
      idBgg: +ret.items.item['@_id'],
      playersMin: +ret.items.item.minplayers['@_value'],
      playersMax: +ret.items.item.maxplayers['@_value'],
      playersGood: getGoodRating(ret.items.item.poll),
      playtimeMin: +ret.items.item.minplaytime['@_value'],
      playtimeMax: +ret.items.item.maxplaytime['@_value'],
      playtimeAvg: +ret.items.item.playingtime['@_value'],
      ratingBgg: +ret.items.item.statistics.ratings.average['@_value'],
      weightBgg: +ret.items.item.statistics.ratings.averageweight['@_value'],
      year: +ret.items.item.yearpublished['@_value'],
      linkBgg: `https://boardgamegeek.com/boardgame/${+ret.items.item['@_id']}/`,
    }
    return retObject;

  } catch (error: unknown) {
    console.error('[bgg/get-gamebox]', error);
  }
  return null;
});

function arrize(data: any) {
  if (Array.isArray(data)) {
    return data;
  }
  return [data];
}
