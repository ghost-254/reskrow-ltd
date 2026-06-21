"use client"

import { useState, useEffect } from "react"
import { doc, getDoc } from "firebase/firestore"
import { db, auth } from "@/utils/firebase/config"
import { useAuthState } from "react-firebase-hooks/auth"
import { useCurrency } from "@/hooks/useCurrency"
import { useFavorites } from "@/hooks/useFavorites"
import { ShareModal } from "@/components/ShareModal"
import { EscrowRequestDialog } from "@/components/EscrowRequestDialog"
import { MessageDrawer, type MessageTarget } from "@/components/MessageDrawer"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Heart,
  Share2,
  Phone,
  Mail,
  MapPin,
  Bed,
  Bath,
  Ruler,
  Shield,
  ChevronLeft,
  ChevronRight,
  Star,
  Eye,
  Car,
  Zap,
  Droplets,
  MessageSquare,
  Loader2,
  CheckCircle2,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { getListingBadge } from "@/lib/listing"
import dynamic from "next/dynamic"

const LeafletMap = dynamic(() => import("@/components/LeafletMap"), {
  ssr: false,
})

interface Property {
  id: string
  title: string
  address: string
  price: number
  priceType?: string
  pricePerSqFt?: number
  bedrooms: number
  bathrooms: number
  halfBathrooms?: number
  garages?: number
  area: number
  lotSize?: number
  yearBuilt: number
  floors?: number
  propertyType: string
  buildingType?: string
  condition?: string
  furnished?: string
  listingType: string
  images: string[]
  features: string[]
  appliances?: string[]
  utilities?: string[]
  description: string
  location: {
    lat: number
    lng: number
  }
  agentName?: string
  agentPhone?: string
  agentEmail?: string
  agentPhoto?: string
  agentTitle?: string
  agentCompany?: string
  agentRating?: number
  agentReviews?: number
  agentLanguages?: string[]
  buildingName?: string
  buildingTotalUnits?: number
  buildingFloors?: number
  buildingFacilities?: string[]
  maintenanceFee?: number
  propertyTax?: number
  insurance?: number
  updated?: string
  views?: number
  saved?: number
  ref?: string
}

// Types for the new fields we need
interface PropertyWithAgent extends Property {
  agentId?: string
}

