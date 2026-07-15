import { requireUserWithProfile } from "@/lib/current-user";
import { openTenders } from "@/lib/data/tenders";
import { scoreMatch } from "@/lib/matching";
import { DiscoverClient } from "./_components/discover-client";

export default async function DiscoverPage() {
  const user = await requireUserWithProfile();
  const tenders = openTenders();
  const withMatch = tenders.map((t) => ({
    tender: t,
    match: scoreMatch({ id: user.id, profile: user.profile! }, t),
  }));

  return (
    <DiscoverClient
      items={withMatch}
      companyName={user.profile!.companyName}
    />
  );
}
