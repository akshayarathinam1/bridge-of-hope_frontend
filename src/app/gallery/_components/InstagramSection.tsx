import Image from 'next/image';
import { FiInstagram, FiPlay } from 'react-icons/fi';
import SectionLabel from '@/components/ui/SectionLabel';
import { INSTAGRAM_HANDLE, INSTAGRAM_POSTS, INSTAGRAM_URL } from '@/lib/instagram';

export default function InstagramSection() {
  return (
    <section className="py-14 sm:py-20 bg-gray-50">
      <div className="container-site">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <SectionLabel className="justify-center">Instagram</SectionLabel>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-brand-black tracking-tight mt-2 mb-4">
            From Our <span className="text-brand-orange">Instagram</span>
          </h2>
          <p className="text-gray-600 text-sm sm:text-base leading-relaxed mb-6">
            Posts we have shared. Pictures in these posts are for illustration. Tap one to open it on Instagram.
          </p>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex max-w-full items-center gap-2.5 min-h-11 px-5 py-2.5 rounded-full bg-[#222A59] hover:bg-[#2e3870] text-white text-sm font-bold transition-colors"
          >
            <FiInstagram className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="break-all">Follow {INSTAGRAM_HANDLE}</span>
          </a>
        </div>

        <ul className="columns-2 md:columns-3 gap-3 sm:gap-5 max-w-5xl mx-auto">
          {INSTAGRAM_POSTS.map((post) => (
            <li key={post.code} className="break-inside-avoid pb-3 sm:pb-5">
              <a
                href={`https://www.instagram.com/${post.type}/${post.code}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="relative block overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-lg transition-shadow"
              >
                <Image
                  src={`/assets/instagram/${post.code}.jpg`}
                  alt={post.alt}
                  width={post.width}
                  height={post.height}
                  sizes="(max-width: 768px) 50vw, 330px"
                  className="w-full h-auto"
                />
                {post.type === 'reel' && (
                  <span className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center">
                    <FiPlay className="w-4 h-4" aria-hidden="true" />
                  </span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
