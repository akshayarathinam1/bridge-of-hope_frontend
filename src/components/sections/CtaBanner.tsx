import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import Button from "@/components/ui/Button";

interface CtaBannerProps {
  title?: string;
  text?: string;
  label?: string;
  href?: string;
}

/**
 * Closing band at the end of a page: one line, one orange button, and a text link to volunteer.
 * The campaign deadline is not repeated here; the sticky bar shows it.
 */
export default function CtaBanner({
  title = 'Help a blind child learn by touch.',
  text,
  label = 'Donate Now',
  href = '/donate',
}: CtaBannerProps) {
  return (
    <section className="bg-[#222A59] text-white">
      <div className="container-site py-14 sm:py-20 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight leading-tight">{title}</h2>
          {text && <p className="mt-3 text-base sm:text-lg text-gray-300 leading-relaxed">{text}</p>}
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-8 flex-shrink-0">
          <Button href={href} size="lg" className="w-full sm:w-auto">
            {label}
          </Button>
          <Link
            href="/get-involved"
            className="inline-flex items-center gap-2 text-base font-semibold text-white underline-offset-4 hover:underline"
          >
            Volunteer with us
            <FiArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
