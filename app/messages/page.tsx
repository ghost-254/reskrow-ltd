"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthState } from "react-firebase-hooks/auth"
import { auth, db } from "@/utils/firebase/config"
import {
  collection,
  query,
  where,
  onSnapshot,
} from "firebase/firestore"
import Image from "next/image"
import Link from "next/link"
import { LoadingSpinner } from "@/components/LoadingSpinner"
import { MessageSquare, Home, Building2 } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface Conversation {
  id: string
  propertyId: string
  propertyTitle: string
  propertyImage: string
  buyerId: string
  buyerName: string
  sellerId: string
  sellerName: string
  lastMessage: string
  lastMessageAt: any
  unreadCount: Record<string, number>
}

export default function MessagesPage() {
  const [user, authLoading] = useAuthState(auth)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth?tab=signin")
      return
    }
    if (!user) return

    // No orderBy → no composite index required. Sort client-side instead.
    const q = query(
      collection(db, "conversations"),
      where("participantIds", "array-contains", user.uid)
    )

    const unsub = onSnapshot(q, (snap) => {
      const convs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Conversation))
      convs.sort((a, b) => (b.lastMessageAt?.toMillis?.() ?? 0) - (a.lastMessageAt?.toMillis?.() ?? 0))
      setConversations(convs)
      setLoading(false)
    })

    return () => unsub()
  }, [user, authLoading, router])

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size={40} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[hsl(213,45%,7%)]">
      {/* Header */}
      <div className="bg-primary dark:bg-[hsl(213,55%,7%)] py-12 text-center">
        <h1
          className="text-3xl font-bold text-white"
          style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
        >
          Messages
        </h1>
        <p className="text-white/65 mt-1 text-sm">
          Your conversations with property sellers and buyers
        </p>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 max-w-2xl">
        {conversations.length === 0 ? (
          <div className="text-center py-20">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="h-7 w-7 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-1">No messages yet</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Start a conversation from any property listing.
            </p>
            <Link
              href="/properties"
              className="inline-flex items-center gap-2 bg-primary text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-primary/90 transition-colors"
            >
              <Building2 className="h-4 w-4" />
              Browse Properties
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {conversations.map((conv) => {
              const unread = conv.unreadCount?.[user!.uid] ?? 0
              const otherName =
                conv.buyerId === user!.uid ? conv.sellerName : conv.buyerName
              const isBuyer = conv.buyerId === user!.uid

              return (
                <Link
                  key={conv.id}
                  href={`/messages/${conv.id}`}
                  className="flex items-center gap-4 p-4 rounded-2xl border border-border bg-card hover:bg-muted/50 transition-colors group"
                >
                  {/* Property thumbnail */}
                  <div className="relative h-14 w-14 rounded-xl overflow-hidden flex-shrink-0 bg-muted">
                    {conv.propertyImage ? (
                      <Image
                        src={conv.propertyImage}
                        alt={conv.propertyTitle}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center">
                        <Home className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {otherName || (isBuyer ? "Seller" : "Buyer")}
                      </p>
                      {conv.lastMessageAt && (
                        <p className="text-xs text-muted-foreground flex-shrink-0 ml-2">
                          {formatDistanceToNow(conv.lastMessageAt.toDate(), { addSuffix: true })}
                        </p>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate mb-0.5">
                      Re: {conv.propertyTitle}
                    </p>
                    <p className={`text-xs truncate ${unread > 0 ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                      {conv.lastMessage || "Conversation started"}
                    </p>
                  </div>

                  {/* Unread badge */}
                  {unread > 0 && (
                    <span className="h-5 w-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
