import './globals.css'
import 'leaflet/dist/leaflet.css'
import { Playfair_Display, DM_Sans } from 'next/font/google'
import { Toaster } from "@/components/ui/toaster"
import { ShellLayout } from '@/components/ShellLayout'
import { CookieConsent } from '@/components/CookieConsent'
import { Providers } from './providers'
import { Metadata } from 'next'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Reskrow — Secure Real Estate Marketplace',
    template: '%s | Reskrow Real Estate',
  },
  description: 'Buy, sell, and rent properties with confidence. Reskrow holds funds in secure escrow until your transaction is complete — eliminating fraud.',
  keywords: ['real estate', 'property', 'Kenya', 'buy property', 'rent property', 'escrow', 'secure transactions', 'Nairobi'],
  openGraph: {
    title: 'Reskrow — Secure Real Estate Marketplace',
    description: "Buy, sell, and rent properties with confidence using Reskrow's escrow-protected transactions.",
    type: 'website',
    locale: 'en_KE',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossOrigin=""
        />
      </head>
      <body
        className={`${playfair.variable} ${dmSans.variable}`}
        style={{ fontFamily: 'var(--font-dm-sans), system-ui, sans-serif' }}
      >
        <Providers>
          <div className="flex flex-col min-h-screen">
            <ShellLayout>{children}</ShellLayout>
          </div>
          <Toaster />
          <CookieConsent />
        </Providers>
      </body>
    </html>
  )
}
