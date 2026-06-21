"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SignUpForm } from "@/components/SignUpForm";
import { SignInForm } from "@/components/SignInForm";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { auth } from "@/utils/firebase/config";
import { onAuthStateChanged } from "firebase/auth";
import Image from "next/image";

export function AuthForm() {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const idToken = await user.getIdToken();
        await fetch("/api/auth/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
        });
        router.push("/");
      } else {
        try {
          await fetch("/api/auth/logout", { method: "POST" });
        } catch {
          // ignore
        }
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <LoadingSpinner size={40} />
      </div>
    );
  }

  const error = searchParams.get("error");
  const tab = searchParams.get("tab") || "signin";

  return (
    <div className="w-full">
      {/* Logo on mobile (hidden on desktop where the left panel shows it) */}
      <div className="lg:hidden flex justify-center mb-6">
        <Image
          src="/logo.png"
          alt="Reskrow"
          width={120}
          height={38}
          className="h-8 w-auto dark:brightness-0 dark:invert"
        />
      </div>

      <div className="bg-white dark:bg-[hsl(213,50%,11%)] rounded-2xl shadow-lg border border-border p-6">
        {/* Header */}
        <div className="text-center mb-5">
          <h1 className="text-xl font-bold text-foreground">Welcome to Reskrow</h1>
          <p className="text-sm text-muted-foreground mt-1">Sign in or create your account</p>
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive/40 text-destructive text-sm px-3 py-2 rounded-lg mb-4" role="alert">
            {error}
          </div>
        )}

        <Tabs defaultValue={tab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>
          <TabsContent value="signin">
            <SignInForm />
          </TabsContent>
          <TabsContent value="signup">
            <SignUpForm />
          </TabsContent>
        </Tabs>

        <p className="text-xs text-muted-foreground text-center mt-4">
          By continuing, you agree to our{" "}
          <a href="/terms" className="text-primary hover:underline">Terms</a>{" "}
          and{" "}
          <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a>.
        </p>
      </div>
    </div>
  );
}
