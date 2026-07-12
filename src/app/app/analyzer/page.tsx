"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  Loader2,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

/* ============================================================
   Simulated analyzer output — matches production schema
   documented in docs/07-AI-ARCHITECTURE.md
   ============================================================ */

const stages = [
  "Extracting text from PDF…",
  "Detecting document structure…",
  "Extracting requirements…",
  "Identifying deadlines…",
  "Mapping mandatory documents…",
  "Scanning for risk clauses…",
  "Cross-checking your compliance profile…",
  "Composing executive summary…",
];

const demoReport = {
  executiveSummary:
    "The City of Cape Town is procuring smart water meters at scale (40,000 units) with strict NB-IoT and SCADA integration requirements. The tender favours mid-to-large firms with proven telemetry experience, and requires a compulsory briefing on 16 July. Compliance thresholds are B-BBEE Level 3 or better, and prior SCADA/utilities integration on at least 3 comparable projects.",
  requirements: [
    { text: "Supply 40,000 NB-IoT enabled smart water meters", mustHave: true, section: "3.1" },
    { text: "Deploy 60 network gateways across the city grid", mustHave: true, section: "3.2" },
    { text: "Integrate readings with the City's existing SCADA (Wonderware)", mustHave: true, section: "3.4" },
    { text: "Provide 3-year hardware warranty with 4-hour swap-out SLA", mustHave: true, section: "5.2" },
    { text: "Local manufacture or assembly ≥ 30% by content value", mustHave: false, section: "6.1" },
    { text: "Cybersecurity assurance: penetration test report at Go-Live", mustHave: true, section: "7.5" },
  ],
  mandatoryDocs: [
    { name: "SBD 4 – Declaration of Interest", userHas: null },
    { name: "SBD 6.1 – Preference Points Claim (B-BBEE)", userHas: true },
    { name: "Valid Tax Compliance Status (TCS) PIN", userHas: true },
    { name: "CSD Registration Report", userHas: true },
    { name: "Financial statements — last 3 years, audited", userHas: null },
    { name: "Company profile & CVs of key personnel", userHas: true },
    { name: "Letters of good standing (COIDA, UIF, WCA)", userHas: null },
  ],
  deadlines: [
    { label: "Compulsory briefing", date: "2026-07-16T08:00:00Z", confidence: 100 },
    { label: "Written questions cut-off", date: "2026-07-20T15:00:00Z", confidence: 95 },
    { label: "Response to questions published", date: "2026-07-23T15:00:00Z", confidence: 85 },
    { label: "Submission closing", date: "2026-07-30T09:00:00Z", confidence: 100 },
  ],
  risks: [
    {
      label: "Very short response window",
      severity: "high" as const,
      reason: "Only 10 working days between briefing and submission — historically the City has extended once but no commitment.",
    },
    {
      label: "SCADA integration dependency",
      severity: "medium" as const,
      reason: "Requires cooperation with the City's incumbent SCADA vendor. Partner earlier if not already engaged.",
    },
    {
      label: "Cybersecurity attestation is unusual",
      severity: "low" as const,
      reason: "Pen-test at Go-Live is uncommon for utility roll-outs — clarify scope during briefing.",
    },
  ],
  complianceScore: 78,
};

