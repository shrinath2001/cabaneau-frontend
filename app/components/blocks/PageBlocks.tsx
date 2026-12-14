import JsonLd from '../JsonLd';
import HeroBlock from './HeroBlock';
import CabinGridBlock from './CabinGridBlock';
import ImageTextBlock from './ImageTextBlock';
import FaqBlock, { getFaqItems } from './FaqBlock';
import LocationBlock from './LocationBlock';
import type { PageBlock } from './types';

/** type -> renderer. A new block type needs an entry here, an API type and a CMS schema. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const RENDERERS: Record<string, (props: { block: PageBlock; locale: string }) => any> = {
  HERO: HeroBlock,
  CABIN_GRID: CabinGridBlock,
  IMAGE_TEXT: ImageTextBlock,
  FAQ: FaqBlock,
  LOCATION: LocationBlock,
};

export default function PageBlocks({ blocks, locale }: { blocks: PageBlock[]; locale: string }) {
  const faqItems = blocks.filter((b) => b.type === 'FAQ').flatMap(getFaqItems);

  return (
    <>
      {blocks.map((block) => {
        const Renderer = RENDERERS[block.type];
        return Renderer ? <Renderer key={block.id} block={block} locale={locale} /> : null;
      })}
      {faqItems.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqItems.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: { '@type': 'Answer', text: item.answer },
            })),
          }}
        />
      )}
    </>
  );
}
