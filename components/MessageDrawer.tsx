"use client"

import { useEffect, useRef, useState } from "react"
import { useAuthState } from "react-firebase-hooks/auth"
import { auth, db } from "@/utils/firebase/config"
import {
  collection, query, orderBy, onSnapshot,
  addDoc, updateDoc, doc, serverTimestamp, increment,
} from "firebase/firestore"
import { startOrGetConversation } from "@/hooks/useConversation"
import Image from "next/image"
import { X, Send, Loader2, Home, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatDistanceToNow } from "date-fns"

interface Message {
  id: string
  senderId: string
  senderName: string
  text: string
  createdAt: any
}

export interface MessageTarget {
  propertyId: string
  propertyTitle: string
  propertyImage: string
  sellerId: string
  sellerName: string
}

interface MessageDrawerProps {
  open: boolean
  onClose: () => void
  target: MessageTarget | null
}

export function MessageDrawer({ open, onClose, target }: MessageDrawerProps) {
  const [user] = useAuthState(auth)
  const [convId, setConvId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState("")
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  // Establish (or reuse) the conversation when the drawer opens
  useEffect(() => {
    if (!open || !target || !user) return

    let active = true
    setLoading(true)
    setError(null)
    setConvId(null)
    setMessages([])

    // Listing without a connected seller account — can't open a thread.
    if (!target.sellerId) {
      setError("This listing was posted without a seller account, so in-app messaging isn't available for it yet.")
      setLoading(false)
      return
    }

    startOrGetConversation({
      buyerId: user.uid,
      buyerName: user.displayName || user.email || "Buyer",
      sellerId: target.sellerId,
      sellerName: target.sellerName,
      propertyId: target.propertyId,
      propertyTitle: target.propertyTitle,
      propertyImage: target.propertyImage,
    })
      .then((id) => { if (active) setConvId(id) })
      .catch(() => { if (active) { setError("Could not open this conversation. Please try again."); setLoading(false) } })

    return () => { active = false }
  }, [open, target, user])

  // Live message stream
  useEffect(() => {
    if (!convId) return
    const q = query(collection(db, "conversations", convId, "messages"), orderBy("createdAt", "asc"))
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Message)))
      setLoading(false)
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 60)
    }, () => { setError("Could not load messages."); setLoading(false) })
    return () => unsub()
  }, [convId])

  // Mark as read while open
  useEffect(() => {
    if (!convId || !user) return
    updateDoc(doc(db, "conversations", convId), { [`unreadCount.${user.uid}`]: 0 }).catch(() => {})
  }, [convId, user, messages.length])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim() || !user || !convId || !target || sending) return
    const trimmed = text.trim()
    setText("")
    setSending(true)
    try {
      await addDoc(collection(db, "conversations", convId, "messages"), {
        senderId: user.uid,
        senderName: user.displayName || user.email,
        text: trimmed,
        createdAt: serverTimestamp(),
      })
      await updateDoc(doc(db, "conversations", convId), {
        lastMessage: trimmed,
        lastMessageAt: serverTimestamp(),
        [`unreadCount.${target.sellerId}`]: increment(1),
        [`unreadCount.${user.uid}`]: 0,
      })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className={`fixed inset-0 z-[60] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={`absolute right-0 top-0 bottom-0 w-full sm:w-[420px] bg-white dark:bg-[hsl(213,50%,9%)] shadow-2xl flex flex-col transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border flex-shrink-0">
          <div className="relative h-10 w-10 rounded-lg overflow-hidden bg-muted flex-shrink-0">
            {target?.propertyImage ? (
              <Image src={target.propertyImage} alt={target.propertyTitle} fill className="object-cover" sizes="40px" />
            ) : (
              <div className="h-full flex items-center justify-center"><Home className="h-4 w-4 text-muted-foreground" /></div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{target?.sellerName || "Seller"}</p>
            <p className="text-xs text-muted-foreground truncate">Re: {target?.propertyTitle}</p>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors flex-shrink-0">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[hsl(213,20%,98%)] dark:bg-[hsl(213,45%,7%)]">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-2 px-6">
              <Shield className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-2 px-6">
              <p className="text-sm font-medium text-foreground">Start the conversation</p>
              <p className="text-xs text-muted-foreground">Ask about the price, availability, viewings, or anything else.</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.senderId === user?.uid
              return (
                <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] flex flex-col gap-1 ${isMe ? "items-end" : "items-start"}`}>
                    <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      isMe
                        ? "bg-primary text-white rounded-br-sm"
                        : "bg-white dark:bg-[hsl(213,50%,13%)] text-foreground border border-border rounded-bl-sm"
                    }`}>
                      {msg.text}
                    </div>
                    {msg.createdAt && (
                      <span className="text-[10px] text-muted-foreground px-1">
                        {formatDistanceToNow(msg.createdAt.toDate(), { addSuffix: true })}
                      </span>
                    )}
                  </div>
                </div>
              )
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="flex items-center gap-2 px-4 py-3 border-t border-border flex-shrink-0 bg-white dark:bg-[hsl(213,50%,9%)]">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message…"
            disabled={!convId || !!error}
            className="flex-1 min-w-0 bg-muted dark:bg-[hsl(213,40%,15%)] rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
            maxLength={1000}
          />
          <Button type="submit" size="icon" disabled={!text.trim() || sending || !convId} className="h-10 w-10 rounded-xl bg-primary hover:bg-primary/90 text-white flex-shrink-0">
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      </div>
    </div>
  )
}
