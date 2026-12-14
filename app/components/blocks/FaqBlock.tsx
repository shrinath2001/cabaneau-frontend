import type { PageBlock } from './types';

export interface FaqItem {
  question: string;
  answer: string;
}

export function getFaqItems(block: PageBlock): FaqItem[] {
  const items: FaqItem[] = Array.isArray(block.config.items) ? block.config.items : [];
  return items.filter((i) => i.question && i.answer);
}

/** Native <details> accordion: works without client JS and stays crawlable. */
export default function FaqBlock({ block }: { block: PageBlock }) {
  const items = getFaqItems(block);
  if (!items.length) return null;

  return (
    <section className="bg-tint px-4 py-8 md:px-20 md:py-[55px]">
      <div className="container mx-auto">
        {block.config.title && (
          <h2 className="mb-8 text-center font-logga text-[28px] font-semibold md:mb-[55px] md:text-[42px] md:font-normal">
            {block.config.title}
          </h2>
        )}
        <div className="mx-auto max-w-[900px] divide-y divide-gray-300 border-y border-gray-300">
          {items.map((item, i) => (
            <details key={i} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-jost text-base font-medium md:text-lg [&::-webkit-details-marker]:hidden">
                {item.question}
                <span aria-hidden="true" className="text-2xl leading-none transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 whitespace-pre-line font-jost text-[15px] font-light leading-relaxed text-gray-600 md:text-base">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
