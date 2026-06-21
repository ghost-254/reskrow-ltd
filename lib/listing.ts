/**
 * Single source of truth for listing-type display across the entire app.
 * The database has inconsistent values ("For Rent", "rent", "For Sale", "sale", etc.)
 * so every badge MUST be derived through getListingBadge() to stay uniform.
 */

export interface ListingBadge {
  label: string
  className: string
}

export function getListingBadge(raw?: string): ListingBadge {
  const v = (raw || "").toLowerCase().trim()

  if (v.includes("sale") || v.includes("sell") || v === "buy") {
    return { label: "For Sale", className: "bg-primary text-white" }
  }
  if (v.includes("rent")) {
    return { label: "For Rent", className: "bg-[hsl(43,65%,47%)] text-white" }
  }
  if (v.includes("lease")) {
    return { label: "For Lease", className: "bg-blue-600 text-white" }
  }
  if (v.includes("land") || v.includes("plot")) {
    return { label: "Land", className: "bg-green-600 text-white" }
  }
  // Sensible fallback — never show a raw/ugly value
  return { label: "For Sale", className: "bg-primary text-white" }
}

/** Map a status string to a small status badge (Active / Sold / Pending). */
export function getStatusBadge(status?: string): ListingBadge | null {
  const v = (status || "").toLowerCase().trim()
  if (v === "sold") return { label: "Sold", className: "bg-red-600 text-white" }
  if (v === "pending") return { label: "Pending", className: "bg-amber-500 text-white" }
  return null // active = no badge clutter
}

/** Consistent KSh currency formatting everywhere. */
export function formatKsh(amount?: number | string): string {
  const n = typeof amount === "string" ? Number(amount) : amount
  return `KSh ${(n || 0).toLocaleString()}`
}
