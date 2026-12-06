import { FiCheck } from 'react-icons/fi';

const STEPS = ['Your details', 'Review & pay', 'Receipt'];

/** Where the donor is in the donation: details (/donate) → review & pay (/donate/checkout) → receipt. */
export default function CheckoutSteps({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-2 text-xs sm:gap-3 sm:text-sm" aria-label="Donation steps">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex items-center gap-2 sm:gap-3" aria-current={active ? 'step' : undefined}>
            <span
              className={
                'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ' +
                (done
                  ? 'border-brand-navy bg-brand-navy text-white'
                  : active
                    ? 'border-brand-navy text-brand-navy'
                    : 'border-gray-300 text-gray-400')
              }
            >
              {done ? <FiCheck className="h-3.5 w-3.5" aria-hidden="true" /> : i + 1}
            </span>
            <span className={active ? 'font-semibold text-brand-black' : done ? 'text-gray-600' : 'text-gray-400'}>
              {label}
            </span>
            {i < STEPS.length - 1 && <span className="h-px w-4 bg-gray-300 sm:w-10" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
