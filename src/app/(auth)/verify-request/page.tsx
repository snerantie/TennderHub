import Link from "next/link";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/ui/logo";

export const metadata = {
  title: "Check your email",
};

export default function VerifyRequestPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-brand-radial p-6">
      <Card className="w-full max-w-md">
        <CardContent className="p-10 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary/10 text-primary">
            <Mail className="h-6 w-6" />
          </div>
          <h1 className="mt-6 font-display text-2xl font-semibold tracking-tight">
            Check your email
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We&apos;ve sent a sign-in link to your inbox. Click the link to
            continue — it&apos;s valid for 24 hours.
          </p>
          <div className="mt-6 rounded-md bg-muted/40 p-3 text-left text-xs text-muted-foreground">
            <strong>Not seeing it?</strong> Check your spam folder. If you
            configured Resend on their default sandbox domain, delivery may
            take up to 30 seconds.
          </div>
          <div className="mt-6 flex flex-col gap-2">
            <Button asChild variant="outline">
              <Link href="/login">Use a different email</Link>
            </Button>
            <Button asChild variant="link">
              <Link href="/">← Back to home</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
