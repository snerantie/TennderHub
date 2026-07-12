import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const jobs = [
  { id: "job-902341", source: "eTenders", startedAt: "09:02", status: "success", found: 12, new: 4 },
  { id: "job-902340", source: "City of Cape Town", startedAt: "09:00", status: "success", found: 3, new: 2 },
  { id: "job-902339", source: "Transnet", startedAt: "08:58", status: "failed", found: 0, new: 0 },
  { id: "job-902338", source: "Wits University", startedAt: "08:48", status: "success", found: 1, new: 0 },
  { id: "job-902337", source: "eThekwini", startedAt: "08:12", status: "partial", found: 2, new: 1 },
  { id: "job-902336", source: "SANRAL", startedAt: "07:55", status: "success", found: 5, new: 3 },
  { id: "job-902335", source: "SARS", startedAt: "07:40", status: "success", found: 0, new: 0 },
];

export default function AdminJobsPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <Card>
        <CardHeader>
          <CardTitle>Scrape jobs</CardTitle>
          <CardDescription>Latest 100 runs. Filter by status, source, or time window.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5">Run</th>
                  <th className="px-4 py-2.5">Source</th>
                  <th className="px-4 py-2.5">Started</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Found</th>
                  <th className="px-4 py-2.5 text-right">New</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {jobs.map((j) => (
                  <tr key={j.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-mono text-xs">{j.id}</td>
                    <td className="px-4 py-3 font-medium">{j.source}</td>
                    <td className="px-4 py-3">{j.startedAt}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          j.status === "success"
                            ? "success"
                            : j.status === "failed"
                            ? "destructive"
                            : "warning"
                        }
                      >
                        {j.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{j.found}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{j.new}</td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" variant="ghost">Retry</Button>
                      <Button size="sm" variant="ghost">Logs</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
