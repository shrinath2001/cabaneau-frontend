import type { Metadata } from 'next';
import CabinsPageContent from "@/app/components/CabinsPageContent";
import { getTranslations } from '@/app/lib/translations';
import { buildAlternates } from '@/app/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const translations = await getTranslations(locale);
  const title = translations['cabin.page.title'] || 'Our Cabins';

  return {
    title: `${title} - Cabaneau`,
    alternates: buildAlternates(locale, '/cabins'),
  };
}

interface AmenityInfo {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  category: string;
}

interface CabinFromAPI {
  id: number;
  slug: string;
  name: string;
  featuredImage: string;
  images: string[];
  squareMeters?: number;
  capacity: number;
  shortDescription?: string;
  basePrice?: string;
  nextAvailableDate?: string;
  nightlyRate?: number;
  currency?: string;
  featuredAmenities?: AmenityInfo[];
}

// Format date string (YYYY-MM-DD) to "Jan 15" format
const formatAvailabilityDate = (dateStr?: string): string => {
  if (!dateStr) return 'Available';

  const date = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (date <= today) {
    return 'Today';
  }

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// Format nightly rate as "€225/night"
const formatNightlyRate = (rate?: number, currency = 'EUR'): string => {
  if (!rate) return '';
  const symbol = currency === 'EUR' ? '€' : currency;
  return `${symbol}${Math.round(rate)}/night`;
};

// Transform relative upload paths to full URLs
const transformImageUrl = (url: string | null | undefined, mediaBaseUrl: string): string | null => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  if (url.startsWith('/uploads')) return `${mediaBaseUrl}${url}`;
  return url;
};

async function getCabins(language: string) {
  const apiKey = process.env.API_KEY;
  const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3000/api/v1';
  const mediaBaseUrl = apiBaseUrl.replace('/api/v1', '');

  try {
    const response = await fetch(`${apiBaseUrl}/cabins/homepage`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey || '',
        'Accept-Language': language,
      },
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!response.ok) {
      console.error('Failed to fetch cabins:', response.status);
      return [];
    }

    const result = await response.json();
    const cabins = result?.data ?? result ?? [];

    // Transform image URLs
    return cabins.map((cabin: CabinFromAPI) => ({
      ...cabin,
      featuredImage: transformImageUrl(cabin.featuredImage, mediaBaseUrl),
      images: cabin.images?.map((img: string | { url: string; thumbnailUrl?: string }) =>
        typeof img === 'string'
          ? transformImageUrl(img, mediaBaseUrl)
          : { ...img, url: transformImageUrl(img.url, mediaBaseUrl), thumbnailUrl: transformImageUrl(img.thumbnailUrl, mediaBaseUrl) }
      ),
    }));
  } catch (error) {
    console.error('Error fetching cabins:', error);
    return [];
  }
}

// The language comes from the URL (/fr/cabins), not the Accept-Language header: crawlers send
// no header, so header-based detection served English cabin data on every locale URL.
export default async function CabinsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const cabinsData = await getCabins(locale);

  const cabins = cabinsData.map((cabin: CabinFromAPI, index: number) => {
    // Build image array with featured image first
    const imageUrls: string[] = [];
    if (cabin.featuredImage) {
      imageUrls.push(cabin.featuredImage);
    }
    for (const img of (cabin.images || [])) {
      const url = typeof img === 'string' ? img : (img as { url: string })?.url;
      if (url && !imageUrls.includes(url)) {
        imageUrls.push(url);
      }
    }
    const displayImages = imageUrls;

    return {
    id: cabin.id || index + 1,
    slug: cabin.slug || `cabin-${index + 1}`,
    images: displayImages,
    title: cabin.name || '',
    rating: 5,
    area: cabin.squareMeters ? `${cabin.squareMeters}m²` : '',
    capacity: cabin.capacity ? `2-${cabin.capacity} Persons` : '2 Persons',
    shortDescription: cabin.shortDescription,
    availability: formatAvailabilityDate(cabin.nextAvailableDate),
    price: cabin.nightlyRate
           ? `${Math.round(cabin.nightlyRate)} €`
           : cabin.basePrice
             ? `${Math.round(Number(cabin.basePrice))} €`
             : '',
    featuredAmenities: cabin.featuredAmenities,
  };
  });

  return (
    <main>
      <CabinsPageContent cabins={cabins} />
    </main>
  );
}
