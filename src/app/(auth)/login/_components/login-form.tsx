"use client";

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { AlertTriangle, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export function LoginForm({
  callbackUrl,
  error,
  features,
}: {
  callbackUrl?: string;
  error?: string;
  features: { emailAuth: boolean; googleAuth: boolean; devBypass: boolean };
}) {
  const [email, setEmail] = useState("");
  const [pending, startTransition] = useTransition();
  const [localError, setLocalError] = useState<string | null>(null);

  const cbUrl = callbackUrl ?? "/app";

  async function submitEmail(e: React.FormEvent) {
    e.preventDefault();
    setLocalError(null);
    if (!email.trim()) return;

    startTransition(async () => {
      try {
        if (features.emailAuth) {
          await signIn("resend", { email, callbackUrl: cbUrl });
        } else if (features.devBypass) {
          const res = await signIn("dev-bypass", {
            email,
            callbackUrl: cbUrl,
            redirect: false,
          });
          if (res?.error) {
            setLocalError("That email couldn't be signed in.");
          } else if (res?.url) {
            window.location.href = res.url;
          } else {
            window.location.href = cbUrl;
          }
        } else {
          setLocalError(
            "No sign-in method is configured. Add RESEND_API_KEY or enable DEV_AUTH_BYPASS."
          );
        }
      } catch (err) {
        setLocalError(err instanceof Error ? err.message : "Sign-in failed.");
      }
    });
  }

  const anySignIn =
    features.emailAuth || features.googleAuth || features.devBypass;

  return (
    <div className="space-y-4">
      {(error || localError) && (
        <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{localError ?? decodeErrorParam(error!)}</span>
        </div>
      )}

      {!anySignIn && (
        <div className="rounded-md border border-warning/40 bg-warning/5 p-3 text-sm">
          <div className="font-medium text-warning">Auth not configured yet</div>
          <p className="mt-1 text-xs text-muted-foreground">
            Set either <code className="rounded bg-muted px-1">RESEND_API_KEY</code>{" "}
            (for magic-link email) or <code className="rounded bg-muted px-1">DEV_AUTH_BYPASS=true</code>{" "}
            (local development) in your environment.
          </p>
        </div>
      )}

      {features.googleAuth && (
        <Button
          type="button"
          variant="outline"
          className="w-full"
          size="lg"
          disabled={pending}
          onClick={() =>
            signIn("google", { callbackUrl: cbUrl })
          }
        >
          <GoogleIcon className="h-4 w-4" />
          Continue with Google
        </Button>
      )}

      {features.googleAuth && (features.emailAuth || features.devBypass) && (
        <div className="flex items-center gap-3">
          <hr className="flex-1 border-border" />
          <span className="text-xs uppercase tracking-wider text-muted-foreground">
            or
          </span>
          <hr className="flex-1 border-border" />
        </div>
      )}

      {(features.emailAuth || features.devBypass) && (
        <form onSubmit={submitEmail} className="space-y-2">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              Work email
            </span>
            <Input
              type="email"
              autoComplete="email"
              required
              placeholder="you@yourcompany.co.za"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={pending}
            />
          </label>
          <Button type="submit" className="w-full" size="lg" disabled={pending}>
            {pending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Sending…
              </>
            ) : (
              <>
                <Mail className="h-4 w-4" />
                {features.emailAuth
                  ? "Send magic link"
                  : "Continue (dev bypass)"}
              </>
            )}
          </Button>
          {features.devBypass && !features.emailAuth && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="warning" className="text-[10px]">
                DEV MODE
              </Badge>
              Any email signs in without verification. Do not enable in
              production.
            </div>
          )}
        </form>
      )}
    </div>
  );
}

function decodeErrorParam(code: string) {
  switch (code) {
    case "OAuthAccountNotLinked":
      return "That email is already registered with a different sign-in method.";
    case "AccessDenied":
      return "Sign-in was cancelled.";
    case "Verification":
      return "The sign-in link is invalid or has expired.";
    default:
      return "Sign-in failed. Please try again.";
  }
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.66-.22-2.44H12v4.62h6.44c-.28 1.5-1.13 2.77-2.4 3.62v3h3.88c2.27-2.09 3.58-5.18 3.58-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.08 7.94-2.93l-3.88-3c-1.08.72-2.46 1.15-4.06 1.15-3.12 0-5.76-2.11-6.71-4.94H1.3v3.1C3.27 21.31 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.28A7.24 7.24 0 0 1 4.9 12c0-.79.14-1.56.39-2.28V6.62H1.3A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.3 5.38l3.99-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.74c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.2 15.24 0 12 0 7.31 0 3.27 2.69 1.3 6.62l3.99 3.1C6.24 6.85 8.88 4.74 12 4.74z"
      />
    </svg>
  );
}
