'use client';

import Image from 'next/image';
import { useMediaAlt } from '@/app/providers/MediaAltProvider';
import type { PageBlock } from './types';

export default function HeroBlock({ block }: { block: PageBlock }) {
  const altOf = useMediaAlt();
  const { image, title, text, align } = block.config;
  const alignment = align === 'left' ? 'text-left items-start' : 'text-center items-center';

  return (
    <section className="relative flex min-h-[420px] md:min-h-[520px] items-center bg-[#495D4D]">
      {image && (
        <Image src={image} alt={altOf(image, title || '')} fill priority sizes="100vw" className="object-cover" />
      )}
      <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }} />
      <div className={`relative z-10 mx-auto flex w-full max-w-[1100px] flex-col px-4 py-16 md:px-20 ${alignment}`}>
        {title && <h1 className="font-logga text-[32px] leading-tight text-white md:text-[56px]">{title}</h1>}
        {text && (
          <p className="mt-6 max-w-[900px] font-jost text-base font-light leading-relaxed text-white md:text-lg">{text}</p>
        )}
      </div>
    </section>
  );
}
