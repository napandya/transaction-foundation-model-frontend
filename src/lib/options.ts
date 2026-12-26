export const keysAsOptions = (o: object): Record<string, string> =>
  Object.fromEntries(Object.keys(o).map((k) => [k, k]));
