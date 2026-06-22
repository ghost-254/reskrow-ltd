import { NextResponse } from "next/server"
import {
  sendContactEmails,
  sendWelcomeEmail,
  sendListingEmails,
  sendEscrowRequestEmails,
  sendEscrowAgreedEmails,
  sendSubscriptionEmail,
} from "@/lib/email/emails"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * Single dispatcher for all transactional emails.
 * POST { type, data }
 *
 * Emails never block the user flow — callers should fire-and-forget and
 * ignore failures. This route returns 200 even on SMTP errors (logged
 * server-side) so a mail outage doesn't break the action that triggered it.
 */
export async function POST(request: Request) {
  let payload: { type?: string; data?: any }
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 })
  }

  const { type, data } = payload
  if (!type) return NextResponse.json({ ok: false, error: "Missing type" }, { status: 400 })

  try {
    switch (type) {
      case "contact":
        requireFields(data, ["name", "email", "subject", "message"])
        await sendContactEmails(data)
        break
      case "welcome":
        requireFields(data, ["name", "email"])
        await sendWelcomeEmail(data)
        break
      case "listing_created":
        requireFields(data, ["ownerName", "ownerEmail", "title"])
        await sendListingEmails(data)
        break
      case "escrow_request":
        requireFields(data, ["buyerName", "buyerEmail", "propertyTitle"])
        await sendEscrowRequestEmails(data)
        break
      case "escrow_agreed":
        requireFields(data, ["buyerEmail", "propertyTitle"])
        await sendEscrowAgreedEmails(data)
        break
      case "subscription":
        requireFields(data, ["email"])
        await sendSubscriptionEmail(data)
        break
      default:
        return NextResponse.json({ ok: false, error: `Unknown type: ${type}` }, { status: 400 })
    }
    return NextResponse.json({ ok: true })
  } catch (err: any) {
    // Log but don't fail the caller's flow — email is best-effort.
    console.error(`[email:${type}]`, err?.message || err)
    return NextResponse.json({ ok: false, error: "Email could not be sent" }, { status: 200 })
  }
}

function requireFields(data: any, fields: string[]) {
  if (!data) throw new Error("Missing data")
  for (const f of fields) {
    if (!data[f]) throw new Error(`Missing field: ${f}`)
  }
}
