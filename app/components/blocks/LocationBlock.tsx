import type { PageBlock } from './types';

const ALLOWED_MAP_PREFIX = 'https://www.google.com/maps/';

export default function LocationBlock({ block }: { block: PageBlock }) {
  const { title, text, mapEmbedUrl } = block.config;
  // Falls back to the homepage "Our location" map, resolved by the API.
  const src: string | undefined = mapEmbedUrl || block.data?.mapEmbedUrl;

  return (
    <section className="bg-white px-4 py-8 md:px-20 md:py-[55px]">
      <div className="container mx-auto">
        <div className="mx-auto max-w-[1390px]">
          {title && (
            <h2 className={`text-center font-logga text-[28px] font-semibold md:text-[42px] md:font-normal ${text ? 'mb-4' : 'mb-8 md:mb-[55px]'}`}>
              {title}
            </h2>
          )}
          {text && (
            <p className="mb-8 text-center font-jost text-base font-light text-gray-600 md:mb-[55px] md:text-lg">{text}</p>
          )}
          {/* Only Google Maps embeds: this URL is typed into the CMS and ends up in an iframe src. */}
          {src && src.startsWith(ALLOWED_MAP_PREFIX) && (
            <div className="relative h-[240px] w-full md:h-[360px]">
              <iframe
                src={src}
                title={title || 'Map'}
                className="h-full w-full"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
