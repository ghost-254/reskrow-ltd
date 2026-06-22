"use client"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { auth } from '@/utils/firebase/config';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { establishSession } from '@/utils/firebase/auth';

function friendlyAuthError(code?: string): string | null {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password."
    case "auth/invalid-email":
      return "That email address doesn't look right."
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again."
    case "auth/user-disabled":
      return "This account has been disabled."
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again."
    default:
      return null
  }
}

export function SignInForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      // Establish session (best-effort, never throws) — sign-in is already successful.
      await establishSession(userCredential.user)
      toast({
        title: "Welcome back!",
        description: "You're signed in.",
      })
      router.push('/')
    } catch (error: any) {
      // Only genuine auth failures (wrong password, no account, etc.) land here.
      toast({
        title: "Sign In Failed",
        description: friendlyAuthError(error?.code) || error?.message || "Please check your details and try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSignIn} className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            placeholder="john@example.com"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? <><LoadingSpinner size={16} className="mr-2" /> Signing In...</> : "Sign In"}
        </Button>
      </form>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <Link href="/auth/forgot-password" className="text-primary hover:underline">
          Forgot password?
        </Link>
        <span>
          No account?{' '}
          <Link href="/auth?tab=signup" className="text-primary hover:underline">Sign up</Link>
        </span>
      </div>
    </div>
  )
}

