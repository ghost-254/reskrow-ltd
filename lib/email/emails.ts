import "server-only"
import { sendMail, ADMIN_EMAIL } from "./mailer"
import { renderEmail } from "./template"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://reskrow.com"
const money = (n: number | string) => `KSh ${Number(n || 0).toLocaleString()}`

/* ══════════════════════════════════════════════════════════════════════════
   1. CONTACT FORM
   ══════════════════════════════════════════════════════════════════════════ */
export async function sendContactEmails(d: {
  name: string; email: string; subject: string; message: string
}) {
  // → Admin notification
  const adminHtml = renderEmail({
    preheader: `New contact message from ${d.name}`,
    heading: "New Contact Enquiry",
    intro: "Someone reached out through the Reskrow contact form.",
    details: [
      { label: "Name", value: d.name },
      { label: "Email", value: d.email },
      { label: "Subject", value: d.subject },
    ],
    bodyHtml: `<p style="margin:0 0 6px;font-weight:600;color:#1a3a5c;">Message</p><p style="margin:0;white-space:pre-line;">${escapeHtml(d.message)}</p>`,
    footerNote: "Reply directly to this email to respond to the sender.",
  })

  // → Sender confirmation
  const userHtml = renderEmail({
    preheader: "We've received your message",
    heading: `Thanks for reaching out, ${d.name.split(" ")[0]}!`,
    intro: "We've received your message and a member of our team will get back to you within 24 hours.",
    details: [
      { label: "Subject", value: d.subject },
    ],
    bodyHtml: `<p style="margin:0 0 6px;font-weight:600;color:#1a3a5c;">Your message</p><p style="margin:0;white-space:pre-line;color:#5b6776;">${escapeHtml(d.message)}</p>`,
    cta: { label: "Browse Properties", url: `${BASE_URL}/properties` },
    footerNote: "If this wasn't you, you can safely ignore this email.",
  })

  await Promise.all([
    ADMIN_EMAIL && sendMail({ to: ADMIN_EMAIL, subject: `New enquiry: ${d.subject}`, html: adminHtml, replyTo: d.email }),
    sendMail({ to: d.email, subject: "We've received your message — Reskrow", html: userHtml }),
  ])
}

/* ══════════════════════════════════════════════════════════════════════════
   2. WELCOME (on signup)
   ══════════════════════════════════════════════════════════════════════════ */
export async function sendWelcomeEmail(d: { name: string; email: string }) {
  const html = renderEmail({
    preheader: "Welcome to Reskrow",
    heading: `Welcome to Reskrow, ${d.name.split(" ")[0]}! 🎉`,
    intro: "Your account is ready. Reskrow is Kenya's secure real estate marketplace — every transaction is protected by escrow, so you never have to worry about fraud.",
    bodyHtml: `
      <ul style="margin:0 0 8px;padding-left:18px;color:#5b6776;">
        <li style="margin-bottom:6px;">Browse verified properties and land across Kenya</li>
        <li style="margin-bottom:6px;">Message sellers directly and securely in-app</li>
        <li style="margin-bottom:6px;">Buy with escrow protection — funds released only on delivery</li>
        <li>List your own property in minutes</li>
      </ul>`,
    cta: { label: "Explore Properties", url: `${BASE_URL}/properties` },
    footerNote: "Need help getting started? Just reply to this email.",
  })
  await sendMail({ to: d.email, subject: "Welcome to Reskrow Real Estate 🏡", html })
}

/* ══════════════════════════════════════════════════════════════════════════
   3. LISTING CREATED
   ══════════════════════════════════════════════════════════════════════════ */
export async function sendListingEmails(d: {
  ownerName: string; ownerEmail: string; title: string; price: number | string; type: string; listingId?: string
}) {
  const link = d.listingId ? `${BASE_URL}/properties/${d.listingId}` : `${BASE_URL}/properties`

  const userHtml = renderEmail({
    preheader: "Your listing is live",
    heading: "Your listing is now live! 🚀",
    intro: `Great news, ${d.ownerName.split(" ")[0]} — your ${d.type} listing has been published and is now visible to thousands of buyers and renters on Reskrow.`,
    details: [
      { label: "Listing", value: d.title },
      { label: "Price", value: money(d.price) },
      { label: "Category", value: d.type },
    ],
    cta: { label: "View Your Listing", url: link },
    footerNote: "Buyers can now message you and request to purchase via escrow. You'll be notified by email for each enquiry.",
  })

  const adminHtml = renderEmail({
    preheader: "New listing published",
    heading: "New Listing Published",
    details: [
      { label: "Title", value: d.title },
      { label: "Category", value: d.type },
      { label: "Price", value: money(d.price) },
      { label: "Listed by", value: `${d.ownerName} (${d.ownerEmail})` },
    ],
    cta: { label: "Review Listing", url: link },
  })

  await Promise.all([
    sendMail({ to: d.ownerEmail, subject: "Your Reskrow listing is live 🎉", html: userHtml }),
    ADMIN_EMAIL && sendMail({ to: ADMIN_EMAIL, subject: `New listing: ${d.title}`, html: adminHtml }),
  ])
}

