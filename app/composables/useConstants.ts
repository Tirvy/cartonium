const columns = [
  'title',
  'titles',
  'aliasTesera',
  'id',
  'idBgg',
  'idTesera',
  'linkBgg',
  'linkTesera',
  'photoUrl',
  'playersGood',
  'playersMax',
  'playersMin',
  'playtimeAvg',
  'playtimeMax',
  'playtimeMin',
  'ratingBgg',
  'ratingTesera',
  'year',
] as const;

export type GameBoxColumn = typeof columns[number];

const constants = {
  columns: [...columns],
} satisfies Record<string, GameBoxColumn[]>;

export function useConstants(key: 'columns'): GameBoxColumn[] {
  return [...constants[key]];
}
