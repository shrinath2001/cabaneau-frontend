import CabinsSection from '../CabinsSection';
import { getHomepageCabins } from '../../lib/homepageCabins';
import type { PageBlock } from './types';

/**
 * Renders the homepage cabin cards (same component, same live price/availability
 * data) for the cabins picked in the CMS, in the picked order. A picked cabin that
 * is inactive or not synced from Lodgify is simply skipped.
 */
export default async function CabinGridBlock({ block, locale }: { block: PageBlock; locale: string }) {
  const picks: Array<{ slug: string }> = Array.isArray(block.config.cabins) ? block.config.cabins : [];
  if (!picks.length) return null;

  const all = await getHomepageCabins(locale);
  const bySlug = new Map(all.map((c) => [c.slug as string, c]));
  const cabins = picks.flatMap((p) => bySlug.get(p.slug) ?? []);
  if (!cabins.length) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <CabinsSection cabins={cabins as any} title={block.config.title || undefined} />;
}
