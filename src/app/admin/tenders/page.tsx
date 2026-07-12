import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOrganization } from "@/lib/data/organizations";
import { openTenders } from "@/lib/data/tenders";
import { formatCompactCurrencyCents, formatDate } from "@/lib/format";
import { provinceName } from "@/lib/constants";

export default function AdminTendersPage() {
  const tenders = openTenders();
  return (
    <div className="mx-auto max-w-7xl">
      <Card>
        <CardHeader>
          <div className="flex items-end justify-between">
            <div>
              <CardTitle>Tender editor</CardTitle>
              <p className="text-sm text-muted-foreground">
                {tenders.length} open tenders. Every edit is logged to the audit trail.
              </p>
            </div>
            <Button>Add manual tender</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Tender</th>
                  <th className="px-4 py-2.5 font-semibold">Organisation</th>
                  <th className="px-4 py-2.5 font-semibold">Province</th>
                  <th className="px-4 py-2.5 font-semibold">Closes</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Value</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tenders.map((t) => {
                  const org = getOrganization(t.organizationId);
                  return (
                    <tr key={t.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div className="line-clamp-1 font-medium">{t.title}</div>
                        <div className="font-mono text-xs text-muted-foreground">
                          {t.tenderNumber}
                        </div>
                      </td>
                      <td className="px-4 py-3">{org?.name}</td>
                      <td className="px-4 py-3">{provinceName(t.province)}</td>
                      <td className="px-4 py-3">{formatDate(t.closesAt)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {formatCompactCurrencyCents(t.valueMaxCents)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant="ghost">Edit</Button>
                        <Button size="sm" variant="ghost">Hide</Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
