import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  BrainCircuit,
  Check,
  ClipboardCheck,
  FileSearch,
  Globe2,
  LineChart,
  ShieldCheck,
  Sparkles,
  Timer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { openTenders } from "@/lib/data/tenders";

export default function LandingPage() {
  const tenderCount = openTenders().length;
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <Hero tenderCount={tenderCount} />
      <TrustBar />
      <FeatureGrid />
      <HowItWorks />
      <SocialProof />
      <Pricing />
      <FooterCTA />
      <SiteFooter />
    </div>
  );
}

/* ============================================================
   Site chrome
   ============================================================ */

function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          <a href="#features" className="hover:text-foreground">
            Features
          </a>
          <a href="#how" className="hover:text-foreground">
            How it works
          </a>
          <a href="#pricing" className="hover:text-foreground">
            Pricing
          </a>
          <Link href="/app" className="hover:text-foreground">
            Product tour
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/app"
            className="hidden text-sm text-muted-foreground hover:text-foreground md:inline"
          >
            Sign in
          </Link>
          <Button asChild>
            <Link href="/app">Get started</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="container grid gap-8 py-12 md:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            The intelligent tender discovery platform for African businesses.
          </p>
        </div>
        <FooterCol title="Product" links={[
          ["Discover", "/app/discover"],
          ["AI Analyzer", "/app/analyzer"],
          ["Watchlist", "/app/watchlist"],
          ["Analytics", "/app/analytics"],
        ]} />
        <FooterCol title="Company" links={[
          ["About", "#"],
          ["Careers", "#"],
          ["Contact", "#"],
          ["Blog", "#"],
        ]} />
        <FooterCol title="Legal & compliance" links={[
          ["POPIA", "#"],
          ["Privacy", "#"],
          ["Terms", "#"],
          ["Security", "#"],
        ]} />
      </div>
      <div className="container border-t border-border py-6 text-xs text-muted-foreground">
        © {new Date().getFullYear()} TenderHub (Pty) Ltd. Made in South Africa.
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: [string, string][];
}) {
  return (
    <div>
      <div className="mb-3 text-sm font-semibold text-foreground">{title}</div>
      <ul className="space-y-2 text-sm text-muted-foreground">
        {links.map(([label, href]) => (
          <li key={label}>
            <Link href={href} className="hover:text-foreground">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ============================================================
   Sections
   ============================================================ */

function Hero({ tenderCount }: { tenderCount: number }) {
  return (
    <section className="relative overflow-hidden bg-brand-radial">
      <div className="container relative py-20 md:py-28">
        <div className="mx-auto max-w-4xl text-center">
          <Badge
            variant="brand"
            className="mx-auto mb-6 inline-flex gap-1.5 rounded-full py-1 pl-2 pr-3 text-xs"
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI-powered tender intelligence, built for South Africa
          </Badge>
          <h1 className="font-display text-5xl font-bold tracking-tight text-balance md:text-7xl">
            Win more. <span className="gradient-text">Guess less.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground text-pretty md:text-xl">
            Every government, municipal, SOE, university and enterprise tender —
            aggregated, scored, and delivered to your dashboard. Stop trawling
            portals. Start winning bids.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/app">
                Start free — no card required
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/app/discover">See it in action</Link>
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <BadgeCheck className="h-4 w-4 text-secondary" />
              POPIA & GDPR compliant
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BadgeCheck className="h-4 w-4 text-secondary" />
              Trusted by South African SMMEs
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <BadgeCheck className="h-4 w-4 text-secondary" />
              {tenderCount.toLocaleString("en-ZA")} live opportunities right now
            </span>
          </div>
        </div>

        <ProductPreview />
      </div>
    </section>
  );
}

function ProductPreview() {
  return (
    <div className="mx-auto mt-16 max-w-6xl">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-raise">
        <div className="flex items-center gap-2 border-b border-border bg-muted/60 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-destructive/60" />
          <span className="h-2.5 w-2.5 rounded-full bg-warning/60" />
          <span className="h-2.5 w-2.5 rounded-full bg-success/60" />
          <div className="ml-4 flex-1 truncate text-center text-xs text-muted-foreground">
            app.tenderhub.co.za / dashboard
          </div>
        </div>
        <div className="grid gap-4 p-6 md:grid-cols-3">
          <PreviewStat
            label="New matches today"
            value="12"
            hint="+3 vs yesterday"
            tone="brand"
          />
          <PreviewStat
            label="Closing this week"
            value="5"
            hint="R6.3bn combined value"
            tone="warning"
          />
          <PreviewStat
            label="Pipeline value"
            value="R23.4m"
            hint="4 active bids"
            tone="success"
          />
          <div className="md:col-span-3">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm font-semibold">Your top matches</div>
              <Link
                href="/app/discover"
                className="text-xs text-primary hover:underline"
              >
                View all →
              </Link>
            </div>
            <div className="grid gap-3">
              <PreviewMatch
                score={92}
                title="Cloud migration and managed services — Wits ICT"
                org="University of the Witwatersrand · Gauteng"
                reason="Cloud expertise + Gauteng preference on your profile."
              />
              <PreviewMatch
                score={88}
                title="SOC-as-a-Service for Eskom OT environments"
                org="Eskom Holdings · National"
                reason="Matches your cybersecurity + SOC keywords."
              />
              <PreviewMatch
                score={81}
                title="Modernisation of eFiling mobile portal"
                org="SARS · National"
                reason="Software development capability, R950m–R1.4bn band."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PreviewStat({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  tone: "brand" | "warning" | "success";
}) {
  const t =
    tone === "brand"
      ? "text-primary bg-primary/5 ring-primary/15"
      : tone === "warning"
      ? "text-warning bg-warning/5 ring-warning/20"
      : "text-success bg-success/5 ring-success/20";
  return (
    <div className={`rounded-xl px-4 py-3 ring-1 ring-inset ${t}`}>
      <div className="text-xs uppercase tracking-wide opacity-80">{label}</div>
      <div className="mt-1 font-display text-2xl font-semibold tabular-nums">
        {value}
      </div>
      <div className="text-xs opacity-70">{hint}</div>
    </div>
  );
}

function PreviewMatch({
  score,
  title,
  org,
  reason,
}: {
  score: number;
  title: string;
  org: string;
  reason: string;
}) {
  return (
    <div className="flex items-start gap-4 rounded-lg border border-border bg-background p-3">
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-secondary to-primary text-xs font-semibold text-white shadow-soft">
        <div className="text-center leading-none">
          <div>{score}</div>
          <div className="mt-0.5 text-[0.5rem] font-medium opacity-90">MATCH</div>
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{title}</div>
        <div className="truncate text-xs text-muted-foreground">{org}</div>
        <div className="mt-1 text-xs text-secondary">{reason}</div>
      </div>
    </div>
  );
}

function TrustBar() {
  const brands = [
    "SMMEs",
    "IT services",
    "Construction",
    "Engineering",
    "Consulting",
    "Security",
    "Logistics",
  ];
  return (
    <div className="border-y border-border bg-muted/40">
      <div className="container flex flex-wrap items-center justify-center gap-6 py-6 text-xs uppercase tracking-widest text-muted-foreground">
        <span>Built for</span>
        {brands.map((b) => (
          <span key={b} className="font-semibold text-foreground/70">
            {b}
          </span>
        ))}
      </div>
    </div>
  );
}

function FeatureGrid() {
  const features: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    body: string;
  }[] = [
    {
      icon: Globe2,
      title: "One feed, every tender",
      body: "eTenders, provinces, municipalities, SOEs, universities and private RFPs — normalized, deduplicated, mobile-friendly.",
    },
    {
      icon: BrainCircuit,
      title: "AI match score with a reason",
      body: "Every tender is scored against your company profile — with a plain-English explanation you can defend.",
    },
    {
      icon: FileSearch,
      title: "AI PDF Analyzer",
      body: "Drop any tender PDF. Get an executive summary, requirements list, mandatory documents, and risk flags in under a minute.",
    },
    {
      icon: Timer,
      title: "Deadline tracker",
      body: "Colour-coded countdowns, briefing reminders, and .ics calendar exports — you'll never miss a closing date again.",
    },
    {
      icon: BellRing,
      title: "Smart notifications",
      body: "In-app, email and weekly digest — configured per keyword, province, and industry, with quiet hours honoured.",
    },
    {
      icon: ClipboardCheck,
      title: "Watchlist & pipeline",
      body: "Track every bid from interested to awarded. Kanban, notes, and shared team seats on Business+.",
    },
    {
      icon: LineChart,
      title: "Analytics that matter",
      body: "Match-score trends, win/loss ratios, pipeline value by status, and market benchmarks by sector.",
    },
    {
      icon: ShieldCheck,
      title: "POPIA-first security",
      body: "Encrypted storage, POPIA & GDPR-compliant workflows, RBAC, audit logs and SSO on Enterprise.",
    },
  ];
  return (
    <section id="features" className="container py-20">
      <SectionHead
        eyebrow="Features"
        title="Everything you need to bid faster and smarter."
        sub="A single workspace that replaces 20 browser tabs, a spreadsheet, and a WhatsApp group."
      />
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, body }) => (
          <div
            key={title}
            className="group rounded-xl border border-border bg-card p-5 shadow-soft transition-colors hover:border-secondary/40"
          >
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-secondary/10 text-secondary transition-colors group-hover:bg-secondary group-hover:text-secondary-foreground">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps: { n: string; title: string; body: string }[] = [
    {
      n: "01",
      title: "Set up your company profile",
      body: "Industries, provinces, B-BBEE level, CIDB grade, services and keywords — in under two minutes.",
    },
    {
      n: "02",
      title: "See your personalised feed",
      body: "Live tenders scored 0–100 with explanations. Filter by any facet, save searches, or set alerts.",
    },
    {
      n: "03",
      title: "Analyze in seconds, not hours",
      body: "Drag any RFP PDF in. Get requirements, mandatory documents, and compliance checks instantly.",
    },
    {
      n: "04",
      title: "Track your pipeline to award",
      body: "From Interested → Bidding → Awarded. Notes, team seats, deadlines, and win-rate analytics.",
    },
  ];
  return (
    <section id="how" className="relative py-20">
      <div className="container">
        <SectionHead
          eyebrow="How it works"
          title="From opportunity to award — in one workflow."
          sub="Every persona (SMME, bid manager, procurement officer) has a first-value moment inside 15 minutes."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-4">
          {steps.map((s) => (
            <div
              key={s.n}
              className="relative rounded-xl border border-border bg-card p-6 shadow-soft"
            >
              <div className="font-mono text-xs text-muted-foreground">
                {s.n}
              </div>
              <h3 className="mt-2 font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SocialProof() {
  const quotes = [
    {
      quote:
        "I used to spend Monday morning on 8 tender portals. Now TenderHub gives me my Monday back.",
      name: "Thabo M.",
      title: "Founder, Northstar Cloud Consulting",
    },
    {
      quote:
        "The match score with a rationale is the killer feature. My juniors know exactly which RFPs to prioritise.",
      name: "Nomvula K.",
      title: "Head of Bids, KZN construction firm",
    },
    {
      quote:
        "The AI Analyzer flagged a clause we would have missed on page 43. Worth the annual fee on day one.",
      name: "Karabo D.",
      title: "MD, national security services company",
    },
  ];
  return (
    <section className="border-y border-border bg-muted/30 py-20">
      <div className="container">
        <SectionHead
          eyebrow="Loved by South African SMMEs"
          title="Real teams, real wins."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {quotes.map((q) => (
            <blockquote
              key={q.name}
              className="rounded-xl border border-border bg-card p-6 shadow-soft"
            >
              <p className="text-sm leading-relaxed text-foreground">
                &ldquo;{q.quote}&rdquo;
              </p>
              <footer className="mt-4 flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-primary font-semibold">
                  {q.name[0]}
                </div>
                <div>
                  <div className="text-sm font-semibold">{q.name}</div>
                  <div className="text-xs text-muted-foreground">{q.title}</div>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const tiers = [
    {
      code: "FREE",
      name: "Free",
      price: "R0",
      cadence: "forever",
      description: "Discover the platform and set up alerts on your keywords.",
      cta: "Start free",
      href: "/app",
      features: [
        "20 searches per day",
        "3 saved alerts",
        "Basic AI recommendations",
        "3-tender watchlist",
      ],
    },
    {
      code: "PROFESSIONAL",
      name: "Professional",
      price: "R499",
      cadence: "/mo",
      description: "For solo consultants and micro-SMMEs.",
      cta: "Start 14-day trial",
      href: "/app",
      features: [
        "Unlimited search & saved alerts",
        "AI matching with rationale",
        "1 AI Analyzer run per day",
        "Unlimited watchlist + notes",
        "Weekly digest email",
      ],
      featured: true,
    },
    {
      code: "BUSINESS",
      name: "Business",
      price: "R1,499",
      cadence: "/mo",
      description: "For growing firms with a bid team.",
      cta: "Start 14-day trial",
      href: "/app",
      features: [
        "Everything in Professional",
        "5 team seats (add'l R249/seat)",
        "20 AI Analyzer runs per day",
        "SMS alerts",
        "Team kanban & shared notes",
        "Priority support",
      ],
    },
    {
      code: "ENTERPRISE",
      name: "Enterprise",
      price: "From R7,500",
      cadence: "/mo",
      description: "For large firms, SOEs, and ESD sponsors.",
      cta: "Talk to sales",
      href: "#",
      features: [
        "Unlimited seats",
        "Unlimited AI Analyzer",
        "Public API & webhooks",
        "SSO (Google, Azure AD, Okta)",
        "Custom sources & white-label",
        "SLA + dedicated CSM",
      ],
    },
  ];

  return (
    <section id="pricing" className="container py-20">
      <SectionHead
        eyebrow="Pricing"
        title="Straightforward plans. Real value."
        sub="Prices in ZAR excluding VAT. Annual billing saves you two months."
      />
      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {tiers.map((t) => (
          <div
            key={t.code}
            className={`relative flex flex-col rounded-xl border p-6 shadow-soft ${
              t.featured
                ? "border-secondary bg-gradient-to-b from-secondary/5 to-transparent ring-1 ring-secondary/40"
                : "border-border bg-card"
            }`}
          >
            {t.featured && (
              <div className="absolute -top-3 left-6">
                <Badge variant="secondary" className="shadow-soft">
                  Most popular
                </Badge>
              </div>
            )}
            <div className="mb-3 text-sm font-semibold text-foreground">
              {t.name}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-3xl font-semibold tabular-nums">
                {t.price}
              </span>
              <span className="text-sm text-muted-foreground">{t.cadence}</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {t.description}
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              {t.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Button
              asChild
              variant={t.featured ? "secondary" : "outline"}
              className="mt-6"
            >
              <Link href={t.href}>{t.cta}</Link>
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}

function FooterCTA() {
  return (
    <section className="container pb-20 pt-6">
      <div className="relative overflow-hidden rounded-2xl bg-brand-gradient p-10 shadow-raise md:p-14">
        <div className="relative z-10 max-w-2xl text-white">
          <h2 className="font-display text-3xl font-semibold md:text-4xl">
            Never miss the tender you were built to win.
          </h2>
          <p className="mt-3 text-white/90">
            Set up your company profile in two minutes. See your top 5
            personalised opportunities before the coffee gets cold.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="secondary">
              <Link href="/app">
                Start free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/50 text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/app/analyzer">Try the AI Analyzer</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionHead({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-secondary">
        {eyebrow}
      </div>
      <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
        {title}
      </h2>
      {sub && <p className="mt-3 text-muted-foreground">{sub}</p>}
    </div>
  );
}
