/* What the donor chose on /donate, carried to /donate/checkout and the result pages.
   Kept in this tab's sessionStorage only (never in the URL), so personal details are not
   shared in links or browser history, and are gone when the tab closes. */

export interface CheckoutDraft {
  /** The ?cause= key of the donate page, used to send "Edit" back to the same gift. */
  causeKey: string;
  campaignSlug: string;
  programName: string;
  amount: number;
  /** What the preset amount buys, e.g. "One Braille kit"; empty for a custom amount. */
  giftLabel: string;
  name: string;
  email: string;
  phone: string;
  wantsUpdates: boolean;
  /** Only asked for once 80G receipts are offered. */
  panNumber?: string;
  /** Where "Edit" goes when the gift was chosen somewhere other than /donate (the home page card). */
  editHref?: string;
  /** One key per set of details: a retry after a failed payment reuses the same order. */
  idempotencyKey: string;
  savedAt: number;
}

const DRAFT_KEY = 'boh:checkout-draft';
const FAILURE_KEY = 'boh:checkout-failure';
const DRAFT_TTL_MS = 2 * 60 * 60 * 1000;

export function saveCheckoutDraft(draft: Omit<CheckoutDraft, 'idempotencyKey' | 'savedAt'>): void {
  const previous = readCheckoutDraft();
  const sameDetails =
    previous &&
    previous.campaignSlug === draft.campaignSlug &&
    previous.amount === draft.amount &&
    previous.name === draft.name &&
    previous.email === draft.email &&
    previous.phone === draft.phone &&
    previous.wantsUpdates === draft.wantsUpdates &&
    (previous.panNumber ?? '') === (draft.panNumber ?? '');
  const full: CheckoutDraft = {
    ...draft,
    idempotencyKey: sameDetails ? previous.idempotencyKey : crypto.randomUUID(),
    savedAt: Date.now(),
  };
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(full));
    sessionStorage.removeItem(FAILURE_KEY);
  } catch {
    /* storage unavailable (private mode): the checkout page explains and links back */
  }
}

/** Raw stored value: a stable snapshot for useSyncExternalStore. Parse it with parseCheckoutDraft. */
export function readCheckoutDraftRaw(): string | null {
  try {
    return sessionStorage.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

export function parseCheckoutDraft(raw: string | null): CheckoutDraft | null {
  if (!raw) return null;
  try {
    const draft = JSON.parse(raw) as CheckoutDraft;
    if (!draft.amount || !draft.email || !draft.campaignSlug) return null;
    if (Date.now() - draft.savedAt > DRAFT_TTL_MS) return null;
    return draft;
  } catch {
    return null;
  }
}

export function readCheckoutDraft(): CheckoutDraft | null {
  return parseCheckoutDraft(readCheckoutDraftRaw());
}

export function clearCheckoutDraft(): void {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
    sessionStorage.removeItem(FAILURE_KEY);
  } catch {
    /* nothing to clear */
  }
}

/** The donor-friendly reason shown on /donate/payment-failed. */
export function rememberPaymentFailure(message: string): void {
  try {
    sessionStorage.setItem(FAILURE_KEY, message);
  } catch {
    /* the failed page falls back to a general message */
  }
}

export function readPaymentFailure(): string | null {
  try {
    return sessionStorage.getItem(FAILURE_KEY);
  } catch {
    return null;
  }
}

/** sessionStorage doesn't change under an open page, so there is nothing to subscribe to. */
export const subscribeNoop = () => () => {};

/** Link back to the form for the same gift. */
export function donateHrefFor(draft: Pick<CheckoutDraft, 'causeKey' | 'editHref'> | null): string {
  if (draft?.editHref) return draft.editHref;
  return draft?.causeKey && draft.causeKey !== 'blind-children'
    ? `/donate?cause=${encodeURIComponent(draft.causeKey)}`
    : '/donate';
}