export default function PropertyDetails({ id }: { id: string }) {
  const [property, setProperty] = useState<PropertyWithAgent | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const { convertAndFormat } = useCurrency()
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites()
  const [shareModalOpen, setShareModalOpen] = useState(false)
  const [escrowDialogOpen, setEscrowDialogOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [messageTarget, setMessageTarget] = useState<MessageTarget | null>(null)
  const [user] = useAuthState(auth)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const propertyDoc = await getDoc(doc(db, "properties", id))
        if (propertyDoc.exists()) {
          setProperty({ id: propertyDoc.id, ...propertyDoc.data() } as Property)
        }
      } catch (error) {
        console.error("Error fetching property:", error)
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchProperty()
    }
  }, [id])

  const handleFavoriteToggle = async () => {
    if (!property) return

    if (isFavorite(property.id)) {
      await removeFromFavorites(property.id)
    } else {
      await addToFavorites(property.id, "property", {
        title: property.title,
        price: property.price,
        image: property.images?.[0] || "",
        address: property.address,
      })
    }
  }

  const nextImage = () => {
    if (property?.images) {
      setSelectedImageIndex((prev) => (prev + 1) % property.images.length)
    }
  }

  const prevImage = () => {
    if (property?.images) {
      setSelectedImageIndex((prev) => (prev - 1 + property.images.length) % property.images.length)
    }
  }

  const handleMessageSeller = () => {
    if (!user) { router.push("/auth?tab=signin"); return }

    if (property?.agentId === user.uid) {
      toast({ title: "This is your listing", description: "You cannot message yourself." })
      return
    }

    setMessageTarget({
      propertyId: property!.id,
      propertyTitle: property!.title,
      propertyImage: property!.images?.[0] || "",
      sellerId: property!.agentId || "",
      sellerName: property!.agentName || "Seller",
    })
    setDrawerOpen(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <h2 className="text-2xl font-bold text-foreground">Property Not Found</h2>
          <p className="text-muted-foreground text-sm">This listing may have been removed or doesn't exist.</p>
          <Link href="/properties">
            <Button className="mt-2">Back to Properties</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[hsl(213,45%,7%)]">
      {/* ── Top bar: breadcrumb + actions ── */}
      <div className="sticky top-16 z-30 bg-white dark:bg-[hsl(213,50%,11%)] border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
          <nav className="flex items-center gap-1.5 text-xs text-muted-foreground overflow-hidden">
            <Link href="/" className="hover:text-primary transition-colors whitespace-nowrap">Home</Link>
            <span>/</span>
            <Link href="/properties" className="hover:text-primary transition-colors whitespace-nowrap">Properties</Link>
            <span>/</span>
            <span className="text-foreground font-medium truncate">{property.title}</span>
          </nav>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              size="icon"
              variant="ghost"
              className={`h-8 w-8 ${isFavorite(property.id) ? "text-red-500" : "text-muted-foreground"}`}
              onClick={handleFavoriteToggle}
            >
              <Heart className={`h-4 w-4 ${isFavorite(property.id) ? "fill-current" : ""}`} />
            </Button>
            <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground" onClick={() => setShareModalOpen(true)}>
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* ══ Split hero: carousel (left) + map (right) — Zillow-style ════════ */}
      {property.images?.length > 0 && (
        <div className="bg-[hsl(213,20%,10%)]">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-1">
            {/* Carousel */}
            <div className="lg:col-span-2 relative h-[48vh] lg:h-[62vh] overflow-hidden group">
              <Image
                src={property.images[selectedImageIndex]}
                alt={`${property.title} — photo ${selectedImageIndex + 1}`}
                fill
                className="object-cover transition-opacity duration-300"
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
              />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 60%, rgba(8,20,50,0.45) 100%)' }} />
              {property.images.length > 1 && (
                <>
                  <button onClick={prevImage} className="absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 hover:bg-white shadow-lg flex items-center justify-center transition-all">
                    <ChevronLeft className="h-5 w-5 text-foreground" />
                  </button>
                  <button onClick={nextImage} className="absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 hover:bg-white shadow-lg flex items-center justify-center transition-all">
                    <ChevronRight className="h-5 w-5 text-foreground" />
                  </button>
                </>
              )}
              <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full">
                {selectedImageIndex + 1} / {property.images.length}
              </div>
            </div>

            {/* Map — desktop only, fills the right column at the same height */}
            <div className="hidden lg:block relative h-[62vh]">
              {property.location?.lat ? (
                <>
                  <LeafletMap
                    center={[property.location.lat, property.location.lng]}
                    zoom={15}
                    markerPosition={[property.location.lat, property.location.lng]}
                    showSearch={false}
                    addressInput={null}
                  />
                  <div className="absolute top-3 left-3 z-[400] bg-white/95 dark:bg-[hsl(213,50%,11%)]/95 backdrop-blur-sm rounded-lg px-3 py-1.5 shadow-md pointer-events-none flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    <span className="text-xs font-semibold text-foreground">{property.address?.split(",")[0] || "View location"}</span>
                  </div>
                </>
              ) : (
                <div className="h-full bg-[hsl(213,20%,15%)] flex items-center justify-center">
                  <p className="text-white/40 text-sm">No location set</p>
                </div>
              )}
            </div>
          </div>

          {/* Thumbnail strip — full width below the split */}
          {property.images.length > 1 && (
            <div className="bg-[hsl(213,20%,8%)] px-4 py-2 flex gap-2 overflow-x-auto">
              {property.images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImageIndex(i)}
                  className={`relative flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${i === selectedImageIndex ? "border-[hsl(43,65%,47%)] opacity-100" : "border-transparent opacity-50 hover:opacity-80"}`}>
                  <Image src={img} alt={`Thumb ${i + 1}`} fill className="object-cover" sizes="64px" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ══ Content ════════════════════════════════════════════════════════ */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* ── Title, price, specs ── */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2 mb-3">
            <Badge className={`text-xs font-semibold border-0 ${getListingBadge(property.listingType).className}`}>
              {getListingBadge(property.listingType).label}
            </Badge>
            {property.buildingType && <Badge variant="outline" className="text-xs">{property.buildingType}</Badge>}
            {property.condition && <Badge variant="outline" className="text-xs">{property.condition}</Badge>}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3 leading-tight"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
            {property.title}
          </h1>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-5">
            <MapPin className="h-4 w-4 flex-shrink-0" />
            <span>{property.address}</span>
          </div>

          {/* Price + key stats */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-5 border-y border-border">
            <div>
              <p className="text-4xl font-bold text-primary leading-none">{convertAndFormat(property.price)}</p>
              {property.priceType === "monthly" && <p className="text-sm text-muted-foreground mt-1">per month</p>}
              {property.pricePerSqFt && <p className="text-sm text-muted-foreground mt-0.5">{convertAndFormat(property.pricePerSqFt)} / sq ft</p>}
            </div>
            <div className="flex gap-5 text-sm">
              {property.bedrooms > 0 && <div className="text-center"><Bed className="h-5 w-5 text-primary mx-auto mb-1" /><p className="font-semibold text-foreground">{property.bedrooms}</p><p className="text-xs text-muted-foreground">Beds</p></div>}
              {property.bathrooms > 0 && <div className="text-center"><Bath className="h-5 w-5 text-primary mx-auto mb-1" /><p className="font-semibold text-foreground">{property.bathrooms}</p><p className="text-xs text-muted-foreground">Baths</p></div>}
              {property.area > 0 && <div className="text-center"><Ruler className="h-5 w-5 text-primary mx-auto mb-1" /><p className="font-semibold text-foreground">{property.area}</p><p className="text-xs text-muted-foreground">Sq Ft</p></div>}
              {property.garages && <div className="text-center"><Car className="h-5 w-5 text-primary mx-auto mb-1" /><p className="font-semibold text-foreground">{property.garages}</p><p className="text-xs text-muted-foreground">Garage</p></div>}
            </div>
          </div>

          {/* Desktop CTAs */}
          <div className="hidden sm:flex gap-3 mt-5">
            <Button className="bg-primary hover:bg-primary/90 text-white font-semibold px-6"
              onClick={() => setEscrowDialogOpen(true)}
              disabled={!!property.agentId && property.agentId === user?.uid}>
              <Shield className="h-4 w-4 mr-2" />Buy via Escrow
            </Button>
            <Button variant="outline"
              className="border-2 border-primary text-primary hover:bg-primary hover:text-white bg-transparent font-semibold transition-colors px-6"
              onClick={handleMessageSeller}>
              <MessageSquare className="h-4 w-4 mr-2" />Message Seller
            </Button>
          </div>
        </div>

        {/* ── Two-column layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ── Left: content ─────────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-10">

            {/* Description */}
            <div>
              <h2 className="text-xl font-bold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
                About This Property
              </h2>
              <p className="text-muted-foreground leading-relaxed text-[15px]">{property.description}</p>
            </div>

            {/* Property Details */}
            <div>
              <h2 className="text-xl font-bold text-foreground mb-5"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
                Property Details
              </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Property Type</span>
                      <span className="font-medium">{property.propertyType}</span>
                    </div>
                    {property.buildingType && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Floor</span>
                        <span className="font-medium">{property.buildingType}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Year Built</span>
                      <span className="font-medium">{property.yearBuilt}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Building Age</span>
                      <span className="font-medium">{new Date().getFullYear() - property.yearBuilt} Years</span>
                    </div>
                    {property.garages && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Parking</span>
                        <span className="font-medium">{property.garages} Covered</span>
                      </div>
                    )}
                    {property.furnished && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Furnished</span>
                        <span className="font-medium">{property.furnished}</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Area</span>
                      <span className="font-medium">{property.area} sq ft</span>
                    </div>
                    {property.lotSize && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Lot Size</span>
                        <span className="font-medium">{property.lotSize} sq ft</span>
                      </div>
                    )}
                    {property.floors && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Floors</span>
                        <span className="font-medium">{property.floors}</span>
                      </div>
                    )}
                    {property.condition && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Condition</span>
                        <span className="font-medium">{property.condition}</span>
                      </div>
                    )}
                  </div>
                </div>
            </div>

            {/* Features */}
            {property.features?.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
                  Features & Amenities
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {property.features.map((f, i) => (
                    <div key={i} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Appliances & Utilities */}
            {(!!property.appliances?.length || !!property.utilities?.length) && (
              <div>
                <h2 className="text-xl font-bold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
                  Appliances & Utilities
                </h2>
                <div className="grid sm:grid-cols-2 gap-6">
                  {property.appliances && property.appliances.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Appliances</p>
                      {property.appliances.map((a, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Zap className="h-4 w-4 text-primary flex-shrink-0" />{a}
                        </div>
                      ))}
                    </div>
                  )}
                  {property.utilities && property.utilities.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Utilities</p>
                      {property.utilities.map((u, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Droplets className="h-4 w-4 text-primary flex-shrink-0" />{u}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ── Right: sticky sidebar ────────────────────────────── */}
          <div className="space-y-5 lg:sticky lg:top-28 lg:self-start">

            {/* Transaction Card */}
            <div className="border border-primary/20 rounded-2xl p-5 bg-white dark:bg-[hsl(213,50%,11%)] shadow-sm space-y-3">
              <p className="text-xs font-semibold text-foreground uppercase tracking-wide">
                Interested in this property?
              </p>
              <Button
                className="w-full bg-primary hover:bg-primary/90 text-white font-semibold h-11"
                onClick={() => setEscrowDialogOpen(true)}
                disabled={!!property.agentId && property.agentId === user?.uid}
              >
                <Shield className="h-4 w-4 mr-2" />Buy via Escrow
              </Button>
              <Button
                variant="outline"
                className="w-full border-2 border-primary text-primary hover:bg-primary hover:text-white bg-transparent font-semibold h-11 transition-colors"
                onClick={handleMessageSeller}
              >
                <MessageSquare className="h-4 w-4 mr-2" />Message Seller
              </Button>
              <div className="flex items-start gap-2 bg-primary/5 border border-primary/15 rounded-xl px-3 py-2.5">
                <Shield className="h-3.5 w-3.5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  <span className="font-semibold text-primary">Escrow protects you.</span>{" "}
                  Funds held securely until property is delivered.
                </p>
              </div>
            </div>

            {/* Property Specs */}
            <div className="border border-border rounded-2xl p-5 bg-white dark:bg-[hsl(213,50%,11%)] shadow-sm">
              <p className="text-xs font-semibold text-foreground uppercase tracking-wide mb-3">Property Details</p>
              <div className="space-y-2.5 text-sm">
                {[
                  { label: "Type", value: property.propertyType },
                  { label: "Listing", value: property.listingType },
                  ...(property.yearBuilt ? [{ label: "Year Built", value: String(property.yearBuilt) }] : []),
                  ...(property.furnished ? [{ label: "Furnished", value: property.furnished }] : []),
                  ...(property.buildingName ? [{ label: "Building", value: property.buildingName }] : []),
                  ...(property.maintenanceFee ? [{ label: "Maintenance", value: convertAndFormat(property.maintenanceFee) }] : []),
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-semibold text-foreground text-right">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Agent Card */}
            {property.agentName && (
              <div className="border border-border rounded-2xl p-5 bg-white dark:bg-[hsl(213,50%,11%)] shadow-sm">
                <p className="text-xs font-semibold text-foreground uppercase tracking-wide mb-4">Listed By</p>
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative h-12 w-12 rounded-full overflow-hidden bg-muted flex-shrink-0">
                    {property.agentPhoto ? (
                      <Image src={property.agentPhoto} alt={property.agentName} fill className="object-cover" />
                    ) : (
                      <div className="h-full flex items-center justify-center bg-primary/10">
                        <span className="text-primary font-bold text-sm">
                          {property.agentName.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground text-sm">{property.agentName}</p>
                    {property.agentTitle && <p className="text-xs text-muted-foreground">{property.agentTitle}</p>}
                    {property.agentRating && property.agentReviews && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-xs text-muted-foreground">{property.agentRating} · {property.agentReviews} reviews</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  {property.agentPhone && (
                    <a href={`https://wa.me/${property.agentPhone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" className="w-full border-green-600 text-green-600 hover:bg-green-600 hover:text-white bg-transparent text-sm h-9 transition-colors">
                        <Phone className="h-3.5 w-3.5 mr-2" />WhatsApp
                      </Button>
                    </a>
                  )}
                  {property.agentEmail && (
                    <a href={`mailto:${property.agentEmail}`}>
                      <Button variant="outline" className="w-full bg-transparent text-sm h-9">
                        <Mail className="h-3.5 w-3.5 mr-2" />Email Agent
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Map — mobile only (desktop shows it beside the carousel) */}
            {property.location?.lat && (
              <div className="lg:hidden border border-border rounded-2xl overflow-hidden bg-white dark:bg-[hsl(213,50%,11%)] shadow-sm">
                <div className="px-5 py-3 border-b border-border">
                  <p className="text-xs font-semibold text-foreground uppercase tracking-wide">Location</p>
                </div>
                <div className="h-56">
                  <LeafletMap
                    center={[property.location.lat, property.location.lng]}
                    zoom={15}
                    markerPosition={[property.location.lat, property.location.lng]}
                    showSearch={false}
                    addressInput={null}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Mobile sticky CTA bar ── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-[hsl(213,50%,11%)] border-t border-border px-4 py-3 flex gap-2">
        <Button
          className="flex-1 bg-primary hover:bg-primary/90 text-white font-semibold h-11"
          onClick={() => setEscrowDialogOpen(true)}
          disabled={!!property.agentId && property.agentId === user?.uid}
        >
          <Shield className="h-4 w-4 mr-2" />
          Buy via Escrow
        </Button>
        <Button
          variant="outline"
          className="flex-1 border-2 border-primary text-primary hover:bg-primary hover:text-white bg-transparent font-semibold h-11 transition-colors"
          onClick={handleMessageSeller}
        >
          <MessageSquare className="h-4 w-4 mr-2" />Message
        </Button>
      </div>

      {/* ── Bottom padding so mobile CTA bar doesn't overlap content ── */}
      <div className="lg:hidden h-20" />

      {/* Share Modal */}
      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        propertyTitle={property.title}
        propertyUrl={`/properties/${property.id}`}
        propertyImage={property.images?.[0]}
        propertyPrice={convertAndFormat(property.price)}
      />

      {/* Escrow request dialog */}
      {property.agentId && (
        <EscrowRequestDialog
          open={escrowDialogOpen}
          onClose={() => setEscrowDialogOpen(false)}
          propertyId={property.id}
          propertyTitle={property.title}
          propertyType="property"
          sellerId={property.agentId}
          sellerName={property.agentName || "Seller"}
          sellerEmail={property.agentEmail}
          price={property.price}
        />
      )}

      {/* In-app messaging drawer */}
      <MessageDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} target={messageTarget} />
    </div>
  )
}

