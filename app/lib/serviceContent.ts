import data from '@/data/service-content.json';

/** Hand-written copy for /services/<slug>. Lives outside data/generated because that folder is rebuilt on every dev/build run. */
export interface ServiceContent {
  seoTitle: string;
  h1: string;
  lede: string;
  listHeading: string;
  method: string;
  types: { heading: string; items: { name: string; text: string }[] };
  cost: { heading: string; columns: string[]; rows: { option: string; prices: { price: string; unit?: string }[] }[]; note: string };
  steps: { heading: string; items: { name: string; text: string }[] };
  fit: { heading: string; goodHeading: string; good: string[]; altHeading: string; alt: string[] };
  faq: { heading: string; items: { q: string; a: string }[] };
  ask: { heading: string; items: string[] };
}

const content = data as Record<string, ServiceContent>;

export const getServiceContent = (slug: string): ServiceContent | null => content[slug] ?? null;
