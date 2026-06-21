"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { PopularProperties } from "@/components/PopularProperties";
import ContactSection from "@/components/ContactSection";
import ValueSection from "@/components/ValueSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import {
  Search, MapPin, Home as HomeIcon, Building2, TreePine,
  Shield, ArrowRight, CheckCircle2
} from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import CountUp from "react-countup";
import { useInView } from "react-intersection-observer";

const tabs = [
  { label: "Buy", href: "/buy" },
  { label: "Rent", href: "/rent" },
  { label: "Land", href: "/properties?type=land" },
];

const quickCategories = [
  { icon: HomeIcon,   label: "Residential", href: "/properties?type=residential" },
  { icon: Building2,  label: "Commercial",  href: "/properties?type=commercial" },
  { icon: TreePine,   label: "Land & Plots",href: "/properties?type=land" },
  { icon: Shield,     label: "Escrow",      href: "/escrow" },
];

const escrowPoints = [
  "Funds held securely until property is delivered",
  "Zero fraud — zero scams, guaranteed",
  "Transparent fee structure upfront",
  "Dispute resolution included",
];

const howItWorks = [
  { step: "01", title: "Browse & Select", desc: "Find the perfect property from our verified listings across Kenya." },
  { step: "02", title: "Initiate Escrow", desc: "We hold your funds in secure escrow while the deal is processed." },
  { step: "03", title: "Close with Confidence", desc: "Funds are released only when both parties are satisfied." },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const { ref: statsRef, inView: statsInView } = useInView({ threshold: 0.4, triggerOnce: true });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const base = tabs[activeTab].href;
    router.push(searchQuery ? `${base}&search=${encodeURIComponent(searchQuery)}` : base);
  };

  return (
    <div>
      {/* ══════════════════════════════════════════════════════════════
          HERO — Full-bleed image, dark overlay, centered search
          (Willow / Compass style)
          ══════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex flex-col justify-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <Image src="/hero.png" alt="Luxury property Kenya" fill className="object-cover object-center" priority />
          {/* Overlay — using style prop because Tailwind arbitrary opacity inside [] doesn't work */}
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(to bottom, rgba(8,20,50,0.82) 0%, rgba(8,20,50,0.62) 45%, rgba(8,20,50,0.88) 100%)'
            }}
          />
        </div>

        {/* Content */}
        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          {/* Label */}
          <p className="text-[hsl(43,65%,60%)] font-semibold text-xs uppercase tracking-[0.2em] mb-5">
            Kenya's Secure Real Estate Marketplace
          </p>

          {/* Headline */}
          <h1
            className="text-white text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight mb-4 max-w-4xl mx-auto"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            Find Your Perfect
            <span className="block" style={{ color: 'hsl(43,65%,60%)' }}>Property in Kenya</span>
          </h1>
          <p className="text-white/80 text-base sm:text-lg mb-10 max-w-xl mx-auto leading-relaxed">
            Every transaction backed by secure escrow — your money is protected until the property is delivered.
          </p>

          {/* Search widget — Willow-style */}
          <div className="bg-white dark:bg-[hsl(213,50%,11%)] rounded-2xl shadow-2xl max-w-2xl mx-auto overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-border">
              {tabs.map((tab, i) => (
                <button
                  key={tab.label}
                  onClick={() => setActiveTab(i)}
                  className={`flex-1 py-3.5 text-sm font-semibold transition-colors ${
                    activeTab === i
                      ? "text-primary border-b-2 border-primary bg-primary/5"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {/* Input */}
            <form onSubmit={handleSearch} className="flex items-center gap-3 p-3">
              <div className="flex-1 flex items-center gap-2 bg-muted rounded-xl px-4 py-3">
                <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by city, area, or property name…"
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
                />
              </div>
              <Button type="submit" size="lg" className="bg-primary hover:bg-primary/90 text-white rounded-xl px-6 shrink-0">
                <Search className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Search</span>
              </Button>
            </form>
          </div>

          {/* Quick-category pills */}
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {quickCategories.map((c) => (
              <Link
                key={c.label}
                href={c.href}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-xs font-medium hover:bg-white/20 transition-colors backdrop-blur-sm"
              >
                <c.icon className="h-3 w-3" />
                {c.label}
              </Link>
            ))}
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          TRUST BAR — Clean stats on white
          ══════════════════════════════════════════════════════════════ */}
      <section ref={statsRef} className="bg-white dark:bg-[hsl(213,50%,11%)] border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-3 gap-4 divide-x divide-border">
            {[
              { end: 9000, suffix: "+", label: "Properties Listed" },
              { end: 5000, suffix: "+", label: "Happy Clients" },
              { end: 100,  suffix: "%", label: "Fraud-Free Transactions" },
            ].map((s) => (
              <div key={s.label} className="text-center px-4">
                <p className="text-2xl sm:text-3xl font-bold text-primary">
                  {statsInView ? <CountUp end={s.end} duration={2} separator="," /> : "0"}
                  <span className="text-[hsl(43,65%,47%)]">{s.suffix}</span>
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          PROPERTIES — Live Firebase data (alternating slate bg)
          ══════════════════════════════════════════════════════════════ */}
      <PopularProperties />

      {/* ══════════════════════════════════════════════════════════════
          HOW ESCROW WORKS — White section, 3-step
          ══════════════════════════════════════════════════════════════ */}
      <section className="py-20 bg-white dark:bg-[hsl(213,50%,11%)]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-[hsl(43,65%,47%)] font-semibold text-xs uppercase tracking-[0.15em] mb-3 accent-bar-center">
              Why We're Different
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              How Escrow Protects You
            </h2>
            <p className="text-muted-foreground mt-3 max-w-lg mx-auto">
              No more lost deposits, no more scams. Reskrow holds your funds securely until every condition is met.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-8 max-w-4xl mx-auto mb-12">
            {howItWorks.map((h) => (
              <div key={h.step} className="relative text-center">
                <div className="w-14 h-14 rounded-full bg-primary/8 border-2 border-primary/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-sm font-bold text-primary">{h.step}</span>
                </div>
                <h3 className="font-bold text-foreground mb-2">{h.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{h.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-white px-8">
              <Link href="/escrow">Learn More About Escrow <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          ESCROW CTA — Dark navy (high-impact)
          ══════════════════════════════════════════════════════════════ */}
      <section className="relative py-20 bg-[hsl(213,55%,14%)] dark:bg-[hsl(213,55%,7%)] overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-[hsl(43,65%,47%)]/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-[hsl(43,65%,47%)]/8 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div>
              <p className="text-[hsl(43,65%,60%)] font-semibold text-xs uppercase tracking-[0.15em] mb-4">
                Fraud-Free Guarantee
              </p>
              <h2
                className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
              >
                Every Transaction
                <span className="block" style={{ color: 'hsl(43,65%,60%)' }}>Protected by Escrow</span>
              </h2>
              <p className="text-white/65 text-base leading-relaxed mb-8 max-w-md">
                We act as a neutral third party — holding your funds in trust until the property is delivered as agreed. Your money never goes to the seller until you're satisfied.
              </p>
              <ul className="space-y-3 mb-10">
                {escrowPoints.map((p) => (
                  <li key={p} className="flex items-start gap-3 text-white/80 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(43,65%,60%)] mt-0.5 flex-shrink-0" />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-[hsl(43,65%,47%)] hover:bg-[hsl(43,65%,42%)] text-white font-semibold px-8">
                  <Link href="/escrow">Explore Escrow <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-white/25 text-white hover:bg-white/8 bg-transparent">
                  <Link href="/contact">Talk to Us</Link>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { value: "100%", label: "Escrow Protected", sub: "All transactions" },
                { value: "0",    label: "Fraud Cases",      sub: "Since inception" },
                { value: "<2hrs",label: "Avg Response",     sub: "Dispute resolution" },
                { value: "KSh 0",label: "Lost Funds",       sub: "Guaranteed" },
              ].map((s) => (
                <div key={s.label} className="glass-card rounded-2xl p-6">
                  <p className="text-2xl font-bold text-[hsl(43,65%,60%)] mb-1">{s.value}</p>
                  <p className="text-white text-sm font-semibold">{s.label}</p>
                  <p className="text-white/45 text-xs mt-0.5">{s.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          VALUE / WHY US — White
          ══════════════════════════════════════════════════════════════ */}
      <ValueSection />

      {/* ══════════════════════════════════════════════════════════════
          TESTIMONIALS — Slate bg
          ══════════════════════════════════════════════════════════════ */}
      <TestimonialsSection />

      {/* ══════════════════════════════════════════════════════════════
          CONTACT — Slate bg
          ══════════════════════════════════════════════════════════════ */}
      <ContactSection />
    </div>
  );
}
