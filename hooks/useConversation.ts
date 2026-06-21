"use client"

import { db } from "@/utils/firebase/config"
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore"

interface StartConversationParams {
  buyerId: string
  buyerName: string
  sellerId: string
  sellerName: string
  propertyId: string
  propertyTitle: string
  propertyImage: string
}

/**
 * Find an existing conversation or create a new one. Returns the conversation ID.
 *
 * IMPORTANT: We query ONLY by `participantIds array-contains buyerId` because that
 * is the exact shape the Firestore security rule allows
 * (`request.auth.uid in resource.data.participantIds`). Filtering by propertyId +
 * sellerId is done client-side. A compound where() on those fields would be rejected
 * by Firestore with "Missing or insufficient permissions".
 */
export async function startOrGetConversation(params: StartConversationParams): Promise<string> {
  const { buyerId, sellerId, propertyId } = params

  const q = query(
    collection(db, "conversations"),
    where("participantIds", "array-contains", buyerId)
  )

  const snap = await getDocs(q)
  const existing = snap.docs.find((d) => {
    const data = d.data()
    return data.propertyId === propertyId && data.sellerId === sellerId
  })

  if (existing) return existing.id

  const docRef = await addDoc(collection(db, "conversations"), {
    participantIds: [buyerId, sellerId],
    buyerId: params.buyerId,
    buyerName: params.buyerName,
    sellerId: params.sellerId,
    sellerName: params.sellerName,
    propertyId: params.propertyId,
    propertyTitle: params.propertyTitle,
    propertyImage: params.propertyImage,
    lastMessage: "",
    lastMessageAt: serverTimestamp(),
    createdAt: serverTimestamp(),
    unreadCount: { [buyerId]: 0, [sellerId]: 0 },
  })

  return docRef.id
}
