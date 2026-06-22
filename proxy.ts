import { NextRequest, NextResponse } from "next/server";

/**
 * Next.js 16 proxy (formerly "middleware").
 *
 * Public browsing (/properties, /buy, /rent, listing details) stays open to
 * everyone — this is a public marketplace. Only genuinely private routes are
 * gated, and the gate is a simple session-cookie PRESENCE check.
 *
 * We deliberately do NOT verify the Firebase session cookie here:
 *   - The proxy runs on the Edge runtime, where firebase-admin can't run.
 *   - Self-fetching an API route from the proxy is slow and unreliable on
 *     serverless hosts, and was causing protected pages to bounce users.
 * Real authorization is enforced by Firestore Security Rules and the
 * client-side Firebase auth state on each protected page.
 */
const protectedPaths = [
  "/profile",
  "/messages",
  "/settings",
  "/properties/create",
  "/properties/edit",
];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isProtected = protectedPaths.some((route) => pathname.startsWith(route));
  if (!isProtected) return NextResponse.next();

  // Accept either the httpOnly server session cookie OR the lightweight
  // client auth marker. Real authorization is enforced by Firestore rules.
  const hasSession =
    Boolean(req.cookies.get("session")?.value) ||
    Boolean(req.cookies.get("reskrow-auth")?.value);
  if (!hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = "/auth";
    url.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/profile/:path*",
    "/messages/:path*",
    "/settings/:path*",
    "/properties/create",
    "/properties/edit/:path*",
  ],
};
