import Link from "next/link";
import Image from "next/image";
import { SITE_IMAGES } from '@/lib/images';

interface PageHeaderProps {
  title: string;
  titleHighlight?: string;
  subtitle?: string;
  breadcrumb: string;
}

/** Inner-page banner: a small breadcrumb, the page title and one line, over a photo with the same navy overlay as the home banner. */
export default function PageHeader({ title, titleHighlight, subtitle, breadcrumb }: PageHeaderProps) {
  return (
    <section className="relative pt-28 pb-12 sm:pt-36 sm:pb-16 lg:pt-40 lg:pb-20 bg-[#222A59] text-white overflow-hidden">
      <Image
        src={SITE_IMAGES.childrenSmiling}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div
        className="absolute inset-0"
        style={{ backgroundImage: "linear-gradient(to right, rgba(34,42,89,0.92), rgba(34,42,89,0.75) 55%, rgba(34,42,89,0.55))" }}
        aria-hidden="true"
      />

      <div className="container-site relative z-10">
        <nav aria-label="Breadcrumb" className="mb-3 text-sm text-white/70">
          <Link href="/" className="hover:text-white hover:underline underline-offset-4">Home</Link>
          <span className="mx-2" aria-hidden="true">/</span>
          <span aria-current="page" className="text-white">{breadcrumb}</span>
        </nav>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight max-w-3xl break-words">
          {titleHighlight
            ? <>{title.replace(titleHighlight, "").trim()}{" "}<span className="text-brand-orange">{titleHighlight}</span></>
            : title
          }
        </h1>
        {subtitle && (
          <p className="mt-4 text-base sm:text-lg text-gray-200 leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
