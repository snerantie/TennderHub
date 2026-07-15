import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { features } from "@/env";
import { Logo } from "@/components/ui/logo";
import { LoginForm } from "./_components/login-form";

export const metadata = {
  title: "Sign in",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { callbackUrl?: string; error?: string };
}) {
  const session = await auth();
  if (session?.user) {
    redirect(searchParams.callbackUrl ?? "/app");
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left panel */}
      <div className="relative hidden overflow-hidden bg-brand-gradient p-12 text-white lg:flex lg:flex-col">
        <Link href="/" className="relative z-10 inline-flex">
          <Logo className="text-white [&_span_span]:text-white/90" />
        </Link>
        <div className="relative z-10 mt-auto max-w-md">
          <div className="font-display text-3xl font-semibold leading-tight md:text-4xl">
            The intelligent tender discovery platform for African businesses.
          </div>
          <p className="mt-4 text-white/85">
            Every South African tender — searched, scored, and delivered to
            your dashboard. Stop trawling portals. Start winning bids.
          </p>
          <ul className="mt-8 space-y-2 text-sm text-white/85">
            <li>· AI match score against your company profile</li>
            <li>· Deadline tracking with colour-coded urgency</li>
            <li>· AI PDF Analyzer for any RFP</li>
            <li>· POPIA & GDPR-compliant by default</li>
          </ul>
        </div>
        <div
          aria-hidden
          className="absolute inset-0 opacity-40 [background:radial-gradient(1000px_600px_at_20%_20%,rgba(255,255,255,0.35),transparent_60%)]"
        />
      </div>

      {/* Right panel */}
      <div className="flex flex-col p-6 md:p-12">
        <div className="flex items-center justify-between lg:invisible">
          <Link href="/">
            <Logo />
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
          <div className="mb-8">
            <h1 className="font-display text-2xl font-semibold tracking-tight">
              Welcome back
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Sign in to your TenderHub workspace.
            </p>
          </div>

          <LoginForm
            callbackUrl={searchParams.callbackUrl}
            error={searchParams.error}
            features={{
              emailAuth: features.emailAuth,
              googleAuth: features.googleAuth,
              devBypass: features.devAuthBypass,
            }}
          />

          <p className="mt-8 text-xs text-muted-foreground">
            By continuing you agree to our{" "}
            <Link href="/" className="text-primary hover:underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/" className="text-primary hover:underline">
              Privacy Policy
            </Link>
            . Your data is processed in accordance with POPIA and GDPR.
          </p>
        </div>
      </div>
    </div>
  );
}
