"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Building, Building2, Factory, Trees, ArrowRight, Shield, Camera, MapPin } from "lucide-react"
import PropertyUpload from "./property-upload"
import LandUpload from "./land-upload"

type PropertyType = "residential" | "commercial" | "industrial" | "land"

const options: {
  type: PropertyType
  icon: typeof Building
  title: string
  desc: string
  accent: string
}[] = [
  { type: "residential", icon: Building, title: "Residential", desc: "Houses, apartments, condos & villas", accent: "text-blue-600 bg-blue-50 dark:bg-blue-950/40" },
  { type: "commercial", icon: Building2, title: "Commercial", desc: "Offices, retail, hotels & mixed-use", accent: "text-amber-600 bg-amber-50 dark:bg-amber-950/40" },
  { type: "industrial", icon: Factory, title: "Industrial", desc: "Warehouses, factories & plants", accent: "text-purple-600 bg-purple-50 dark:bg-purple-950/40" },
  { type: "land", icon: Trees, title: "Raw Land", desc: "Plots, agricultural & development", accent: "text-green-600 bg-green-50 dark:bg-green-950/40" },
]

const perks = [
  { icon: Camera, text: "Upload unlimited photos" },
  { icon: MapPin, text: "Pin the exact location on a map" },
  { icon: Shield, text: "Escrow-protected enquiries from buyers" },
]

export default function UploadSelection() {
  const [selectedType, setSelectedType] = useState<PropertyType | null>(null)

  if (selectedType === "residential") return <PropertyUpload onBack={() => setSelectedType(null)} propertyCategory="residential" />
  if (selectedType === "commercial") return <PropertyUpload onBack={() => setSelectedType(null)} propertyCategory="commercial" />
  if (selectedType === "industrial") return <PropertyUpload onBack={() => setSelectedType(null)} propertyCategory="industrial" />
  if (selectedType === "land") return <LandUpload onBack={() => setSelectedType(null)} />

  return (
    <div className="min-h-screen bg-white dark:bg-[hsl(213,45%,7%)]">
      {/* ── Hero ── */}
      <div className="bg-primary dark:bg-[hsl(213,55%,7%)] py-14 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-[hsl(43,65%,60%)] font-semibold text-xs uppercase tracking-[0.15em] mb-3">Sell or Rent with Reskrow</p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-3" style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
            List Your Property
          </h1>
          <p className="text-white/65 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            Reach thousands of verified buyers and renters across Kenya. Pick a category to start your listing — it only takes a few minutes.
          </p>

          {/* Perks */}
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-7">
            {perks.map((p) => (
              <div key={p.text} className="flex items-center gap-2 text-white/75 text-xs sm:text-sm">
                <p.icon className="h-4 w-4 text-[hsl(43,65%,60%)]" />
                {p.text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Category selection ── */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center mb-10 accent-bar-center">
          <p className="text-[hsl(43,65%,47%)] font-semibold text-xs uppercase tracking-[0.15em] mb-2">Step 1 of 2</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">What are you listing?</h2>
        </div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {options.map((opt) => (
            <button
              key={opt.type}
              onClick={() => setSelectedType(opt.type)}
              className="group text-left bg-card border border-border rounded-2xl p-6 hover:border-primary hover:shadow-lg transition-all duration-300"
            >
              <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-5 ${opt.accent}`}>
                <opt.icon className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
                {opt.title}
              </h3>
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{opt.desc}</p>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                Start listing
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
          ))}
        </div>

        {/* Trust note */}
        <div className="max-w-2xl mx-auto mt-12 flex items-start gap-3 bg-primary/5 border border-primary/15 rounded-2xl px-5 py-4">
          <Shield className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
          <p className="text-sm text-muted-foreground leading-relaxed">
            <span className="font-semibold text-primary">Your listing is protected.</span>{" "}
            Buyers can purchase through Reskrow Escrow — funds are only released to you once the transaction is complete, giving both sides total confidence.
          </p>
        </div>
      </div>
    </div>
  )
}
