import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const subs = [
  { id: "sub-1207", company: "Nkosi Engineering", plan: "BUSINESS", seats: 5, mrr: 1499, status: "active" },
  { id: "sub-1206", company: "Northstar Cloud", plan: "PROFESSIONAL", seats: 1, mrr: 499, status: "active" },
  { id: "sub-1205", company: "University of Pretoria", plan: "ENTERPRISE", seats: 15, mrr: 15000, status: "active" },
  { id: "sub-1204", company: "Shield PSI", plan: "BUSINESS", seats: 5, mrr: 1499, status: "past_due" },
  { id: "sub-1203", company: "Codewave", plan: "PROFESSIONAL", seats: 1, mrr: 499, status: "active" },
];

export default function AdminSubscriptionsPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <Card>
        <CardHeader>
          <CardTitle>Subscriptions</CardTitle>
          <CardDescription>682 paying · R412,300 MRR · 3.2% churn</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5">Subscription</th>
                  <th className="px-4 py-2.5">Company</th>
                  <th className="px-4 py-2.5">Plan</th>
                  <th className="px-4 py-2.5">Seats</th>
                  <th className="px-4 py-2.5 text-right">MRR (R)</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {subs.map((s) => (
                  <tr key={s.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-mono text-xs">{s.id}</td>
                    <td className="px-4 py-3 font-medium">{s.company}</td>
                    <td className="px-4 py-3"><Badge variant="brand">{s.plan}</Badge></td>
                    <td className="px-4 py-3 tabular-nums">{s.seats}</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      R{s.mrr.toLocaleString("en-ZA")}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={s.status === "active" ? "success" : "destructive"}>
                        {s.status.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" variant="ghost">Refund</Button>
                      <Button size="sm" variant="ghost">Comp</Button>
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
