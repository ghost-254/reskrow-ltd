'use client'

import { usePathname } from 'next/navigation'
import Header from './Header'
import Footer from './Footer'

// Routes where the global header + footer should NOT render
const SHELL_EXCLUDED = ['/auth']

export function ShellLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const hideShell = SHELL_EXCLUDED.some((route) => pathname.startsWith(route))

  if (hideShell) {
    return <>{children}</>
  }

  return (
    <>
      <Header />
      <main className="flex-grow">{children}</main>
      <Footer />
    </>
  )
}
