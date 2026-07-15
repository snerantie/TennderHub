import { requireUserWithProfile } from "@/lib/current-user";
import { getWatchlistWithTenders } from "@/lib/actions/watchlist";
import { scoreMatch } from "@/lib/matching";
import { WatchlistClient } from "./_components/watchlist-client";

export default async function WatchlistPage() {
  const user = await requireUserWithProfile();
  const raw = await getWatchlistWithTenders();

  const items = raw.map((i) => ({
    ...i,
    match: scoreMatch({ id: user.id, profile: user.profile! }, i.tender),
  }));

  return <WatchlistClient items={items} />;
}
