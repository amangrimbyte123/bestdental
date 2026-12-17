import type { Listing } from './database';
import { adj } from './directory';

/** Rank any list the way the city pages do (rating pulled toward 4.3 by a prior worth 25 reviews). */
export const ranked = (list: Listing[]) =>
  list.slice().sort((a, b) => adj(b) - adj(a) || (b.ratingCount || 0) - (a.ratingCount || 0) || a.title.localeCompare(b.title));
