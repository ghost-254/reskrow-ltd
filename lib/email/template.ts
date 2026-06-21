/**
 * Professional, email-client-safe HTML template for all Reskrow emails.
 * Uses table layout + inline styles for maximum compatibility (Gmail, Outlook, Apple Mail).
 */

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://reskrow.com"

const COLORS = {
  navy: "#1a3a5c",
  navyDark: "#0b1b37",
  gold: "#c49a2d",
  text: "#1a2536",
  muted: "#5b6776",
  border: "#e2e8f0",
  bg: "#f4f6f9",
}

const SOCIALS = [
  { name: "Instagram", url: "https://www.instagram.com/reskrow_ke/" },
  { name: "Facebook", url: "https://www.facebook.com/profile.php?id=61566406644387" },
  { name: "X", url: "https://x.com/Reskrow" },
  { name: "TikTok", url: "https://www.tiktok.com/@reskrow.ke" },
  { name: "WhatsApp", url: "https://wa.me/254715666140" },
  { name: "YouTube", url: "http://www.youtube.com/@Reskrow-KE" },
]

export interface EmailOptions {
  preheader?: string
  heading: string
  intro?: string
  /** Raw HTML for the main body (already escaped/trusted). */
  bodyHtml?: string
  /** Optional key→value detail rows rendered as a clean table. */
  details?: { label: string; value: string }[]
  cta?: { label: string; url: string }
  footerNote?: string
}

function detailRows(details: { label: string; value: string }[]) {
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:8px 0 20px;">
      ${details
        .map(
          (d, i) => `
        <tr>
          <td style="padding:12px 16px;background:${i % 2 === 0 ? "#f8fafc" : "#ffffff"};border:1px solid ${COLORS.border};font-size:13px;color:${COLORS.muted};width:40%;font-family:Arial,Helvetica,sans-serif;">${d.label}</td>
          <td style="padding:12px 16px;background:${i % 2 === 0 ? "#f8fafc" : "#ffffff"};border:1px solid ${COLORS.border};font-size:14px;color:${COLORS.text};font-weight:600;font-family:Arial,Helvetica,sans-serif;">${d.value}</td>
        </tr>`
        )
        .join("")}
    </table>`
}

export function renderEmail(opts: EmailOptions): string {
  const { preheader, heading, intro, bodyHtml, details, cta, footerNote } = opts

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${heading}</title>
</head>
<body style="margin:0;padding:0;background:${COLORS.bg};-webkit-font-smoothing:antialiased;">
  ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>` : ""}

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.bg};padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(11,27,55,0.06);">

          <!-- Header -->
          <tr>
            <td align="center" style="background:#ffffff;padding:28px 0 18px;border-bottom:3px solid ${COLORS.gold};">
              <a href="${BASE_URL}" style="text-decoration:none;">
                <img src="${BASE_URL}/logo.png" alt="Reskrow Real Estate" width="150" style="display:block;height:auto;max-width:150px;" />
              </a>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 40px 28px;">
              <h1 style="margin:0 0 14px;font-size:22px;line-height:1.3;color:${COLORS.navy};font-family:Georgia,'Times New Roman',serif;font-weight:700;">${heading}</h1>
              ${intro ? `<p style="margin:0 0 18px;font-size:15px;line-height:1.7;color:${COLORS.muted};font-family:Arial,Helvetica,sans-serif;">${intro}</p>` : ""}
              ${bodyHtml ? `<div style="font-size:15px;line-height:1.7;color:${COLORS.text};font-family:Arial,Helvetica,sans-serif;">${bodyHtml}</div>` : ""}
              ${details && details.length ? detailRows(details) : ""}
              ${
                cta
                  ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 4px;">
                      <tr>
                        <td align="center" style="border-radius:8px;background:${COLORS.navy};">
                          <a href="${cta.url}" style="display:inline-block;padding:13px 28px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;font-family:Arial,Helvetica,sans-serif;">${cta.label}</a>
                        </td>
                      </tr>
                    </table>`
                  : ""
              }
              ${footerNote ? `<p style="margin:22px 0 0;font-size:13px;line-height:1.6;color:${COLORS.muted};font-family:Arial,Helvetica,sans-serif;">${footerNote}</p>` : ""}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:${COLORS.navy};padding:28px 40px;">
              <p style="margin:0 0 6px;font-size:16px;font-weight:700;color:#ffffff;font-family:Georgia,serif;">Reskrow Real Estate</p>
              <p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:rgba(255,255,255,0.6);font-family:Arial,Helvetica,sans-serif;">
                Kenya's trusted, escrow-protected property marketplace.
              </p>

              <!-- Social links -->
              <p style="margin:0 0 16px;font-size:13px;font-family:Arial,Helvetica,sans-serif;">
                ${SOCIALS.map(
                  (s) =>
                    `<a href="${s.url}" style="color:${COLORS.gold};text-decoration:none;font-weight:600;margin-right:14px;">${s.name}</a>`
                ).join("")}
              </p>

              <!-- Contact -->
              <p style="margin:0 0 4px;font-size:12px;color:rgba(255,255,255,0.55);font-family:Arial,Helvetica,sans-serif;">
                📍 Nairobi, Kenya &nbsp;·&nbsp; ✉️ <a href="mailto:info@reskrow.com" style="color:rgba(255,255,255,0.7);text-decoration:none;">info@reskrow.com</a> &nbsp;·&nbsp; 📞 +254 715 666 140
              </p>
              <p style="margin:12px 0 0;font-size:11px;color:rgba(255,255,255,0.4);font-family:Arial,Helvetica,sans-serif;">
                © ${new Date().getFullYear()} Reskrow Real Estate. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}
