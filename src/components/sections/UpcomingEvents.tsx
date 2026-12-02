import { apiFetch } from "@/lib/api";
import type { Paginated, Event } from "@/types/api";
import SectionLabel from "@/components/ui/SectionLabel";
import SectionHeading from "@/components/ui/SectionHeading";
import UpcomingEventsCards from "./UpcomingEventsCards";

/** Shows real upcoming events from the dashboard; the whole section is hidden when there are none. */
export default async function UpcomingEvents() {
  let events: Event[] = [];
  try {
    const data = await apiFetch<Paginated<Event>>(
      "/content/events/?status=upcoming",
      {},
      60,
    );
    events = data?.results?.slice(0, 3) ?? [];
  } catch {
    /* API unreachable: hide the section */
  }

  if (events.length === 0) return null;

  return (
    <section className="py-14 sm:py-20 md:py-24 bg-white">
      <div className="container-site">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16">
          <SectionLabel className="justify-center">Join Hands Together</SectionLabel>
          <SectionHeading
            title="Join Our Upcoming Events"
            subtitle="Volunteers are welcome."
            align="center"
          />
        </div>

        {/* Client component handles framer-motion animations */}
        <UpcomingEventsCards events={events} />
      </div>
    </section>
  );
}
