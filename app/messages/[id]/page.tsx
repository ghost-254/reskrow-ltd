"use client"

import { useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useAuthState } from "react-firebase-hooks/auth"
import { auth, db } from "@/utils/firebase/config"
import {
  doc, getDoc, collection, query, orderBy,
  onSnapshot, addDoc, updateDoc, serverTimestamp, increment,
} from "firebase/firestore"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { LoadingSpinner } from "@/components/LoadingSpinner"
import { ArrowLeft, Send, Home, Shield } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface Message {
  id: string
  senderId: string
  senderName: string
  text: string
  createdAt: any
}

interface Conversation {
  id: string
  propertyId: string
  propertyTitle: string
  propertyImage: string
  buyerId: string
  buyerName: string
  sellerId: string
  sellerName: string
  unreadCount: Record<string, number>
}

export default function ChatPage() {
  const { id } = useParams<{ id: string }>()
  const [user, authLoading] = useAuthState(auth)
  const [conv, setConv] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState("")
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) router.push("/auth?tab=signin")
  }, [user, authLoading, router])

  // Load conversation meta
  useEffect(() => {
    if (!id || !user) return
    getDoc(doc(db, "conversations", id)).then((snap) => {
      if (snap.exists()) setConv({ id: snap.id, ...snap.data() } as Conversation)
    })
  }, [id, user])

  // Real-time message stream
  useEffect(() => {
    if (!id) return
    const q = query(
      collection(db, "conversations", id, "messages"),
      orderBy("createdAt", "asc")
    )
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Message)))
      setLoading(false)
      bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    })
    return () => unsub()
  }, [id])

  // Mark messages as read when the page is open
  useEffect(() => {
    if (!id || !user || !conv) return
    const unread = conv.unreadCount?.[user.uid] ?? 0
    if (unread > 0) {
      updateDoc(doc(db, "conversations", id), {
        [`unreadCount.${user.uid}`]: 0,
      })
    }
  }, [id, user, conv])

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim() || !user || !conv || sending) return

    const trimmed = text.trim()
    setText("")
    setSending(true)

    try {
      const otherId = conv.buyerId === user.uid ? conv.sellerId : conv.buyerId

      await addDoc(collection(db, "conversations", id, "messages"), {
        senderId: user.uid,
        senderName: user.displayName || user.email,
        text: trimmed,
        createdAt: serverTimestamp(),
      })

      await updateDoc(doc(db, "conversations", id), {
        lastMessage: trimmed,
        lastMessageAt: serverTimestamp(),
        [`unreadCount.${otherId}`]: increment(1),
        [`unreadCount.${user.uid}`]: 0,
      })
    } finally {
      setSending(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size={40} />
      </div>
    )
  }

  const otherName = conv
    ? conv.buyerId === user?.uid
      ? conv.sellerName
      : conv.buyerName
    : "Seller"

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-[hsl(213,20%,97%)] dark:bg-[hsl(213,45%,7%)]">
      {/* Chat header */}
      <div className="bg-white dark:bg-[hsl(213,50%,11%)] border-b border-border px-4 py-3 flex items-center gap-3 flex-shrink-0">
        <button onClick={() => router.push("/messages")} className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>

        {/* Property thumbnail */}
        {conv && (
          <Link href={`/properties/${conv.propertyId}`} className="flex items-center gap-3 flex-1 min-w-0 group">
            <div className="relative h-10 w-10 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
              {conv.propertyImage ? (
                <Image src={conv.propertyImage} alt={conv.propertyTitle} fill className="object-cover" />
              ) : (
                <div className="h-full flex items-center justify-center">
                  <Home className="h-4 w-4 text-muted-foreground" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                {otherName}
              </p>
              <p className="text-xs text-muted-foreground truncate">Re: {conv.propertyTitle}</p>
            </div>
          </Link>
        )}

        {/* Escrow shortcut */}
        {conv && (
          <Link
            href={`/properties/${conv.propertyId}`}
            className="flex-shrink-0 flex items-center gap-1.5 text-xs text-primary font-medium bg-primary/8 px-3 py-1.5 rounded-full hover:bg-primary/15 transition-colors"
          >
            <Shield className="h-3 w-3" />
            <span className="hidden sm:inline">Escrow</span>
          </Link>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <p className="text-sm text-muted-foreground">No messages yet. Say hello! 👋</p>
          </div>
        )}

        {messages.map((msg) => {
          const isMe = msg.senderId === user?.uid
          return (
            <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] sm:max-w-[60%] ${isMe ? "items-end" : "items-start"} flex flex-col gap-1`}>
                {!isMe && (
                  <p className="text-xs text-muted-foreground px-1">{msg.senderName || otherName}</p>
                )}
                <div
                  className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    isMe
                      ? "bg-primary text-white rounded-br-sm"
                      : "bg-white dark:bg-[hsl(213,50%,14%)] text-foreground border border-border rounded-bl-sm"
                  }`}
                >
                  {msg.text}
                </div>
                {msg.createdAt && (
                  <p className="text-[10px] text-muted-foreground px-1">
                    {formatDistanceToNow(msg.createdAt.toDate(), { addSuffix: true })}
                  </p>
                )}
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-white dark:bg-[hsl(213,50%,11%)] border-t border-border px-4 py-3 flex-shrink-0">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message…"
            className="flex-1 bg-muted rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            maxLength={1000}
          />
          <Button
            type="submit"
            size="icon"
            disabled={!text.trim() || sending}
            className="h-10 w-10 rounded-xl bg-primary hover:bg-primary/90 text-white flex-shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  )
}
