import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { organizations } from "@/lib/data/organizations";
import { provinceName } from "@/lib/constants";

/**
 * Data source management. In production this drives the scraper cadence + configuration.
 */

const cadenceByKind: Record<string, number> = {
  government: 30,
  municipality: 60,
  soe: 30,
  university: 120,
  private: 240,
};

const kindStatus: Record<string, "green" | "amber" | "red"> = {
  "org-transnet": "red",
  "org-city-durban": "amber",
  "org-prasa": "amber",
};

export default function AdminSourcesPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <Card>
        <CardHeader>
          <div className="flex items-end justify-between">
            <div>
              <CardTitle>Data sources</CardTitle>
              <CardDescription>
                Every publisher we ingest. Cadence, health, and last-success timestamps.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline">Bulk retry</Button>
              <Button>Add source</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Source</th>
                  <th className="px-4 py-2.5 font-semibold">Kind</th>
                  <th className="px-4 py-2.5 font-semibold">Province</th>
                  <th className="px-4 py-2.5 font-semibold">Cadence</th>
                  <th className="px-4 py-2.5 font-semibold">Health</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {organizations.map((o) => {
                  const status = kindStatus[o.id] ?? "green";
                  return (
                    <tr key={o.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium">{o.name}</td>
                      <td className="px-4 py-3 capitalize">{o.kind}</td>
                      <td className="px-4 py-3">{provinceName(o.province)}</td>
                      <td className="px-4 py-3">
                        Every {cadenceByKind[o.kind] ?? 60} min
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            status === "green"
                              ? "success"
                              : status === "amber"
                              ? "warning"
                              : "destructive"
                          }
                        >
                          {status === "green"
                            ? "Healthy"
                            : status === "amber"
                            ? "Drifting"
                            : "Down"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant="ghost">
                          Retry
                        </Button>
                        <Button size="sm" variant="ghost">
                          Config
                        </Button>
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
