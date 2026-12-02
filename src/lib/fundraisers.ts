/** End dates for the blind campaign fundraisers, from the campaigns in the admin dashboard. */
import { apiFetch } from '@/lib/api';
import type { Deadline } from '@/components/CampaignDeadline';
import type { CampaignDetail } from '@/types/api';

export interface FundraiserStatus {
  /** e.g. "Ends 12 Jan 2027, 5 days left", or '' without an end date. */
  endsLabel: string;
  deadline: Deadline | null;
}

const NO_DATES: FundraiserStatus = { endsLabel: '', deadline: null };
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * null when donations can't be taken for it: the campaign doesn't exist, is paused or has ended.
 * If the API can't be reached, the fundraiser still shows, without a date.
 */
export async function fetchFundraiserStatus(slug: string): Promise<FundraiserStatus | null> {
  let campaign: CampaignDetail;
  try {
    campaign = await apiFetch<CampaignDetail>(`/campaigns/${slug}/`, {}, 60);
  } catch (err) {
    return err instanceof Error && err.message.startsWith('API error 404') ? null : NO_DATES;
  }

  let endsLabel = '';
  let deadline: Deadline | null = null;
  if (campaign.ends_at) {
    const msLeft = new Date(campaign.ends_at).getTime() - Date.now();
    if (msLeft <= 0) return null;
    const days = Math.ceil(msLeft / DAY_MS);
    const date = new Date(campaign.ends_at).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    });
    endsLabel = `Ends ${date}, ${days} ${days === 1 ? 'day' : 'days'} left`;
    deadline = { daysLeft: days, date };
  }

  return { endsLabel, deadline };
}
