/**
 * Page-builder blocks as returned by GET /pages/slug/:slug (already localized:
 * every translated field is a plain string). Mirrors the API's page-blocks.ts.
 */
export interface PageBlock {
  id: string;
  type: 'HERO' | 'CABIN_GRID' | 'IMAGE_TEXT' | 'FAQ' | 'LOCATION' | string;
  isActive: boolean;
  // Shape depends on `type`; each renderer reads only the fields it knows.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  config: Record<string, any>;
  /** Server-resolved data: the fallback map for LOCATION. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data?: Record<string, any>;
}
