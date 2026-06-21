import { Suspense } from 'react'
import { AuthForm } from '@/components/AuthForm'
import { LoadingSpinner } from "@/components/LoadingSpinner"
import Image from 'next/image'
import { Shield, Home, TrendingUp } from 'lucide-react'

const highlights = [
  { icon: Shield,     text: "Escrow-protected transactions — zero fraud" },
  { icon: Home,       text: "Thousands of verified property listings" },
  { icon: TrendingUp, text: "Kenya's fastest-growing real estate platform" },
]

export default function AuthPage() {
  return (
    /* h-screen + overflow-hidden = exact viewport, no page scroll */
    <div className="h-screen overflow-hidden grid lg:grid-cols-2">

      {/* ── Left: brand panel (desktop only) ───────────────────────── */}
      <div className="hidden lg:flex flex-col justify-between bg-primary dark:bg-[hsl(213,45%,7%)] p-10 relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/hero.png"
            alt="Reskrow property"
            fill
            className="object-cover opacity-20"
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(135deg, rgba(8,20,50,0.95) 0%, rgba(8,20,50,0.80) 100%)' }}
          />
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <Image
            src="/logo.png"
            alt="Reskrow"
            width={140}
            height={44}
            className="h-8 w-auto brightness-0 invert"
          />
        </div>

        {/* Copy */}
        <div className="relative z-10 space-y-6">
          <div>
            <h2
              className="text-3xl font-bold text-white mb-2"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              Your Dream Property
              <span className="block" style={{ color: 'hsl(43,65%,60%)' }}>Awaits You</span>
            </h2>
            <p className="text-white/65 text-sm leading-relaxed max-w-xs">
              Join thousands of Kenyans buying, selling, and renting property with complete confidence.
            </p>
          </div>
          <ul className="space-y-3">
            {highlights.map((h) => (
              <li key={h.text} className="flex items-center gap-3 text-white/80 text-sm">
                <div className="h-7 w-7 rounded-full bg-[hsl(43,65%,47%)]/20 border border-[hsl(43,65%,47%)]/30 flex items-center justify-center flex-shrink-0">
                  <h.icon className="h-3.5 w-3.5" style={{ color: 'hsl(43,65%,60%)' }} />
                </div>
                {h.text}
              </li>
            ))}
          </ul>
        </div>

        {/* Footer */}
        <p className="relative z-10 text-white/35 text-xs">
          &copy; {new Date().getFullYear()} Reskrow Real Estate
        </p>
      </div>

      {/* ── Right: form panel ───────────────────────────────────────── */}
      {/* flex-col + overflow-y-auto so the panel itself scrolls internally */}
      {/* my-auto on the inner div = centered when short, top-aligned when tall */}
      <div className="flex flex-col overflow-y-auto p-6 sm:p-8 bg-[hsl(213,20%,97%)] dark:bg-[hsl(213,42%,11%)]">
        <div className="w-full max-w-sm mx-auto my-auto">
          <Suspense fallback={
            <div className="flex justify-center py-12">
              <LoadingSpinner size={40} />
            </div>
          }>
            <AuthForm />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
