import type { Json } from '#shared/types/database';

export function listToHashed(sortSource: { id?: number | undefined }[]) {
  return sortSource.reduce((total: any, item) => {
    if (item.id) {
      total[item.id] = item;
    }
    return total;
  }, {});
}

export function isJson(element: Json) {
  const value = element as any;

  if (value === null) {
    return false;
  }
  if (typeof value === 'string') {
    return false;
  }
  if (typeof value === 'number') {
    return false;
  }
  if (typeof value === 'boolean') {
    return false;
  }
  if (Array.isArray(value)) {
    return false;
  }

  return { ...value };
}
