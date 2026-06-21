'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { Loader2, Newspaper, PenLine, TrendingUp, Shield, Home, DollarSign, AlertCircle } from 'lucide-react'

const upcomingTopics = [
  { icon: TrendingUp, title: "Kenya Real Estate Market Trends", desc: "Monthly insights on property prices, demand, and investment opportunities across Nairobi and beyond." },
  { icon: Home, title: "Home Buying & Selling Tips", desc: "Expert advice for first-time buyers and experienced sellers navigating the Kenyan property market." },
  { icon: DollarSign, title: "Investment Strategies", desc: "How to build wealth through real estate — from rental income to land appreciation." },
  { icon: Shield, title: "Escrow & Transaction Safety", desc: "Deep dives into how to protect yourself from fraud and scams in property transactions." },
  { icon: PenLine, title: "Property Law & Compliance", desc: "Understanding title deeds, land regulations, and legal requirements in Kenya." },
]

export default function BlogPage() {
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast({ title: "Enter a valid email address", variant: "destructive" })
      return
    }

    setIsSubmitting(true)
    try {
      const res = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "subscription", data: { email } }),
      })
      const json = await res.json()
      if (!json.ok) throw new Error(json.error || "Subscription failed")

      toast({ title: "Subscribed!", description: "We'll notify you when new articles go live." })
      setEmail('')
    } catch {
      toast({ title: "Subscription failed", description: "Please try again later.", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[hsl(213,45%,7%)]">
      {/* Hero */}
      <section className="bg-primary text-white py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-accent font-semibold text-sm uppercase tracking-widest mb-3">Reskrow Blog</p>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4" style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
            Real Estate Insights
          </h1>
          <p className="text-white/75 text-lg max-w-xl mx-auto">
            Expert articles, market trends, and guides to help you make informed property decisions in Kenya.
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 max-w-4xl bg-[hsl(213,20%,97%)] dark:bg-[hsl(213,40%,10%)] rounded-3xl my-8">
        {/* Coming Soon */}
        <Card className="mb-14 border-accent/20 bg-accent/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <AlertCircle className="h-5 w-5 text-accent" />
              Articles Coming Soon
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="text-muted-foreground leading-relaxed">
              Our team of real estate experts is crafting in-depth articles to help you navigate the Kenyan property market.
              Be the first to know when we publish — subscribe below.
            </p>
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md">
              <Input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1"
                required
              />
              <Button type="submit" disabled={isSubmitting} className="bg-primary hover:bg-primary/90 whitespace-nowrap">
                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Subscribing...</> : 'Notify Me'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Upcoming topics */}
        <div>
          <div className="flex items-center gap-2 mb-8">
            <Newspaper className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
              Topics We're Covering
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            {upcomingTopics.map((topic) => (
              <Card key={topic.title} className="border-border hover:shadow-md transition-shadow">
                <CardContent className="p-5 flex gap-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <topic.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">{topic.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{topic.desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
