'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, BarChart, Users, Calendar, Settings, DollarSign, Clock, Shield, ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export default function PMSPage() {
  const features = [
    { icon: CheckCircle, title: "Property Listing Management", description: "Easily manage and update property listings with detailed information and media." },
    { icon: BarChart, title: "Financial Reporting", description: "Generate comprehensive financial reports for better decision-making." },
    { icon: Users, title: "Tenant Portal", description: "Provide tenants with a self-service portal for rent payments and maintenance requests." },
    { icon: Calendar, title: "Maintenance Scheduling", description: "Schedule and track property maintenance tasks efficiently." },
    { icon: Settings, title: "Automated Workflows", description: "Streamline operations with customizable, automated workflows." },
    { icon: DollarSign, title: "Rent Collection", description: "Simplify rent collection with integrated payment processing." },
  ]

  const keyBenefits = [
    { icon: Clock, title: "Save Time", description: "Automate routine tasks and reduce manual work." },
    { icon: BarChart, title: "Increase Efficiency", description: "Streamline operations and improve overall productivity." },
    { icon: DollarSign, title: "Boost Revenue", description: "Optimize rent collection and reduce vacancy rates." },
    { icon: Shield, title: "Enhance Security", description: "Secure data management and access control." },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">

      {/* ── Hero ── */}
      <section className="bg-primary dark:bg-slate-950 py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 right-0 w-96 h-96 bg-accent rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-14"
          >
            <p className="text-accent font-semibold text-sm uppercase tracking-widest mb-3">Coming Soon</p>
            <h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-5"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              Next-Gen Property
              <span className="block text-accent">Management Software</span>
            </h1>
            <p className="text-white/70 text-lg max-w-2xl mx-auto">
              A comprehensive platform to transform how you manage properties — from tenant portals to real-time financial analytics.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white/10 dark:bg-white/5 backdrop-blur-sm border border-white/15 p-8 rounded-2xl"
            >
              <h2
                className="text-2xl md:text-3xl font-bold text-white mb-4"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
              >
                Revolutionize Your Property Management
              </h2>
              <p className="text-white/70 mb-6 leading-relaxed">
                Our cutting-edge PMS offers a comprehensive solution to transform your property management tasks. From AI-powered tenant screening to real-time financial analytics, we've redefined efficiency.
              </p>
              <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-primary font-semibold">
                <Link href="#features">
                  Explore Features <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {keyBenefits.map((benefit) => (
                <div key={benefit.title} className="bg-white/10 dark:bg-white/5 backdrop-blur-sm border border-white/15 rounded-xl p-5">
                  <benefit.icon className="w-8 h-8 text-accent mb-3" />
                  <h3 className="text-white font-semibold mb-1">{benefit.title}</h3>
                  <p className="text-white/60 text-sm">{benefit.description}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Dashboard Preview ── */}
      <section className="py-20 bg-[hsl(213,20%,97%)] dark:bg-[hsl(213,40%,10%)]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative h-64 md:h-96 rounded-3xl overflow-hidden shadow-2xl">
            <Image
              src="/pms-dashboard.png"
              alt="PMS Dashboard"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 90vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent" />
            <div className="absolute bottom-8 left-8 right-8 text-white">
              <h3 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
                Intuitive Dashboard
              </h3>
              <p className="text-white/70 text-sm">
                Get a bird's-eye view of your entire property portfolio with our state-of-the-art dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-20 bg-white dark:bg-[hsl(213,42%,11%)]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-accent font-semibold text-sm uppercase tracking-widest mb-2">What's Included</p>
            <h2
              className="text-3xl md:text-4xl font-bold text-foreground"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              Cutting-Edge Features
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="h-full border-border hover:shadow-md transition-shadow duration-300">
                  <CardHeader>
                    <feature.icon className="w-10 h-10 text-primary mb-3" />
                    <CardTitle className="text-lg font-semibold text-foreground">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why Choose ── */}
      <section className="py-20 bg-[hsl(213,20%,97%)] dark:bg-[hsl(213,40%,10%)]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-card border border-border rounded-3xl p-8 md:p-12">
            <div className="text-center mb-12">
              <h2
                className="text-3xl md:text-4xl font-bold text-foreground"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
              >
                Why Choose Our PMS?
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div>
                <h3 className="text-xl font-bold mb-5 text-accent">For Property Managers</h3>
                <ul className="space-y-3">
                  {["Centralized property and tenant management", "Automated rent collection and late fee calculation", "Comprehensive financial reporting", "Streamlined maintenance request handling"].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-muted-foreground text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-5 text-accent">For Property Owners</h3>
                <ul className="space-y-3">
                  {["Real-time property performance insights", "Increased operational efficiency", "Enhanced tenant satisfaction", "Improved decision-making with data-driven reports"].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-muted-foreground text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA — light section so it contrasts with the dark navy footer ── */}
      <section className="py-20 bg-[hsl(213,30%,97%)] dark:bg-[hsl(213,40%,10%)]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-[hsl(43,65%,47%)] font-semibold text-xs uppercase tracking-[0.15em] mb-3">
            Get Started
          </p>
          <h2
            className="text-3xl md:text-4xl font-bold text-foreground mb-4"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            Ready to Transform Your Property Management?
          </h2>
          <p className="text-muted-foreground text-base mb-10 max-w-xl mx-auto leading-relaxed">
            Join property managers and owners across Kenya who are streamlining their operations with our next-gen PMS.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-white font-semibold px-8 rounded-full">
              <Link href="/contact">Get Early Access</Link>
            </Button>
            {/* Solid gold outline — always visible, no bg override issues */}
            <Button asChild size="lg" className="bg-transparent border-2 border-[hsl(43,65%,47%)] text-[hsl(43,65%,40%)] hover:bg-[hsl(43,65%,47%)] hover:text-white font-semibold px-8 rounded-full transition-colors">
              <Link href="/contact">Talk to Us</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
