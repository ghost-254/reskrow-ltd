"use client"

import { useState, useEffect } from "react"
import { useAuthState } from "react-firebase-hooks/auth"
import { collection, query, where, orderBy, onSnapshot, updateDoc, doc, serverTimestamp } from "firebase/firestore"
import { auth, db } from "@/utils/firebase/config"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { ShareModal } from "@/components/ShareModal"
import { useCurrency } from "@/hooks/useCurrency"
import { Search, MapPin, Bed, Bath, Square, Edit, Share2, Eye, Calendar, Shield, MessageSquare, CheckCircle2, XCircle, ChevronDown, ChevronUp } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { notifyEmail } from "@/lib/email/client"

interface Property {
  id: string
  title: string
  address: string
  price: number
  bedrooms?: number
  bathrooms?: number
  area?: number
  images: string[]
  propertyType: string
  listingType: string
  status: string
  createdAt: any
  agentId: string
}

interface Land {
  id: string
  title: string
  address: string
  price: number
  area: number
  images: string[]
  landType: string
  status: string
  createdAt: any
  agentId: string
}

export default function MyListingsPage() {
  const [user] = useAuthState(auth)
  const [properties, setProperties] = useState<Property[]>([])
  const [lands, setLands] = useState<Land[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState("newest")
  const [activeTab, setActiveTab] = useState("all")
  const [shareModal, setShareModal] = useState<{
    isOpen: boolean
    property?: Property | Land
  }>({ isOpen: false })
  const [escrowRequests, setEscrowRequests] = useState<any[]>([])
  const [showEscrow, setShowEscrow] = useState(true)

  const { convertAndFormat } = useCurrency()
  const { toast } = useToast()

  useEffect(() => {
    if (!user) return

    const propertiesQuery = query(
      collection(db, "properties"),
      where("agentId", "==", user.uid),
      orderBy("createdAt", "desc"),
    )

    const landsQuery = query(collection(db, "lands"), where("agentId", "==", user.uid), orderBy("createdAt", "desc"))

    const unsubscribeProperties = onSnapshot(propertiesQuery, (snapshot) => {
      const propertiesData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Property[]
      setProperties(propertiesData)
    })

    const unsubscribeLands = onSnapshot(landsQuery, (snapshot) => {
      const landsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Land[]
      setLands(landsData)
      setLoading(false)
    })

    // Escrow requests for this seller
    // Single where() → no composite index needed. Filter + sort client-side.
    const escrowQuery = query(
      collection(db, "escrowRequests"),
      where("sellerId", "==", user.uid)
    )
    const unsubEscrow = onSnapshot(escrowQuery, (snap) => {
      const reqs = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as any) }))
        .filter((r) => r.status === "pending")
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
      setEscrowRequests(reqs)
    })

    return () => {
      unsubscribeProperties()
      unsubscribeLands()
      unsubEscrow()
    }
  }, [user])

  const handleEscrowAction = async (requestId: string, action: "seller_agreed" | "cancelled") => {
    const req = escrowRequests.find((r) => r.id === requestId)
    try {
      await updateDoc(doc(db, "escrowRequests", requestId), {
        status: action,
        updatedAt: serverTimestamp(),
      })

      // Notify the buyer (and admin) by email when the seller agrees
      if (action === "seller_agreed" && req) {
        notifyEmail("escrow_agreed", {
          buyerName: req.buyerName,
          buyerEmail: req.buyerEmail,
          sellerName: req.sellerName || user?.displayName || "The seller",
          propertyTitle: req.propertyTitle,
        })
      }

      toast({
        title: action === "seller_agreed" ? "Escrow Agreed!" : "Request Declined",
        description: action === "seller_agreed"
          ? "Reskrow will now initiate the escrow process. We'll be in touch."
          : "The escrow request has been declined.",
      })
    } catch {
      toast({ title: "Error", description: "Could not update the request.", variant: "destructive" })
    }
  }

  const allListings = [...properties, ...lands]

  const filteredListings = allListings.filter((listing) => {
    const search = searchTerm.toLowerCase()
    const title = (listing.title || "").toLowerCase()
    const address = (listing.address || "").toLowerCase()
    const matchesSearch = title.includes(search) || address.includes(search)

    if (activeTab === "properties") return matchesSearch && "bedrooms" in listing
    if (activeTab === "lands") return matchesSearch && "landType" in listing
    return matchesSearch
  })

  const sortedListings = filteredListings.sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return b.createdAt?.toDate() - a.createdAt?.toDate()
      case "oldest":
        return a.createdAt?.toDate() - b.createdAt?.toDate()
      case "price-high":
        return b.price - a.price
      case "price-low":
        return a.price - b.price
      default:
        return 0
    }
  })

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "active":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "sold":
        return "bg-red-100 text-red-800"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">Please Sign In</h2>
          <p className="text-muted-foreground">You need to be signed in to view your listings.</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-4 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">My Listings</h1>
          <p className="text-muted-foreground text-sm sm:text-base">Manage your property and land listings</p>
        </div>

        {/* ── Escrow Requests Panel ── */}
        {escrowRequests.length > 0 && (
          <div className="mb-6 bg-card border border-primary/20 rounded-2xl overflow-hidden">
            <button
              onClick={() => setShowEscrow(!showEscrow)}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-muted/40 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                  <Shield className="h-4 w-4 text-white" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-foreground">
                    Escrow Requests
                    <span className="ml-2 inline-flex items-center justify-center h-5 w-5 rounded-full bg-primary text-white text-[10px] font-bold">
                      {escrowRequests.length}
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">Buyers want to purchase your properties via Reskrow Escrow</p>
                </div>
              </div>
              {showEscrow ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
            </button>

            {showEscrow && (
              <div className="divide-y divide-border">
                {escrowRequests.map((req) => (
                  <div key={req.id} className="px-5 py-4 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{req.propertyTitle}</p>
                        <p className="text-xs text-muted-foreground">
                          Buyer: <span className="font-medium text-foreground">{req.buyerName}</span> · {req.buyerEmail}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span>Price: <span className="font-semibold text-primary">KSh {req.price?.toLocaleString()}</span></span>
                          <span>Escrow fee: KSh {req.escrowFee?.toLocaleString()}</span>
                        </div>
                      </div>
                      <Link
                        href={`/messages`}
                        className="flex items-center gap-1.5 text-xs text-primary font-medium bg-primary/8 px-3 py-1.5 rounded-full hover:bg-primary/15 transition-colors flex-shrink-0"
                      >
                        <MessageSquare className="h-3 w-3" />
                        Chat
                      </Link>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEscrowAction(req.id, "seller_agreed")}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-xl bg-primary text-white hover:bg-primary/90 transition-colors"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Agree to Escrow
                      </button>
                      <button
                        onClick={() => handleEscrowAction(req.id, "cancelled")}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-xl border border-destructive/50 text-destructive hover:bg-destructive/5 transition-colors"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Search and Filters */}
        <div className="bg-card rounded-lg shadow-sm p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex flex-col gap-3 sm:gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search by title or address..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-10 sm:h-11"
                />
              </div>
            </div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full h-10 sm:h-11">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-4 sm:mb-6">
          <TabsList className="grid w-full grid-cols-3 h-auto">
            <TabsTrigger value="all" className="text-xs sm:text-sm py-2 sm:py-3">
              All ({allListings.length})
            </TabsTrigger>
            <TabsTrigger value="properties" className="text-xs sm:text-sm py-2 sm:py-3">
              Properties ({properties.length})
            </TabsTrigger>
            <TabsTrigger value="lands" className="text-xs sm:text-sm py-2 sm:py-3">
              Land ({lands.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4 sm:mt-6">
            {sortedListings.length === 0 ? (
              <div className="text-center py-8 sm:py-12">
                <div className="w-16 h-16 sm:w-24 sm:h-24 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
                  <Eye className="h-8 w-8 sm:h-12 sm:w-12 text-muted-foreground" />
                </div>
                <h3 className="text-base sm:text-lg font-medium text-foreground mb-2">No listings found</h3>
                <p className="text-muted-foreground mb-4 sm:mb-6 text-sm sm:text-base px-4">
                  {searchTerm ? "Try adjusting your search terms" : "Start by creating your first listing"}
                </p>
                <Link href="/create-property">
                  <Button className="w-full sm:w-auto">Create New Listing</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {sortedListings.map((listing) => (
                  <Card key={listing.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative">
                      <img
                        src={listing.images?.[0] || "/placeholder.svg?height=200&width=300"}
                        alt={listing.title}
                        className="w-full h-40 sm:h-48 object-cover"
                      />
                      <Badge
                        className={`absolute top-2 sm:top-3 left-2 sm:left-3 text-xs ${getStatusColor(listing.status || "active")}`}
                      >
                        {listing.status || "Active"}
                      </Badge>
                    </div>

                    <CardContent className="p-3 sm:p-4">
                      <div className="mb-3">
                        <h3 className="font-semibold text-base sm:text-lg text-foreground mb-1 line-clamp-1">
                          {listing.title}
                        </h3>
                        <div className="flex items-center text-muted-foreground text-xs sm:text-sm mb-2">
                          <MapPin className="h-3 w-3 sm:h-4 sm:w-4 mr-1 flex-shrink-0" />
                          <span className="line-clamp-1">{listing.address}</span>
                        </div>
                        <p className="text-lg sm:text-2xl font-bold text-primary">{convertAndFormat(listing.price)}</p>
                      </div>

                      {"bedrooms" in listing ? (
                        <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                          <div className="flex items-center">
                            <Bed className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                            {listing.bedrooms || 0}
                          </div>
                          <div className="flex items-center">
                            <Bath className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                            {listing.bathrooms || 0}
                          </div>
                          <div className="flex items-center">
                            <Square className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                            {listing.area || 0} sq ft
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                          <Square className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                          {listing.area || 0} sq ft
                        </div>
                      )}

                      <div className="flex items-center text-xs text-muted-foreground mb-3 sm:mb-4">
                        <Calendar className="h-3 w-3 mr-1" />
                        Listed {listing.createdAt?.toDate().toLocaleDateString()}
                      </div>

                      <div className="flex gap-1 sm:gap-2">
                        <Link
                          href={`/${"bedrooms" in listing ? "properties" : "lands"}/${listing.id}`}
                          className="flex-1"
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full bg-transparent text-xs sm:text-sm h-8 sm:h-9"
                          >
                            <Eye className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                            View
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 sm:h-9 px-2 sm:px-3 bg-transparent"
                          onClick={() => setShareModal({ isOpen: true, property: listing })}
                        >
                          <Share2 className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                        <Button variant="outline" size="sm" className="h-8 sm:h-9 px-2 sm:px-3 bg-transparent">
                          <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Share Modal */}
      <ShareModal
        isOpen={shareModal.isOpen}
        onClose={() => setShareModal({ isOpen: false })}
        propertyTitle={shareModal.property?.title || ""}
        propertyUrl={
          shareModal.property
            ? `/${"bedrooms" in shareModal.property ? "properties" : "lands"}/${shareModal.property.id}`
            : ""
        }
        propertyImage={shareModal.property?.images?.[0]}
        propertyPrice={shareModal.property ? convertAndFormat(shareModal.property.price) : ""}
      />
    </div>
  )
}
