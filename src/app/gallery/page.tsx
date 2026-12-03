import PageHeader from '@/components/ui/PageHeader';
import PageInfo from '@/components/sections/PageInfo';
import CtaBanner from '@/components/sections/CtaBanner';
import { apiFetch } from '@/lib/api';
import type { Paginated, GalleryImage, GalleryCategory } from '@/types/api';
import GalleryClient from './_components/GalleryClient';
import InstagramSection from './_components/InstagramSection';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Photos and Instagram Posts',
  description:
    'See Instagram posts from Bridge of Hope Foundation in Royapuram, Chennai. Follow our campaign for blind children and share it with a friend.',
  path: '/gallery',
});

export default async function GalleryPage() {
  /* Fetch categories and initial image batch in parallel */
  let categories: GalleryCategory[] = [];
  let initialImages: GalleryImage[] = [];

  try {
    const [catData, imgData] = await Promise.all([
      apiFetch<GalleryCategory[]>('/content/gallery/categories/', {}, 300),
      apiFetch<Paginated<GalleryImage>>('/content/gallery/', {}, 300),
    ]);
    if (Array.isArray(catData)) categories = catData;
    if (imgData?.results) initialImages = imgData.results;
  } catch { /* use empty arrays — only the Instagram posts are shown */ }

  return (
    <main className="min-h-screen bg-white text-brand-black">
      <JsonLd data={breadcrumbJsonLd([{ name: 'Gallery', path: '/gallery' }])} />
      {/* ── PAGE HEADER ─────────────────────────────────────────────────── */}
      <PageHeader
        title="Photos and Instagram posts"
        subtitle={
          initialImages.length > 0
            ? 'Photos, and posts from our Instagram page.'
            : 'These are posts from our Instagram page. Pictures in these posts are for illustration. We will add real handover photos when we have them and have consent.'
        }
        breadcrumb="Gallery"
      />

      {/* ── GALLERY (client for filter + lightbox interactivity) ─────── */}
      {initialImages.length > 0 && (
        <GalleryClient
          initialImages={initialImages}
          categories={categories}
        />
      )}

      {/* ── INSTAGRAM POSTS ─────────────────────────────────────────────── */}
      <InstagramSection />

      {/* ── CTA BANNER ──────────────────────────────────────────────────── */}
      <PageInfo page="gallery" className="bg-gray-50" />
      <CtaBanner title="Share one post with someone who would care." label="Help a blind child" />
    </main>
  );
}
