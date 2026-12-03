import type { MetadataRoute } from 'next';
import { apiFetch } from '@/lib/api';
import { BLIND_PAGE_HREF } from '@/lib/initiatives';
import { fetchProgramList, programHref } from '@/lib/programs';
import { SITE_URL } from '@/lib/seo';
import type { GalleryImage, Paginated } from '@/types/api';

/* Programs come from the dashboard, so new ones are listed without a deploy. */
export const revalidate = 3600;

const PAGES = ['/', '/about', '/programs', BLIND_PAGE_HREF, '/donate', '/get-involved', '/updates', '/contact'];

/** The gallery is listed only once it has photos. */
async function galleryHasPhotos(): Promise<boolean> {
  try {
    const data = await apiFetch<Paginated<GalleryImage>>('/content/gallery/', {}, 300);
    return data.results.length > 0;
  } catch {
    return false;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [programs, hasPhotos] = await Promise.all([fetchProgramList(), galleryHasPhotos()]);
  const paths = [...PAGES, ...programs.map((p) => programHref(p.slug)), ...(hasPhotos ? ['/gallery'] : [])];
  return [...new Set(paths)].map((path) => ({ url: `${SITE_URL}${path}` }));
}
