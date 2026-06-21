'use client'

import React from "react"
import { Phone, Mail, MessageSquare, MessageCircle } from 'lucide-react'
import Image from "next/image"
import { Button } from "@/components/ui/button"

const contacts = [
  {
    icon: Phone,
    title: "Call Us",
    info: "+254 208 000664",
    action: () => window.open("tel:+254208000664", "_blank", "noopener,noreferrer"),
    buttonText: "Call Now",
    color: "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp",
    info: "+254 715 666 140",
    action: () => window.open("https://wa.me/254715666140", "_blank", "noopener,noreferrer"),
    buttonText: "Chat on WhatsApp",
    color: "bg-green-50 dark:bg-green-950/40 text-green-600 dark:text-green-400",
  },
  {
    icon: Mail,
    title: "Email Us",
    info: "info@reskrow.com",
    action: () => window.open("mailto:info@reskrow.com", "_blank", "noopener,noreferrer"),
    buttonText: "Send Email",
    color: "bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400",
  },
  {
    icon: MessageSquare,
    title: "Advertising",
    info: "adverts@reskrow.com",
    action: () => window.open("mailto:adverts@reskrow.com", "_blank", "noopener,noreferrer"),
    buttonText: "Advertise with Us",
    color: "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400",
  },
]

const ContactSection = () => {
  return (
    <section id="contact-us" className="py-20 bg-[hsl(213,20%,97%)] dark:bg-[hsl(213,40%,10%)]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          {/* Left */}
          <div>
            <p className="text-accent font-semibold text-sm uppercase tracking-widest mb-3">Contact Us</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4" style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
              We're Here to Help
            </h2>
            <p className="text-muted-foreground mb-10 leading-relaxed max-w-md">
              Whether you have a question about a listing, need help with escrow, or want to list a property — our team is always ready to assist you.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {contacts.map((c) => (
                <div key={c.title} className="bg-card border border-border rounded-2xl p-5 hover:shadow-md transition-shadow">
                  <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl mb-3 ${c.color}`}>
                    <c.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-foreground text-sm mb-0.5">{c.title}</h3>
                  <p className="text-muted-foreground text-xs mb-4">{c.info}</p>
                  <Button
                    onClick={c.action}
                    size="sm"
                    variant="outline"
                    className="w-full text-xs"
                  >
                    {c.buttonText}
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Right */}
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-xl">
            <Image
              src="/contact.jpg"
              alt="Contact Reskrow"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default ContactSection
