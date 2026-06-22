import { adminAuth } from "@/utils/firebase/admin";
import { NextResponse } from "next/server";

// firebase-admin needs the Node.js runtime — it cannot run on the Edge runtime.
// Forcing it here prevents the HTML 500 you get if the route is bundled for Edge.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  // Always return JSON — never fall through to an HTML error page.
  try {
    if (!adminAuth) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Auth service not configured on the server. Check FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY env vars.",
        },
        { status: 503 }
      );
    }

    const { idToken } = await request.json();
    if (!idToken) {
      return NextResponse.json({ success: false, error: "Missing token" }, { status: 400 });
    }

    await adminAuth.verifyIdToken(idToken);

    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
    const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });

    const response = NextResponse.json({ success: true });
    response.cookies.set("session", sessionCookie, {
      maxAge: expiresIn / 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });
    return response;
  } catch (error: any) {
    // Surface the real cause (code + message) so it's visible in the Network tab
    // and Vercel logs — these routes are not user-facing secrets.
    const code = error?.code || error?.errorInfo?.code || "unknown";
    const message = error?.message || "Failed to create session cookie";
    console.error("[/api/auth/session] error:", code, message);
    return NextResponse.json(
      { success: false, error: message, code },
      { status: 500 }
    );
  }
}
