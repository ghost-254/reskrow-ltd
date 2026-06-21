'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from './ui/button'
import { UserNav } from './UserNav'
import { ThemeSwitcher } from './ThemeSwitcher'
import { auth } from '@/utils/firebase/config'
import { useAuthState } from 'react-firebase-hooks/auth'
import { ChevronDown, Building2, Home, Factory, TreePine, Shield } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MobileMenu } from './MobileMenu'
import { cn } from '@/lib/utils'

const propertyLinks = [
  { href: '/properties', label: 'All Properties', icon: Building2, desc: 'Browse all listings' },
  { href: '/properties?type=residential', label: 'Residential', icon: Home, desc: 'Houses & apartments' },
  { href: '/properties?type=commercial', label: 'Commercial', icon: Building2, desc: 'Offices & retail' },
  { href: '/properties?type=industrial', label: 'Industrial', icon: Factory, desc: 'Warehouses & plants' },
  { href: '/properties?type=land', label: 'Raw Land', icon: TreePine, desc: 'Plots & acreage' },
]

export default function Header() {
  const [user, loading] = useAuthState(auth)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        scrolled
          ? 'bg-white/95 dark:bg-slate-950/95 backdrop-blur-md shadow-sm border-b border-border'
          : 'bg-white dark:bg-slate-950 border-b border-border'
      )}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-18">
          {/* Logo */}
          <Link href="/" className="flex items-center flex-shrink-0">
            <Image
              src="/logo.png"
              alt="Reskrow"
              width={130}
              height={40}
              className="h-8 w-auto dark:brightness-0 dark:invert"
              priority
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-foreground hover:text-primary rounded-md hover:bg-muted transition-colors outline-none">
                Properties <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56 p-2">
                {propertyLinks.map((item) => (
                  <DropdownMenuItem key={item.href} asChild>
                    <Link href={item.href} className="flex items-start gap-3 p-2 rounded-md cursor-pointer">
                      <item.icon className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                      </div>
                    </Link>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/properties/create" className="flex items-center gap-2 p-2 text-primary font-medium cursor-pointer">
                    + List your property
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Link href="/rent" className="px-3 py-2 text-sm font-medium text-foreground hover:text-primary rounded-md hover:bg-muted transition-colors">
              Rent
            </Link>
            <Link href="/buy" className="px-3 py-2 text-sm font-medium text-foreground hover:text-primary rounded-md hover:bg-muted transition-colors">
              Buy
            </Link>
            <Link href="/escrow" className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-foreground hover:text-primary rounded-md hover:bg-muted transition-colors">
              <Shield className="h-3.5 w-3.5" />
              Escrow
            </Link>
            <Link href="/pms" className="px-3 py-2 text-sm font-medium text-foreground hover:text-primary rounded-md hover:bg-muted transition-colors">
              PMS
            </Link>
            <Link href="/contact" className="px-3 py-2 text-sm font-medium text-foreground hover:text-primary rounded-md hover:bg-muted transition-colors">
              Contact
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {!loading && (user ? (
              <>
                <Button
                  asChild
                  size="sm"
                  className="hidden sm:flex bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium"
                >
                  <Link href="/properties/create">+ List Property</Link>
                </Button>
                <UserNav user={user} />
              </>
            ) : (
              <Button
                asChild
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Link href="/auth">Sign In</Link>
              </Button>
            ))}
            <ThemeSwitcher />
            <div className="md:hidden">
              <MobileMenu />
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
