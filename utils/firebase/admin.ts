import { initializeApp, getApps, cert, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

/**
 * Initialise Firebase Admin defensively. If the server-side credentials are
 * missing (e.g. env vars not set on the deployment host), we log a clear
 * message instead of throwing at module load — which would otherwise turn
 * every API route that imports this file into an HTML 500 page and produce
 * "Unexpected token '<'" errors on the client.
 */
let app: App | null = null

try {
  if (getApps().length) {
    app = getApps()[0]
  } else if (
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  ) {
    app = initializeApp({
      credential: cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      }),
    })
  } else {
    console.error(
      "[firebase-admin] Missing credentials. Set FIREBASE_CLIENT_EMAIL, " +
        "FIREBASE_PRIVATE_KEY and NEXT_PUBLIC_FIREBASE_PROJECT_ID on this environment."
    )
  }
} catch (err) {
  console.error("[firebase-admin] Failed to initialise:", err)
}

export const serverConfig = {
  cookieName: process.env.AUTH_COOKIE_NAME!,
  cookieSignatureKeys: [
    process.env.AUTH_COOKIE_SIGNATURE_KEY_CURRENT!,
    process.env.AUTH_COOKIE_SIGNATURE_KEY_PREVIOUS!,
  ],
  cookieSerializeOptions: {
    path: "/",
    httpOnly: true,
    secure: process.env.USE_SECURE_COOKIES === "true",
    sameSite: "lax" as const,
    maxAge: 12 * 60 * 60 * 24,
  },
  serviceAccount: {
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n")!,
  },
}

// These will throw a clear error only when actually used without a valid app,
// caught by each route's try/catch — never at import time.
export const adminAuth: Auth = app ? getAuth(app) : (undefined as unknown as Auth)
export const adminDb: Firestore = app ? getFirestore(app) : (undefined as unknown as Firestore)
