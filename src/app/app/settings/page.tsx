import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { demoUser } from "@/lib/data/user";
import { INDUSTRIES, PROVINCES, industryName, provinceName } from "@/lib/constants";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your company profile, notification preferences, plan, and privacy.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            Everything here powers your personal match scores.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field label="Full name" defaultValue={demoUser.fullName} />
          <Field label="Email" defaultValue={demoUser.email} type="email" />
          <Field label="Company" defaultValue={demoUser.profile.companyName} />
          <Field
            label="B-BBEE level"
            defaultValue={demoUser.profile.bbbeeLevel?.toString() ?? ""}
            type="number"
          />
          <Field label="CSD number" placeholder="MAAA0123456" />
          <Field
            label="Company size"
            defaultValue={demoUser.profile.sizeBucket}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preferred provinces</CardTitle>
          <CardDescription>
            Match scoring boosts opportunities in these provinces.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {PROVINCES.map((p) => (
            <Badge
              key={p.code}
              variant={
                demoUser.profile.provinces.includes(p.code) ? "brand" : "outline"
              }
              className="cursor-pointer"
            >
              {p.name}
            </Badge>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Industries & services</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
              Industries
            </div>
            <div className="flex flex-wrap gap-2">
              {INDUSTRIES.slice(0, 12).map((i) => (
                <Badge
                  key={i.code}
                  variant={
                    demoUser.profile.industries.includes(i.code)
                      ? "secondary"
                      : "outline"
                  }
                  className="cursor-pointer"
                >
                  {i.name}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
              Services (free text)
            </div>
            <div className="flex flex-wrap gap-2">
              {demoUser.profile.services.map((s) => (
                <Badge key={s} variant="outline">{s}</Badge>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
              Keywords (used for alerts)
            </div>
            <div className="flex flex-wrap gap-2">
              {demoUser.profile.keywords.map((k) => (
                <Badge key={k} variant="outline">{k}</Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>
            Quiet hours honoured: 20:00 – 07:00 Africa/Johannesburg.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <NotifRow label="New matching tenders" email in_app sms={false} />
          <NotifRow label="Briefing reminders (T-2 days)" email in_app sms />
          <NotifRow label="Closing reminders (T-7, T-3, T-1)" email in_app sms={false} />
          <NotifRow label="Weekly digest (Monday 07:00)" email in_app={false} sms={false} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Privacy & POPIA</CardTitle>
          <CardDescription>
            Your right to data portability and erasure — self-serve.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline">Download my data</Button>
          <Button variant="outline">Manage cookie consent</Button>
          <Button variant="destructive">Delete my account</Button>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({
  label,
  defaultValue,
  placeholder,
  type = "text",
}: {
  label: string;
  defaultValue?: string;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <div className="mb-1 text-xs font-medium text-muted-foreground">{label}</div>
      <Input defaultValue={defaultValue} placeholder={placeholder} type={type} />
    </label>
  );
}

function NotifRow({
  label,
  email,
  in_app,
  sms,
}: {
  label: string;
  email?: boolean;
  in_app?: boolean;
  sms?: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
      <span>{label}</span>
      <div className="flex gap-2 text-xs">
        <Badge variant={email ? "success" : "outline"}>Email</Badge>
        <Badge variant={in_app ? "success" : "outline"}>In-app</Badge>
        <Badge variant={sms ? "success" : "outline"}>SMS</Badge>
      </div>
    </div>
  );
}
