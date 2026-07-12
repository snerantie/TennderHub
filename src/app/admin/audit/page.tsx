import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const events = [
  { time: "09:04", who: "ayesha@tenderhub", action: "user.impersonate.end", target: "u-6273", ip: "10.0.4.12" },
  { time: "09:02", who: "ayesha@tenderhub", action: "tender.edit", target: "t-014", ip: "10.0.4.12" },
  { time: "08:41", who: "system", action: "source.retry", target: "org-transnet", ip: "-" },
  { time: "08:22", who: "system", action: "subscription.paid", target: "sub-1207 (R14,990)", ip: "stripe" },
  { time: "07:58", who: "andre@tenderhub", action: "feature_flag.enable", target: "matcher.v1_5.personalWeights", ip: "10.0.4.9" },
  { time: "07:12", who: "ayesha@tenderhub", action: "user.suspend", target: "u-6109", ip: "10.0.4.12" },
];

export default function AdminAuditPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <Card>
        <CardHeader>
          <CardTitle>Audit log</CardTitle>
          <CardDescription>Append-only. Every mutation and impersonation is retained for 7 years.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5">Time</th>
                  <th className="px-4 py-2.5">Actor</th>
                  <th className="px-4 py-2.5">Action</th>
                  <th className="px-4 py-2.5">Target</th>
                  <th className="px-4 py-2.5">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono text-xs">
                {events.map((e, i) => (
                  <tr key={i} className="hover:bg-muted/30">
                    <td className="px-4 py-3">{e.time}</td>
                    <td className="px-4 py-3">{e.who}</td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{e.action}</Badge>
                    </td>
                    <td className="px-4 py-3">{e.target}</td>
                    <td className="px-4 py-3 text-muted-foreground">{e.ip}</td>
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
