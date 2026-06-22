//app/api/validate-session/route.ts

import { adminAuth } from "@/utils/firebase/admin";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    if (!adminAuth) {
      return NextResponse.json(
        { valid: false, error: "Auth service not configured" },
        { status: 503 }
      );
    }

    const { token } = await req.json();

    if (!token) {
      return NextResponse.json(
        { valid: false, error: "Token missing" },
        { status: 400 }
      );
    }

    await adminAuth.verifySessionCookie(token, true);

    return NextResponse.json({ valid: true });
  } catch (error: any) {
    console.error("Error verifying token:", error);
    return NextResponse.json(
      { valid: false, error: error.message },
      { status: 401 }
    );
  }
}
