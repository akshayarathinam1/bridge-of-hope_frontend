/* Loads Razorpay Checkout on demand. The root layout already loads it lazily, but a donor
   who lands straight on /donate/checkout may reach the Pay button before that finishes. */

const SCRIPT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';

let loading: Promise<boolean> | null = null;

export function loadRazorpay(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (loading) return loading;

  loading = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    const script = existing ?? document.createElement('script');
    let settled = false;
    const done = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (!ok || !window.Razorpay) loading = null; // allow another try
      resolve(ok && Boolean(window.Razorpay));
    };
    /* An old tag that already failed never fires again; don't leave the donor waiting. */
    const timer = setTimeout(() => done(Boolean(window.Razorpay)), 15000);
    script.addEventListener('load', () => done(true), { once: true });
    script.addEventListener('error', () => done(false), { once: true });
    if (!existing) {
      script.src = SCRIPT_SRC;
      script.async = true;
      document.body.appendChild(script);
    } else if (window.Razorpay) {
      done(true);
    }
  });
  return loading;
}
