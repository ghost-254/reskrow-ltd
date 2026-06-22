import { adminAuth } from "@/utils/firebase/admin";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  // Always return JSON — never let this route fall through to an HTML error page.
  try {
    if (!adminAuth) {
      return NextResponse.json(
        { success: false, error: "Authentication service is not configured on the server." },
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
  } catch (error) {
    console.error("Error creating session cookie:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create session cookie" },
      { status: 500 }
    );
  }
}