export default function AnalyzerPage() {
  const [state, setState] = useState<"idle" | "running" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const [currentStage, setCurrentStage] = useState(0);
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const startAnalysis = (name: string) => {
    setFileName(name);
    setState("running");
    setProgress(0);
    setCurrentStage(0);

    // Simulated pipeline
    let s = 0;
    const step = () => {
      s += 1;
      setCurrentStage(Math.min(s, stages.length - 1));
      setProgress(Math.min(100, Math.round((s / stages.length) * 100)));
      if (s < stages.length) {
        setTimeout(step, 500 + Math.random() * 400);
      } else {
        setTimeout(() => setState("done"), 300);
      }
    };
    setTimeout(step, 400);
  };

  const reset = () => {
    setState("idle");
    setProgress(0);
    setCurrentStage(0);
    setFileName(null);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6">
        <div className="mb-2 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-secondary/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-secondary">
            <Sparkles className="h-3 w-3" /> AI Analyzer
          </span>
          <Badge variant="outline">Beta</Badge>
        </div>
        <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
          Drop a tender. Get the picture in 45 seconds.
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Upload any RFP PDF (or paste an eTenders link). We extract requirements, deadlines, mandatory documents, and risks — cross-checked with your profile.
        </p>
      </div>

      {state === "idle" && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            const file = e.dataTransfer.files[0];
            if (file) startAnalysis(file.name);
          }}
          className={cn(
            "relative flex min-h-[280px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-colors",
            dragActive
              ? "border-secondary bg-secondary/5"
              : "border-border bg-muted/30"
          )}
        >
          <div className="grid h-14 w-14 place-items-center rounded-full bg-primary/10 text-primary">
            <Upload className="h-6 w-6" />
          </div>
          <div className="mt-4 text-lg font-semibold">
            Drop your tender PDF here
          </div>
          <div className="mt-1 text-sm text-muted-foreground">
            Or click to browse. Max 50 MB. Nothing is retained beyond your session unless you save the report.
          </div>
          <label className="mt-5">
            <input
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) startAnalysis(file.name);
              }}
            />
            <span className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-soft hover:bg-primary/90">
              <Upload className="h-4 w-4" />
              Choose a PDF
            </span>
          </label>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-muted-foreground">Or try a sample:</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => startAnalysis("COCT-WATER-2026-012.pdf")}
            >
              Cape Town smart water meters
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => startAnalysis("ESKOM-DIGI-2026-044.pdf")}
            >
              Eskom SOC-as-a-Service
            </Button>
          </div>
        </div>
      )}

      {state === "running" && (
        <Card className="p-8">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{fileName}</div>
              <div className="text-xs text-muted-foreground">
                {progress}% complete · {progress < 100 ? "Working…" : "Finalising…"}
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={reset}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <Progress className="mt-4 h-2" value={progress} />
          <div className="mt-6 space-y-2">
            {stages.map((s, i) => (
              <div
                key={s}
                className={cn(
                  "flex items-center gap-2 text-sm transition-opacity",
                  i > currentStage
                    ? "opacity-40"
                    : i === currentStage
                    ? "text-foreground"
                    : "text-muted-foreground"
                )}
              >
                {i < currentStage ? (
                  <Check className="h-4 w-4 text-success" />
                ) : i === currentStage ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                ) : (
                  <span className="ml-0.5 h-3 w-3 rounded-full border border-border" />
                )}
                {s}
              </div>
            ))}
          </div>
        </Card>
      )}

      {state === "done" && <AnalyzerReport fileName={fileName ?? "report.pdf"} onReset={reset} />}
    </div>
  );
}

/* ============================================================
   Report view
   ============================================================ */

function AnalyzerReport({ fileName, onReset }: { fileName: string; onReset: () => void }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex items-center justify-between gap-4 p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-success/10 text-success">
              <Check className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-medium">Analysis complete</div>
              <div className="text-xs text-muted-foreground">{fileName}</div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <Download className="h-4 w-4" />
              Export PDF
            </Button>
            <Button variant="ghost" onClick={onReset}>
              Analyze another
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Executive summary */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Executive summary</CardTitle>
              <CardDescription>200-word plain-language overview.</CardDescription>
            </div>
            <div className="text-center">
              <div className="text-xs text-muted-foreground">Compliance score</div>
              <div className="font-display text-3xl font-semibold text-secondary tabular-nums">
                {demoReport.complianceScore}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="text-sm leading-relaxed">
          {demoReport.executiveSummary}
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Requirements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-primary" />
              Requirements
            </CardTitle>
            <CardDescription>
              Must-haves are non-negotiable. Everything else contributes to functional scoring.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {demoReport.requirements.map((r) => (
              <div key={r.text} className="flex items-start gap-3 text-sm">
                <span
                  className={cn(
                    "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold uppercase",
                    r.mustHave
                      ? "bg-destructive/15 text-destructive"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {r.mustHave ? "M" : "•"}
                </span>
                <div className="flex-1">
                  <div>{r.text}</div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    Section {r.section} · {r.mustHave ? "Mandatory" : "Preferred"}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Deadlines */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-warning" />
              Key deadlines
            </CardTitle>
            <CardDescription>
              Confidence &lt; 100% means we detected the date but flag for verification.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {demoReport.deadlines.map((d) => (
              <div
                key={d.label}
                className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
              >
                <div>
                  <div className="font-medium">{d.label}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(d.date).toLocaleDateString("en-ZA", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                </div>
                <Badge
                  variant={
                    d.confidence >= 95
                      ? "success"
                      : d.confidence >= 85
                      ? "outline"
                      : "warning"
                  }
                >
                  {d.confidence}%
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Mandatory docs + risks */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Mandatory documents</CardTitle>
            <CardDescription>Cross-checked against your compliance vault.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {demoReport.mandatoryDocs.map((d) => (
              <div
                key={d.name}
                className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 text-sm"
              >
                <span className="font-medium">{d.name}</span>
                {d.userHas === true ? (
                  <Badge variant="success">On file</Badge>
                ) : d.userHas === false ? (
                  <Badge variant="destructive">Missing</Badge>
                ) : (
                  <Badge variant="outline">Not linked</Badge>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" />
              Risk flags
            </CardTitle>
            <CardDescription>Reviewed manually where confidence is low.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {demoReport.risks.map((r) => (
              <div
                key={r.label}
                className="rounded-md border border-border p-3 text-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="font-medium">{r.label}</div>
                  <Badge
                    variant={
                      r.severity === "high"
                        ? "destructive"
                        : r.severity === "medium"
                        ? "warning"
                        : "outline"
                    }
                  >
                    {r.severity}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{r.reason}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