/* ══════════════════════════════════════════════════════════════════════════
   4. ESCROW REQUEST (buyer → seller)
   ══════════════════════════════════════════════════════════════════════════ */
export async function sendEscrowRequestEmails(d: {
  buyerName: string; buyerEmail: string; sellerName: string; sellerEmail?: string
  propertyTitle: string; price: number; escrowFee: number; total: number
}) {
  // → Seller
  const sellerHtml = renderEmail({
    preheader: `${d.buyerName} wants to buy via escrow`,
    heading: "You have a new escrow purchase request 🛡️",
    intro: `${d.buyerName} wants to purchase your property through Reskrow's secure escrow service. Review the request and respond from your dashboard.`,
    details: [
      { label: "Property", value: d.propertyTitle },
      { label: "Buyer", value: `${d.buyerName} (${d.buyerEmail})` },
      { label: "Offer price", value: money(d.price) },
    ],
    cta: { label: "Review Request", url: `${BASE_URL}/profile/my-listings` },
    footerNote: "Once you agree, Reskrow holds the buyer's funds securely and guides you both through the transfer.",
  })

  // → Buyer confirmation
  const buyerHtml = renderEmail({
    preheader: "Your escrow request was sent",
    heading: "Your escrow request has been sent 🛡️",
    intro: `We've sent your purchase request to ${d.sellerName}. You'll be notified as soon as they respond. Your funds are only ever moved into escrow once both parties agree.`,
    details: [
      { label: "Property", value: d.propertyTitle },
      { label: "Property price", value: money(d.price) },
      { label: "Escrow fee (2.5%)", value: money(d.escrowFee) },
      { label: "Total payable", value: money(d.total) },
    ],
    footerNote: "No payment is taken yet. We'll guide you through secure payment once the seller agrees.",
  })

  await Promise.all([
    d.sellerEmail && sendMail({ to: d.sellerEmail, subject: "New escrow purchase request — Reskrow", html: sellerHtml, replyTo: d.buyerEmail }),
    sendMail({ to: d.buyerEmail, subject: "Your escrow request was sent — Reskrow", html: buyerHtml }),
    ADMIN_EMAIL && sendMail({ to: ADMIN_EMAIL, subject: `Escrow request: ${d.propertyTitle}`, html: sellerHtml }),
  ])
}

/* ══════════════════════════════════════════════════════════════════════════
   5. ESCROW AGREED (seller accepted → buyer)
   ══════════════════════════════════════════════════════════════════════════ */
export async function sendEscrowAgreedEmails(d: {
  buyerName: string; buyerEmail: string; sellerName: string; propertyTitle: string
}) {
  const buyerHtml = renderEmail({
    preheader: "The seller agreed to escrow",
    heading: "Good news — the seller accepted! ✅",
    intro: `${d.sellerName} has agreed to proceed with your purchase of "${d.propertyTitle}" through Reskrow Escrow. Our team will now reach out with secure payment and transfer instructions.`,
    details: [{ label: "Property", value: d.propertyTitle }],
    cta: { label: "View in Messages", url: `${BASE_URL}/messages` },
    footerNote: "Your funds will be held safely in escrow and released to the seller only once you confirm delivery.",
  })
  await Promise.all([
    sendMail({ to: d.buyerEmail, subject: "The seller accepted your escrow request 🎉", html: buyerHtml }),
    ADMIN_EMAIL && sendMail({ to: ADMIN_EMAIL, subject: `Escrow agreed: ${d.propertyTitle}`, html: buyerHtml }),
  ])
}

/* ══════════════════════════════════════════════════════════════════════════
   6. NEWSLETTER SUBSCRIPTION
   ══════════════════════════════════════════════════════════════════════════ */
export async function sendSubscriptionEmail(d: { email: string }) {
  const html = renderEmail({
    preheader: "You're subscribed",
    heading: "You're on the list! 📬",
    intro: "Thanks for subscribing to the Reskrow blog. We'll send you the latest market insights, buying & selling tips, and new property highlights across Kenya.",
    cta: { label: "Read the Blog", url: `${BASE_URL}/blog` },
    footerNote: "You can unsubscribe at any time.",
  })
  await Promise.all([
    sendMail({ to: d.email, subject: "You're subscribed to Reskrow 📬", html }),
    ADMIN_EMAIL && sendMail({ to: ADMIN_EMAIL, subject: `New blog subscriber: ${d.email}`, html: renderEmail({ heading: "New Subscriber", details: [{ label: "Email", value: d.email }] }) }),
  ])
}

/* ── helpers ── */
function escapeHtml(s: string) {
  return (s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}
