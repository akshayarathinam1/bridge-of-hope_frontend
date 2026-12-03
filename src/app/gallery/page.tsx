import PageHeader from '@/components/ui/PageHeader';
import CtaBanner from '@/components/sections/CtaBanner';
import { apiFetch } from '@/lib/api';
import type { Paginated, GalleryImage, GalleryCategory } from '@/types/api';
import GalleryClient from './_components/GalleryClient';
import InstagramSection from './_components/InstagramSection';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Photo Gallery',
  description: 'Photos and Instagram posts from Bridge of Hope Foundation, Chennai.',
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
      {/* ── PAGE HEADER ─────────────────────────────────────────────────── */}
      <PageHeader
        title="Our Gallery"
        subtitle={initialImages.length > 0 ? 'Photos from our work.' : 'Posts from our Instagram page.'}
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
      <CtaBanner />
    </main>
  );
}
