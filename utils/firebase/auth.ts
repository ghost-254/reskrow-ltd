// utils/firebase/auth.ts
import type { User } from "firebase/auth"

/**
 * Lightweight, client-readable marker cookie used ONLY by the proxy to gate
 * protected routes (a UX concern). Real authorization is always enforced by
 * Firebase auth + Firestore Security Rules on every operation.
 */
const AUTH_MARKER = "reskrow-auth"

function setCookie(name: string, value: string, days: number) {
  if (typeof document === "undefined") return
  const expires = new Date(Date.now() + days * 864e5).toUTCString()
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${name}=${value}; expires=${expires}; path=/; SameSite=Lax${secure}`
}

function deleteCookie(name: string) {
  if (typeof document === "undefined") return
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
}

/**
 * Establish a session after a successful Firebase sign-in.
 *
 * This NEVER throws — the user is already authenticated client-side by the time
 * this runs, so a failure of the optional server session cookie must not block
 * or error the sign-in. We:
 *   1. set the client marker cookie immediately (so the proxy lets them through), then
 *   2. best-effort mint the httpOnly server session cookie for true server-side auth.
 */
export async function establishSession(user: User): Promise<void> {
  // 1. Immediate client-side marker — always works.
  setCookie(AUTH_MARKER, "1", 5)

  // 2. Best-effort server session cookie. Ignore all failures.
  try {
    const idToken = await user.getIdToken()
    await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    })
  } catch {
    /* server session optional — client auth already established */
  }
}

/** Clear both the marker cookie and the server session. Never throws. */
export async function clearSession(): Promise<void> {
  deleteCookie(AUTH_MARKER)
  try {
    await fetch("/api/auth/logout", { method: "POST" })
  } catch {
    /* ignore */
  }
}

/** @deprecated kept for backward-compat; prefer establishSession(). Never throws. */
export async function setSessionCookie(idToken: string) {
  setCookie(AUTH_MARKER, "1", 5)
  try {
    await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    })
  } catch {
    /* ignore */
  }
  return { success: true }
}
