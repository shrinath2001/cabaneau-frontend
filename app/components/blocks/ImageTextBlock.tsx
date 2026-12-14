'use client';

import Image from 'next/image';
import { stripPastedFormatting } from '@/app/lib/richText';
import { useMediaAlt } from '@/app/providers/MediaAltProvider';
import type { PageBlock } from './types';

export default function ImageTextBlock({ block }: { block: PageBlock }) {
  const altOf = useMediaAlt();
  const { image, imageSide, background, title, content } = block.config;

  if (!image && !title && !content) return null;

  const imageRight = imageSide === 'right';
  const bg = background === 'tint' ? 'bg-tint' : 'bg-white';

  return (
    <section className={`${bg} px-4 py-8 md:px-20 md:py-[55px]`}>
      <div className="container mx-auto">
        <div className={`mx-auto flex max-w-[1390px] flex-col items-center gap-8 md:gap-12 ${imageRight ? 'md:flex-row-reverse' : 'md:flex-row'}`}>
          {image && (
            <div className="relative h-[320px] w-full flex-shrink-0 md:h-[420px] md:w-[501px]">
              <Image
                src={image}
                alt={altOf(image, title || '')}
                fill
                sizes="(min-width: 768px) 501px, 100vw"
                className="object-cover"
              />
            </div>
          )}
          <div className="flex-1">
            {title && <h2 className="mb-5 font-logga text-[28px] font-semibold md:text-[42px] md:font-normal">{title}</h2>}
            {content && (
              <div
                className="font-jost text-[16px] font-light leading-relaxed md:text-[18px] [&_*]:font-jost! [&_*]:text-inherit! [&_p]:mb-4"
                style={{ color: '#706C6C' }}
                dangerouslySetInnerHTML={{ __html: stripPastedFormatting(content) }}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
