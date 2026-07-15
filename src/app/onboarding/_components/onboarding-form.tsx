"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { ArrowRight, Check, Loader2, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { INDUSTRIES, PROVINCES } from "@/lib/constants";
import {
  saveOnboarding,
  type OnboardingState,
} from "@/lib/actions/onboarding";
import { cn } from "@/lib/utils";

const SIZE_BUCKETS = [
  { code: "1-10", label: "1–10", hint: "Solo / micro-SMME" },
  { code: "11-50", label: "11–50", hint: "Small business" },
  { code: "51-200", label: "51–200", hint: "Medium" },
  { code: "201-500", label: "201–500", hint: "Growth-stage" },
  { code: "500+", label: "500+", hint: "Large enterprise" },
] as const;

const BBBEE_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8];

const CIDB_GRADES = [
  "1GB",
  "2GB",
  "3GB",
  "4GB",
  "5GB",
  "6GB",
  "7GB",
  "8GB",
  "9GB",
  "1CE",
  "2CE",
  "3CE",
  "4CE",
  "5CE",
  "6CE",
  "7CE",
  "8CE",
  "9CE",
];

export function OnboardingForm({ defaultEmail }: { defaultEmail: string }) {
  const [state, action] = useFormState<OnboardingState, FormData>(
    saveOnboarding,
    null
  );

  const [step, setStep] = useState(1);
  const [industries, setIndustries] = useState<string[]>([]);
  const [provinces, setProvinces] = useState<string[]>([]);
  const [sizeBucket, setSizeBucket] = useState<string>("1-10");
  const [bbbeeLevel, setBbbeeLevel] = useState<string>("");
  const [cidbGrades, setCidbGrades] = useState<string[]>([]);
  const [companyName, setCompanyName] = useState("");
  const [services, setServices] = useState("");
  const [keywords, setKeywords] = useState("");

  const canNext1 = industries.length > 0 && provinces.length > 0;
  const canNext2 = companyName.trim().length > 1;

  return (
    <div className="mx-auto max-w-3xl">
      {/* Progress */}
      <div className="mb-8 flex items-center gap-4 text-sm">
        <StepDot n={1} label="Focus" active={step >= 1} done={step > 1} />
        <StepConnector done={step > 1} />
        <StepDot n={2} label="Company" active={step >= 2} done={step > 2} />
        <StepConnector done={step > 2} />
        <StepDot n={3} label="Keywords" active={step >= 3} done={false} />
      </div>

      <Card>
        <CardContent className="p-8">
          <form action={action}>
            {/* Hidden fields — always submitted regardless of visible step */}
            {industries.map((i) => (
              <input key={i} type="hidden" name="industries" value={i} />
            ))}
            {provinces.map((p) => (
              <input key={p} type="hidden" name="provinces" value={p} />
            ))}
            {cidbGrades.map((g) => (
              <input key={g} type="hidden" name="cidbGrades" value={g} />
            ))}
            <input type="hidden" name="sizeBucket" value={sizeBucket} />
            <input type="hidden" name="bbbeeLevel" value={bbbeeLevel} />
            <input type="hidden" name="companyName" value={companyName} />
            <input type="hidden" name="services" value={services} />
            <input type="hidden" name="keywords" value={keywords} />

            {step === 1 && (
              <div>
                <div className="mb-6">
                  <h2 className="font-display text-2xl font-semibold tracking-tight">
                    What kind of tenders should we bring you?
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Pick your industries and provinces. You can refine
                    everything later.
                  </p>
                </div>

                <div className="mb-6">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Industries · pick any that apply
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {INDUSTRIES.map((i) => (
                      <TogglePill
                        key={i.code}
                        active={industries.includes(i.code)}
                        onClick={() =>
                          setIndustries((cur) =>
                            cur.includes(i.code)
                              ? cur.filter((x) => x !== i.code)
                              : [...cur, i.code]
                          )
                        }
                      >
                        {i.name}
                      </TogglePill>
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Provinces · where you can deliver
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {PROVINCES.map((p) => (
                      <TogglePill
                        key={p.code}
                        active={provinces.includes(p.code)}
                        onClick={() =>
                          setProvinces((cur) =>
                            cur.includes(p.code)
                              ? cur.filter((x) => x !== p.code)
                              : [...cur, p.code]
                          )
                        }
                      >
                        {p.name}
                      </TogglePill>
                    ))}
                  </div>
                </div>

                <StepFooter
                  onNext={() => canNext1 && setStep(2)}
                  nextDisabled={!canNext1}
                />
              </div>
            )}

            {step === 2 && (
              <div>
                <div className="mb-6">
                  <h2 className="font-display text-2xl font-semibold tracking-tight">
                    Your company
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Used to score your match against every tender. Everything
                    is private and never shared.
                  </p>
                </div>

                <label className="mb-4 block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Company name
                  </span>
                  <Input
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Northstar Cloud Consulting"
                  />
                </label>

                <div className="mb-5">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Company size
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {SIZE_BUCKETS.map((s) => (
                      <button
                        type="button"
                        key={s.code}
                        onClick={() => setSizeBucket(s.code)}
                        className={cn(
                          "rounded-lg border p-3 text-left transition-colors",
                          sizeBucket === s.code
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/50"
                        )}
                      >
                        <div className="text-sm font-semibold">{s.label}</div>
                        <div className="text-xs text-muted-foreground">
                          {s.hint}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-5">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    B-BBEE level <span className="text-muted-foreground/70">(optional)</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <TogglePill
                      active={bbbeeLevel === ""}
                      onClick={() => setBbbeeLevel("")}
                    >
                      Not applicable / prefer not to say
                    </TogglePill>
                    {BBBEE_LEVELS.map((n) => (
                      <TogglePill
                        key={n}
                        active={bbbeeLevel === String(n)}
                        onClick={() => setBbbeeLevel(String(n))}
                      >
                        Level {n}
                      </TogglePill>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    CIDB grades <span className="text-muted-foreground/70">(construction only)</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {CIDB_GRADES.map((g) => (
                      <TogglePill
                        key={g}
                        active={cidbGrades.includes(g)}
                        onClick={() =>
                          setCidbGrades((cur) =>
                            cur.includes(g)
                              ? cur.filter((x) => x !== g)
                              : [...cur, g]
                          )
                        }
                      >
                        {g}
                      </TogglePill>
                    ))}
                  </div>
                </div>

                <StepFooter
                  onBack={() => setStep(1)}
                  onNext={() => canNext2 && setStep(3)}
                  nextDisabled={!canNext2}
                />
              </div>
            )}

            {step === 3 && (
              <div>
                <div className="mb-6">
                  <h2 className="font-display text-2xl font-semibold tracking-tight">
                    What do you actually do?
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Free-text services and keywords power your daily match
                    score and alert triggers.
                  </p>
                </div>

                <label className="mb-4 block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Services you offer
                  </span>
                  <Input
                    value={services}
                    onChange={(e) => setServices(e.target.value)}
                    placeholder="AWS migration, endpoint security, SOC-as-a-service"
                  />
                  <span className="mt-1 block text-xs text-muted-foreground">
                    Comma-separated. Up to 30.
                  </span>
                </label>

                <label className="mb-6 block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Alert keywords
                  </span>
                  <Input
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    placeholder="cloud, aws, azure, cybersecurity, kubernetes"
                  />
                  <span className="mt-1 block text-xs text-muted-foreground">
                    We&apos;ll notify you when new tenders match any of these.
                  </span>
                </label>

                <div className="mb-6 rounded-lg border border-secondary/40 bg-secondary/5 p-4 text-sm">
                  <div className="mb-1 flex items-center gap-1.5 font-medium text-secondary">
                    <Sparkles className="h-3.5 w-3.5" /> You&apos;re signed in as
                  </div>
                  <div className="font-mono">{defaultEmail}</div>
                </div>

                {state?.message && (
                  <div className="mb-4 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
                    {state.message}
                  </div>
                )}

                <StepFooter onBack={() => setStep(2)} submit />
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function StepDot({
  n,
  label,
  active,
  done,
}: {
  n: number;
  label: string;
  active: boolean;
  done: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={cn(
          "grid h-7 w-7 place-items-center rounded-full text-xs font-semibold transition-colors",
          done
            ? "bg-success text-success-foreground"
            : active
            ? "bg-primary text-primary-foreground"
            : "border border-border text-muted-foreground"
        )}
      >
        {done ? <Check className="h-3.5 w-3.5" /> : n}
      </span>
      <span
        className={cn(
          "text-sm font-medium",
          active ? "text-foreground" : "text-muted-foreground"
        )}
      >
        {label}
      </span>
    </div>
  );
}

function StepConnector({ done }: { done: boolean }) {
  return (
    <div
      className={cn(
        "h-px flex-1 transition-colors",
        done ? "bg-success" : "bg-border"
      )}
    />
  );
}

function TogglePill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
        active
          ? "border-primary bg-primary/10 text-primary"
          : "border-border bg-background text-foreground hover:border-primary/50"
      )}
    >
      {children}
    </button>
  );
}

function StepFooter({
  onBack,
  onNext,
  nextDisabled,
  submit,
}: {
  onBack?: () => void;
  onNext?: () => void;
  nextDisabled?: boolean;
  submit?: boolean;
}) {
  return (
    <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-6">
      <div>
        {onBack && (
          <Button type="button" variant="ghost" onClick={onBack}>
            ← Back
          </Button>
        )}
      </div>
      <div>
        {submit ? <SubmitButton /> : (
          <Button
            type="button"
            onClick={onNext}
            disabled={nextDisabled}
          >
            Continue
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Saving…
        </>
      ) : (
        <>
          Show me my tenders
          <ArrowRight className="h-4 w-4" />
        </>
      )}
    </Button>
  );
}
