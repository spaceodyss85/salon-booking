import { BookingFlow } from "./BookingFlow";
import { SALON } from "@/lib/config";
import { getService } from "@/lib/data";
import { nowIn } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ services?: string }>;
}) {
  const { services } = await searchParams;
  const initialServiceIds = (services ?? "")
    .split(",")
    .filter((id) => getService(id) !== undefined);

  // "Now" comes from the server in the salon's time zone, so the client and
  // server agree on which slots are already in the past.
  const now = nowIn(SALON.timeZone);

  return <BookingFlow initialServiceIds={initialServiceIds} today={now.date} nowMinutes={now.minutes} />;
}
