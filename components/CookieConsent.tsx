"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Cookie, X } from "lucide-react"
import { Button } from "@/components/ui/button"

const STORAGE_KEY = "reskrow-cookie-consent"

type Consent = "accepted" | "essential" | null

export function CookieConsent() {
  const [visible, setVisible] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Show only if no choice has been recorded yet
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (!stored) {
        // Small delay so it animates in after the page settles
        const t = setTimeout(() => setVisible(true), 800)
        return () => clearTimeout(t)
      }
    } catch {
      /* localStorage unavailable — don't block the page */
    }
  }, [])

  const record = (choice: Consent) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice, at: new Date().toISOString() }))
    } catch {
      /* ignore */
    }
    setVisible(false)
  }

  if (!mounted) return null

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-[70] px-4 pb-4 sm:px-6 transition-all duration-500 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0 pointer-events-none"
      }`}
    >
      <div className="mx-auto max-w-4xl rounded-2xl border border-border bg-white dark:bg-[hsl(213,50%,11%)] shadow-2xl overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 sm:p-6">
          {/* Icon + text */}
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Cookie className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground mb-0.5">We value your privacy</p>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                We use cookies to keep you signed in, remember your preferences, and improve your experience.
                Read our{" "}
                <Link href="/privacy" className="text-primary font-medium hover:underline">
                  Privacy Policy
                </Link>{" "}
                to learn more.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => record("essential")}
              className="flex-1 sm:flex-none border-border text-foreground hover:bg-muted text-xs sm:text-sm"
            >
              Essential only
            </Button>
            <Button
              size="sm"
              onClick={() => record("accepted")}
              className="flex-1 sm:flex-none bg-primary hover:bg-primary/90 text-white text-xs sm:text-sm"
            >
              Accept all
            </Button>
            <button
              onClick={() => record("essential")}
              aria-label="Dismiss"
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
