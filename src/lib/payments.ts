/**
 * How donations are paid.
 *
 * NEXT_PUBLIC_PAYMENT_MODE:
 *   - "bank"     → temporary launch flow: the donor sees our bank / UPI details and
 *                  transfers manually; an admin confirms it and the 80G receipt is emailed.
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
  upiId: process.env.NEXT_PUBLIC_UPI_ID ?? '',
};

/** UPI deep link that opens the donor's UPI app with our ID, amount and reference prefilled. */
export function upiPayLink(amountInr: number, referenceCode: string): string | null {
  if (!BANK_DETAILS.upiId) return null;
  const params = new URLSearchParams({
    pa: BANK_DETAILS.upiId,
    pn: BANK_DETAILS.accountName || 'Bridge of Hope Foundation',
    am: amountInr.toFixed(2),
    cu: 'INR',
    tn: referenceCode,
  });
  return `upi://pay?${params.toString()}`;
}
