/**
 * How donations are paid.
 *
 * NEXT_PUBLIC_PAYMENT_MODE:
 *   - "bank"     → temporary launch flow: the donor sees our UPI QR / payment apps
 *                  and bank details; an admin confirms it and the 80G receipt is emailed.
 *   - "razorpay" → Razorpay Checkout (switch back once the account is live).
 *
 * The backend needs BANK_TRANSFER_ENABLED=True for the "bank" mode.
 */

export type PaymentMode = 'bank' | 'razorpay';

export const PAYMENT_MODE: PaymentMode =
  process.env.NEXT_PUBLIC_PAYMENT_MODE === 'razorpay' ? 'razorpay' : 'bank';

export const isBankTransferMode = PAYMENT_MODE === 'bank';

export interface BankDetails {
  accountName: string;
  accountNumber: string;
  ifsc: string;
  bankName: string;
  branch: string;
  accountType: string;
  upiId: string;
}

/* Inlined at build time: NEXT_PUBLIC_* must be referenced literally. */
export const BANK_DETAILS: BankDetails = {
  accountName: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME ?? '',
  accountNumber: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NUMBER ?? '',
  ifsc: process.env.NEXT_PUBLIC_BANK_IFSC ?? '',
  bankName: process.env.NEXT_PUBLIC_BANK_NAME ?? '',
  branch: process.env.NEXT_PUBLIC_BANK_BRANCH ?? '',
  accountType: process.env.NEXT_PUBLIC_BANK_ACCOUNT_TYPE ?? '',
  upiId: process.env.NEXT_PUBLIC_UPI_ID || '9884935959@kotak',
};

export const PAYMENT_QR_IMAGE =
  process.env.NEXT_PUBLIC_PAYMENT_QR_IMAGE || '/assets/kotak-upi-qr.png';

export const PAYMENT_LINK = (process.env.NEXT_PUBLIC_PAYMENT_LINK ?? '').trim();

function buildUpiQuery(amountInr?: number, referenceCode?: string): string | null {
  if (!BANK_DETAILS.upiId) return null;
  const params = new URLSearchParams({
    pa: BANK_DETAILS.upiId,
    pn: BANK_DETAILS.accountName || 'BRIDGE OF HOPE FOUNDATION',
    cu: 'INR',
  });
  if (amountInr && amountInr > 0) {
    params.set('am', amountInr.toFixed(2));
  }
  if (referenceCode) {
    params.set('tn', `Donation ${referenceCode}`);
  } else {
    params.set('tn', 'Donation to Bridge of Hope Foundation');
  }
  return params.toString();
}

/** UPI deep link that opens the donor's UPI app with our ID, optional amount and reference prefilled. */
export function upiPayLink(amountInr?: number, referenceCode?: string): string | null {
  const qs = buildUpiQuery(amountInr, referenceCode);
  return qs ? `upi://pay?${qs}` : null;
}

export interface UpiAppOption {
  id: 'gpay' | 'phonepe' | 'paytm' | 'upi';
  label: string;
  href: string;
}

/** Direct app deep links so tapping GPay / PhonePe / Paytm / Any UPI works cleanly across Android & iOS. */
export function upiAppLinks(amountInr?: number, referenceCode?: string): UpiAppOption[] {
  const qs = buildUpiQuery(amountInr, referenceCode);
  if (!qs) return [];
  return [
    { id: 'gpay', label: 'Google Pay', href: `tez://upi/pay?${qs}` },
    { id: 'phonepe', label: 'PhonePe', href: `phonepe://pay?${qs}` },
    { id: 'paytm', label: 'Paytm', href: `paytmmp://pay?${qs}` },
    { id: 'upi', label: 'Any UPI App', href: `upi://pay?${qs}` },
  ];
}

/** Where clicking the QR code redirects: explicit https:// payment link if configured, else UPI deep link. */
export function getQrRedirectTarget(amountInr?: number, referenceCode?: string): {
  href: string;
  isExternalWeb: boolean;
} | null {
  if (PAYMENT_LINK) {
    return { href: PAYMENT_LINK, isExternalWeb: /^https?:\/\//i.test(PAYMENT_LINK) };
  }
  const upi = upiPayLink(amountInr, referenceCode);
  return upi ? { href: upi, isExternalWeb: false } : null;
}
