import Link from 'next/link';
import Image from "next/image";
import { FaSquareXTwitter, FaSquareInstagram, FaSquareWhatsapp, FaSquareYoutube } from "react-icons/fa6";
import { FaFacebookSquare, FaRedditSquare } from "react-icons/fa";
import { AiFillTikTok } from "react-icons/ai";
import { MapPin, Phone, Mail } from 'lucide-react';

const socialLinks = [
  { name: 'Instagram', icon: FaSquareInstagram, href: 'https://www.instagram.com/reskrow_ke/' },
  { name: 'Facebook', icon: FaFacebookSquare, href: 'https://www.facebook.com/profile.php?id=61566406644387' },
  { name: 'X', icon: FaSquareXTwitter, href: 'https://x.com/Reskrow' },
  { name: 'TikTok', icon: AiFillTikTok, href: 'https://www.tiktok.com/@reskrow.ke' },
  { name: 'WhatsApp', icon: FaSquareWhatsapp, href: 'https://wa.me/254715666140' },
  { name: 'YouTube', icon: FaSquareYoutube, href: 'http://www.youtube.com/@Reskrow-KE' },
  { name: 'Reddit', icon: FaRedditSquare, href: 'https://www.reddit.com/user/reskrow/' },
]

const quickLinks = [
  { href: '/properties', label: 'All Properties' },
  { href: '/buy', label: 'Buy' },
  { href: '/rent', label: 'Rent' },
  { href: '/properties?type=land', label: 'Land & Plots' },
  { href: '/properties/create', label: 'List a Property' },
]

const serviceLinks = [
  { href: '/escrow', label: 'Escrow Services' },
  { href: '/pms', label: 'Property Management (PMS)' },
  { href: '/advertise', label: 'Advertise with Us' },
  { href: '/contact', label: 'Contact Us' },
]

const resourceLinks = [
  { href: '/about', label: 'About Reskrow' },
  { href: '/blog', label: 'Blog' },
  { href: '/faq', label: 'FAQ' },
]

const legalLinks = [
  { href: '/terms', label: 'Terms of Service' },
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/escrow-terms', label: 'Escrow Terms' },
  { href: '/disclaimer', label: 'Disclaimer' },
  { href: '/dispute-resolution', label: 'Dispute Resolution' },
]

export default function Footer() {
  return (
    <footer className="bg-primary dark:bg-slate-950 text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        {/* Main grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand */}
          <div className="lg:col-span-2 space-y-5">
            <Link href="/" className="inline-block">
              <Image
                src="/logo.png"
                alt="Reskrow"
                width={140}
                height={44}
                className="h-9 w-auto brightness-0 invert"
              />
            </Link>
            <p className="text-white/65 text-sm leading-relaxed max-w-xs">
              Kenya's trusted real estate marketplace. Buy, sell, and rent properties with confidence backed by our secure escrow service.
            </p>
            <div className="space-y-2 text-sm text-white/65">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-accent flex-shrink-0" />
                <span>Nairobi, Kenya</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-accent flex-shrink-0" />
                <a href="tel:+254715666140" className="hover:text-accent transition-colors">+254 715 666 140</a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-accent flex-shrink-0" />
                <a href="mailto:info@reskrow.com" className="hover:text-accent transition-colors">info@reskrow.com</a>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Properties</h4>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-white/65 hover:text-accent text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Services</h4>
            <ul className="space-y-2.5">
              {serviceLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-white/65 hover:text-accent text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
              {resourceLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-white/65 hover:text-accent text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Legal</h4>
            <ul className="space-y-2.5">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-white/65 hover:text-accent text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Social & bottom */}
        <div className="pt-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-white/50 text-sm order-2 md:order-1">
              &copy; {new Date().getFullYear()} Reskrow Real Estate. All rights reserved.
            </p>

            <div className="flex items-center gap-3 order-1 md:order-2">
              {socialLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.name}
                  className="text-white/50 hover:text-accent transition-colors"
                >
                  <link.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
