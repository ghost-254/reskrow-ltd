//utils/firebase/auth.ts

export async function setSessionCookie(idToken: string) {
  let response: Response
  try {
    response = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    })
  } catch {
    throw new Error("Could not reach the server. Check your connection and try again.")
  }

  // The endpoint may return an HTML error page (e.g. if the server is
  // misconfigured). Guard against parsing that as JSON so the user sees a
  // clear message instead of "Unexpected token '<'".
  const contentType = response.headers.get("content-type") || ""
  const isJson = contentType.includes("application/json")

  if (!response.ok) {
    let message = "We couldn't sign you in right now. Please try again shortly."
    if (isJson) {
      try {
        const data = await response.json()
        if (data?.error) message = data.error
      } catch {
        /* ignore */
      }
    }
    throw new Error(message)
  }

  if (isJson) {
    return response.json().catch(() => ({ success: true }))
  }
  return { success: true }
}
