import "server-only"
import nodemailer from "nodemailer"

/**
 * Nodemailer transporter built from SMTP env vars.
 * Server-only — never import this into a client component.
 */
let cached: nodemailer.Transporter | null = null

export function getTransporter() {
  if (cached) return cached
  cached = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true", // true = 465, false = 587/STARTTLS
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  })
  return cached
}

export const FROM_NAME = process.env.SMTP_FROM_NAME || "Reskrow Real Estate"
export const FROM_EMAIL = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || ""
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || process.env.SMTP_USER || ""

export interface SendMailArgs {
  to: string | string[]
  subject: string
  html: string
  replyTo?: string
  text?: string
}

/** Low-level send. Throws if SMTP isn't configured. */
export async function sendMail({ to, subject, html, replyTo, text }: SendMailArgs) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    throw new Error("SMTP is not configured. Set SMTP_HOST / SMTP_USER / SMTP_PASSWORD in .env.local")
  }
  const transporter = getTransporter()
  return transporter.sendMail({
    from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
    to: Array.isArray(to) ? to.join(", ") : to,
    subject,
    html,
    text: text || html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
    replyTo,
  })
}
