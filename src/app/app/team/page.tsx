import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const team = [
  { name: "Thabo Mokoena", email: "thabo@northstarcloud.co.za", role: "OWNER" },
  { name: "Lerato Mnisi", email: "lerato@northstarcloud.co.za", role: "ADMIN" },
  { name: "Sipho Nkosi", email: "sipho@northstarcloud.co.za", role: "MEMBER" },
];

export default function TeamPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
            Team
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            3 of 5 seats used on your Professional plan.{" "}
            <a className="text-primary hover:underline" href="/app/settings">
              Upgrade to Business
            </a>{" "}
            for team kanban and shared notes.
          </p>
        </div>
        <Button>Invite teammate</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <CardDescription>Role-based access control across every workspace surface.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border">
          {team.map((m) => (
            <div
              key={m.email}
              className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {m.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div>
                  <div className="text-sm font-medium">{m.name}</div>
                  <div className="text-xs text-muted-foreground">{m.email}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={m.role === "OWNER" ? "brand" : "outline"}>
                  {m.role}
                </Badge>
                <Button variant="ghost" size="sm">Manage</Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
