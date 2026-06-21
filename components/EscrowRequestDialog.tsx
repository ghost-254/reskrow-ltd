"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthState } from "react-firebase-hooks/auth"
import { auth, db } from "@/utils/firebase/config"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { Shield, CheckCircle2, AlertCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { notifyEmail } from "@/lib/email/client"

interface EscrowRequestDialogProps {
  open: boolean
  onClose: () => void
  propertyId: string
  propertyTitle: string
  propertyType: "property" | "land"
  sellerId: string
  sellerName: string
  sellerEmail?: string
  price: number
}

const ESCROW_FEE_PERCENT = 2.5

function formatKsh(amount: number) {
  return `KSh ${amount.toLocaleString()}`
}

const escrowSteps = [
  "Reskrow receives and holds your payment securely",
  "Seller is notified to proceed with property transfer",
  "You inspect and confirm everything is in order",
  "Funds are released to the seller only after your approval",
]

export function EscrowRequestDialog({
  open,
  onClose,
  propertyId,
  propertyTitle,
  propertyType,
  sellerId,
  sellerName,
  sellerEmail,
  price,
}: EscrowRequestDialogProps) {
  const [user] = useAuthState(auth)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const escrowFee = Math.round(price * (ESCROW_FEE_PERCENT / 100))
  const totalPayable = price + escrowFee

  const handleSubmit = async () => {
    if (!user) {
      router.push("/auth?tab=signin")
      return
    }

    setSubmitting(true)
    try {
      await addDoc(collection(db, "escrowRequests"), {
        propertyId,
        propertyTitle,
        propertyType,
        sellerId,
        sellerName,
        buyerId: user.uid,
        buyerName: user.displayName || user.email,
        buyerEmail: user.email,
        price,
        escrowFee,
        totalPayable,
        status: "pending",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      // Notify seller + buyer + admin by email (best-effort)
      notifyEmail("escrow_request", {
        buyerName: user.displayName || user.email,
        buyerEmail: user.email,
        sellerName,
        sellerEmail,
        propertyTitle,
        price,
        escrowFee,
        total: totalPayable,
      })

      setSubmitted(true)
    } catch {
      toast({
        title: "Request failed",
        description: "Could not send your escrow request. Please try again.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleClose = () => {
    setSubmitted(false)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        {!submitted ? (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2 mb-1">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Shield className="h-4 w-4 text-primary" />
                </div>
                <DialogTitle className="text-lg">Buy via Reskrow Escrow</DialogTitle>
              </div>
              <DialogDescription>
                Your payment is held securely until the property is delivered. Zero fraud, zero risk.
              </DialogDescription>
            </DialogHeader>

            {/* Property summary */}
            <div className="bg-muted rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Property</span>
                <span className="font-medium text-foreground text-right max-w-[60%] truncate">{propertyTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Listed by</span>
                <span className="font-medium text-foreground">{sellerName || "Seller"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Property price</span>
                <span className="font-medium text-foreground">{formatKsh(price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Escrow fee ({ESCROW_FEE_PERCENT}%)</span>
                <span className="font-medium text-foreground">{formatKsh(escrowFee)}</span>
              </div>
              <div className="border-t border-border pt-2 flex justify-between">
                <span className="font-semibold text-foreground">Total payable</span>
                <span className="font-bold text-primary">{formatKsh(totalPayable)}</span>
              </div>
            </div>

            {/* How it works */}
            <div>
              <p className="text-xs font-semibold text-foreground uppercase tracking-wide mb-3">How it works</p>
              <ul className="space-y-2">
                {escrowSteps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                    <span className="mt-0.5 h-4 w-4 rounded-full bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-3 pt-1">
              <Button variant="outline" onClick={handleClose} className="flex-1">Cancel</Button>
              <Button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 bg-primary hover:bg-primary/90 text-white"
              >
                {submitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Sending…</> : "Send Escrow Request"}
              </Button>
            </div>

            {!user && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/60 rounded-lg p-3">
                <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                You need to be signed in to send an escrow request.
              </div>
            )}
          </>
        ) : (
          /* Success state */
          <div className="text-center py-4 space-y-4">
            <div className="h-14 w-14 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-7 w-7 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground mb-1">Request Sent!</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Your escrow request has been sent to the seller. We'll notify you as soon as they respond. In the meantime, feel free to message them directly.
              </p>
            </div>
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-left text-sm space-y-1">
              <p className="font-semibold text-foreground">What happens next?</p>
              <p className="text-muted-foreground">1. Seller agrees to proceed via escrow</p>
              <p className="text-muted-foreground">2. Reskrow initiates the transaction</p>
              <p className="text-muted-foreground">3. You receive payment & transfer instructions</p>
            </div>
            <Button onClick={handleClose} className="w-full bg-primary text-white">Done</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
