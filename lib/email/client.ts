/**
 * Client-side helper to trigger a transactional email.
 * Fire-and-forget: never throws, never blocks the user's action.
 */
export function notifyEmail(type: string, data: Record<string, any>) {
  try {
    fetch("/api/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, data }),
      keepalive: true,
    }).catch(() => {})
  } catch {
    /* ignore — email is best-effort */
  }
}
