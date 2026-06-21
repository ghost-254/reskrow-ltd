'use client'

import Image from "next/image"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { TrendingDown, ShieldCheck, HeadphonesIcon, Banknote } from 'lucide-react'

const values = [
  {
    icon: Banknote,
    color: "bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400",
    title: "Competitive market pricing",
    body: "Reskrow provides access to properties priced at fair market rates. We analyse the market to ensure you're getting the best value — whether buying, renting, or investing.",
  },
  {
    icon: TrendingDown,
    color: "bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400",
    title: "Stable, transparent pricing",
    body: "Our market analysis and pricing tools protect you from inflated or volatile listing prices. Every property is vetted for fair, accurate valuation before it goes live.",
  },
  {
    icon: ShieldCheck,
    color: "bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400",
    title: "Secure escrow-backed transactions",
    body: "Every transaction on Reskrow is backed by our escrow service. We hold funds securely until all conditions are met — eliminating fraud and protecting both buyers and sellers.",
  },
  {
    icon: HeadphonesIcon,
    color: "bg-amber-100 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400",
    title: "Expert support & consultation",
    body: "Our experienced real estate team is on hand to guide you through every step — from listing to closing. Get personalised advice tailored to your property goals.",
  },
]

export default function ValueSection() {
  return (
    <section className="py-20 bg-white dark:bg-[hsl(213,42%,11%)]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-xl">
            <Image
              src="/r1.png"
              alt="Modern architectural building"
              fill
              className="object-cover"
              priority
            />
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-accent font-semibold text-sm uppercase tracking-widest">Our Value</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground" style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
                Why Choose Reskrow?
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                We are dedicated to providing a seamless, secure real estate experience — whether you're buying, selling, renting, or using our escrow service. Every step is transparent and built around your success.
              </p>
            </div>

            <Accordion type="single" collapsible defaultValue="item-0" className="w-full space-y-1">
              {values.map((v, i) => (
                <AccordionItem key={i} value={`item-${i}`} className="border rounded-xl px-4 bg-card shadow-sm">
                  <AccordionTrigger className="hover:no-underline py-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${v.color}`}>
                        <v.icon className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-left text-sm">{v.title}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-sm pb-4 pl-13 leading-relaxed">
                    {v.body}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  )
}
