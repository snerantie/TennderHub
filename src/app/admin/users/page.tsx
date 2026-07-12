import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const demoUsers = [
  { name: "Thabo Mokoena", email: "thabo@northstarcloud.co.za", company: "Northstar Cloud Consulting", plan: "PROFESSIONAL", province: "GT", status: "active", ltv: 4990 },
  { name: "Nomvula Khumalo", email: "nomvula@sundayconst.co.za", company: "Sunday Construction", plan: "BUSINESS", province: "KZN", status: "active", ltv: 44970 },
  { name: "Karabo Dlamini", email: "karabo@shieldpsi.com", company: "Shield PSI", plan: "BUSINESS", province: "FS", status: "active", ltv: 32977 },
  { name: "Sipho Nkabinde", email: "sipho@nkabinde.co.za", company: "Nkabinde Trading", plan: "FREE", province: "EC", status: "trial", ltv: 0 },
  { name: "Reena Naidoo", email: "reena.naidoo@up.ac.za", company: "University of Pretoria", plan: "ENTERPRISE", province: "GT", status: "active", ltv: 180000 },
  { name: "Willem Kruger", email: "willem@grondbou.co.za", company: "Grondbou Engineering", plan: "PROFESSIONAL", province: "WC", status: "past_due", ltv: 8983 },
  { name: "Ayesha Patel", email: "ayesha@codewave.co.za", company: "Codewave", plan: "PROFESSIONAL", province: "GT", status: "active", ltv: 5988 },
  { name: "Bongani Mahlangu", email: "bongani@bongonet.co.za", company: "Bongonet Fibre", plan: "BUSINESS", province: "MP", status: "active", ltv: 22485 },
];

export default function AdminUsersPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <Card>
        <CardHeader>
          <div className="flex items-end justify-between">
            <div>
              <CardTitle>Users</CardTitle>
              <CardDescription>1,847 active accounts · 682 paying · 3.2% monthly churn</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="h-9 w-64 pl-9" placeholder="Search by name, email, company" />
              </div>
              <Button variant="outline">Export CSV</Button>
              <Button>Invite user</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">User</th>
                  <th className="px-4 py-2.5 font-semibold">Company</th>
                  <th className="px-4 py-2.5 font-semibold">Plan</th>
                  <th className="px-4 py-2.5 font-semibold">Province</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 text-right font-semibold">LTV (R)</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {demoUsers.map((u) => (
                  <tr key={u.email} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="font-medium">{u.name}</div>
                      <div className="text-xs text-muted-foreground">{u.email}</div>
                    </td>
                    <td className="px-4 py-3">{u.company}</td>
                    <td className="px-4 py-3">
                      <Badge variant={u.plan === "ENTERPRISE" ? "brand" : "outline"}>
                        {u.plan}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">{u.province}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          u.status === "active"
                            ? "success"
                            : u.status === "past_due"
                            ? "destructive"
                            : "outline"
                        }
                      >
                        {u.status.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      R{u.ltv.toLocaleString("en-ZA")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" variant="ghost">
                        Impersonate
                      </Button>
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
