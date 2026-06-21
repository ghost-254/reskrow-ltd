"use client"

import { useState, useEffect, useRef } from "react"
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
import { Badge } from "@/components/ui/badge"
import {
  Heart, Share2, Phone, Mail, MapPin, Ruler,
  Shield, ChevronLeft, ChevronRight, Star,
  MessageSquare, Loader2, CheckCircle2, TreePine,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { getListingBadge } from "@/lib/listing"
import dynamic from "next/dynamic"

const LeafletMap = dynamic(() => import("@/components/LeafletMap"), { ssr: false })

interface Land {
  id: string
  name: string
  address: string
  price: number
  pricePerSqFt?: number
  size: string
  type: string
  availability: string
  zoning?: string
  images: string[]
  features: string[]
  description: string
  location: { lat: number; lng: number }
  agentName?: string
  agentPhone?: string
  agentEmail?: string
  agentPhoto?: string
  agentTitle?: string
  agentCompany?: string
  agentRating?: number
  agentReviews?: number
  agentLanguages?: string[]
  agentId?: string
  zoningDetails?: {
    current?: string
    permitted?: string[]
    restrictions?: string[]
    buildingCoverage?: string
    floorAreaRatio?: string
  }
  utilities?: Record<string, string>
  updated?: string
  views?: number
  saved?: number
  ref?: string
}

export default function LandDetails({ id }: { id: string }) {
  const [land, setLand] = useState<Land | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [escrowOpen, setEscrowOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [messageTarget, setMessageTarget] = useState<MessageTarget | null>(null)
  const [scrolled, setScrolled] = useState(false)

  const { convertAndFormat } = useCurrency()
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites()
  const [shareModalOpen, setShareModalOpen] = useState(false)
  const [user] = useAuthState(auth)
  const router = useRouter()
  const { toast } = useToast()
  const galleryRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 400)
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!id) return
    getDoc(doc(db, "lands", id))
      .then((snap) => { if (snap.exists()) setLand({ id: snap.id, ...snap.data() } as Land) })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false))
  }, [id])

  const handleFavoriteToggle = async () => {
    if (!land) return
    isFavorite(land.id)
      ? await removeFromFavorites(land.id)
      : await addToFavorites(land.id, "land", {
          title: land.name,
          price: Number(land.price),
          image: land.images?.[0] || "",
          address: land.address,
        })
  }

  const nextImage = () => land?.images && setSelectedImageIndex((p) => (p + 1) % land.images.length)
  const prevImage = () => land?.images && setSelectedImageIndex((p) => (p - 1 + land.images.length) % land.images.length)

  const handleMessage = () => {
    if (!user) { router.push("/auth?tab=signin"); return }
    if (land?.agentId === user.uid) { toast({ title: "This is your listing", description: "You can't message yourself." }); return }
    setMessageTarget({
      propertyId: land!.id,
      propertyTitle: land!.name,
      propertyImage: land!.images?.[0] || "",
      sellerId: land!.agentId || "",
      sellerName: land!.agentName || "Seller",
    })
    setDrawerOpen(true)
  }

  /* ─── Loading & not found ─────────────────────────────────────────────── */
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary border-t-transparent" />
    </div>
  )

  if (!land) return (
    <div className="min-h-screen flex items-center justify-center text-center space-y-3 px-4">
      <div>
        <TreePine className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
        <h2 className="text-xl font-bold text-foreground mb-1">Land Not Found</h2>
        <p className="text-muted-foreground text-sm mb-4">This listing may have been removed.</p>
        <Link href="/properties"><Button>Browse Listings</Button></Link>
      </div>
    </div>
  )

  const images = land.images?.length ? land.images : ["/placeholder.jpg"]

  /* ─── Page ────────────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-white dark:bg-[hsl(213,45%,7%)]">

      {/* ══ Sticky top nav ══════════════════════════════════════════════════ */}
      <div className={`sticky top-16 z-30 border-b border-border transition-all ${
        scrolled
          ? "bg-white dark:bg-[hsl(213,50%,11%)] shadow-sm"
          : "bg-white dark:bg-[hsl(213,50%,11%)]"
      }`}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-12 gap-4">
          <nav className="flex items-center gap-1.5 text-xs text-muted-foreground overflow-hidden">
            <Link href="/" className="hover:text-primary whitespace-nowrap transition-colors">Home</Link>
            <span>/</span>
            <Link href="/properties" className="hover:text-primary whitespace-nowrap transition-colors">Properties</Link>
            <span>/</span>
            <span className="text-foreground font-medium truncate">{land.name}</span>
          </nav>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={handleFavoriteToggle}
              className={`h-8 w-8 rounded-full flex items-center justify-center transition-colors hover:bg-muted ${isFavorite(land.id) ? "text-red-500" : "text-muted-foreground"}`}
            >
              <Heart className={`h-4 w-4 ${isFavorite(land.id) ? "fill-current" : ""}`} />
            </button>
            <button
              onClick={() => setShareModalOpen(true)}
              className="h-8 w-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ══ Split hero: carousel (left) + map (right) — Zillow-style ════════ */}
      <div ref={galleryRef} className="relative bg-[hsl(213,20%,10%)]">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-1">
          {/* Carousel */}
          <div className="lg:col-span-2 relative h-[48vh] lg:h-[62vh] overflow-hidden">
            <Image
              src={images[selectedImageIndex]}
              alt={`${land.name} — photo ${selectedImageIndex + 1}`}
              fill
              className="object-cover transition-opacity duration-300"
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
            />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 60%, rgba(8,20,50,0.45) 100%)' }} />
            {images.length > 1 && (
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
              {selectedImageIndex + 1} / {images.length}
            </div>
          </div>

          {/* Map — desktop only, fills the right column */}
          <div className="hidden lg:block relative h-[62vh]">
            {land.location?.lat ? (
              <>
                <LeafletMap
                  center={[land.location.lat, land.location.lng]}
                  zoom={15}
                  markerPosition={[land.location.lat, land.location.lng]}
                  showSearch={false}
                  addressInput={null}
                />
                <div className="absolute top-3 left-3 z-[400] bg-white/95 dark:bg-[hsl(213,50%,11%)]/95 backdrop-blur-sm rounded-lg px-3 py-1.5 shadow-md pointer-events-none flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  <span className="text-xs font-semibold text-foreground">{land.address?.split(",")[0] || "View location"}</span>
                </div>
              </>
            ) : (
              <div className="h-full bg-[hsl(213,20%,15%)] flex items-center justify-center">
                <p className="text-white/40 text-sm">No location set</p>
              </div>
            )}
          </div>
        </div>

        {/* Thumbnail strip — full width below */}
        {images.length > 1 && (
          <div className="bg-[hsl(213,20%,8%)] px-4 py-2 flex gap-2 overflow-x-auto">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setSelectedImageIndex(i)}
                className={`relative flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                  i === selectedImageIndex ? "border-[hsl(43,65%,47%)] opacity-100" : "border-transparent opacity-50 hover:opacity-80"
                }`}
              >
                <Image src={img} alt={`Thumb ${i + 1}`} fill className="object-cover" sizes="64px" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ══ Main layout ════════════════════════════════════════════════════ */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          {/* ── Left: content ──────────────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-10">

            {/* Title & price */}
            <div>
              <div className="flex flex-wrap gap-2 mb-3">
                <Badge className={`text-xs font-semibold border-0 ${getListingBadge(land.availability).className}`}>
                  {getListingBadge(land.availability).label}
                </Badge>
                {land.type && <Badge variant="outline" className="text-xs">{land.type}</Badge>}
                {land.zoning && <Badge variant="outline" className="text-xs">{land.zoning}</Badge>}
              </div>

              <h1
                className="text-3xl sm:text-4xl font-bold text-foreground mb-3 leading-tight"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
              >
                {land.name}
              </h1>

              <div className="flex items-center gap-1.5 text-muted-foreground text-sm mb-5">
                <MapPin className="h-4 w-4 flex-shrink-0" />
                <span>{land.address}</span>
              </div>

              {/* Price + key stats */}
              <div className="flex flex-wrap items-center justify-between gap-4 py-5 border-y border-border">
                <div>
                  <p className="text-4xl font-bold text-primary leading-none">{convertAndFormat(land.price)}</p>
                  {land.pricePerSqFt && (
                    <p className="text-sm text-muted-foreground mt-1">{convertAndFormat(land.pricePerSqFt)} / sq ft</p>
                  )}
                </div>
                <div className="flex gap-6 text-sm">
                  <div className="text-center">
                    <Ruler className="h-5 w-5 text-primary mx-auto mb-1" />
                    <p className="font-semibold text-foreground">{land.size}</p>
                    <p className="text-xs text-muted-foreground">Acres</p>
                  </div>
                  {land.zoningDetails?.current && (
                    <div className="text-center">
                      <Shield className="h-5 w-5 text-primary mx-auto mb-1" />
                      <p className="font-semibold text-foreground">{land.zoningDetails.current}</p>
                      <p className="text-xs text-muted-foreground">Zoning</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Desktop CTAs */}
              <div className="hidden sm:flex gap-3 mt-5">
                <Button
                  className="bg-primary hover:bg-primary/90 text-white font-semibold px-6"
                  onClick={() => setEscrowOpen(true)}
                  disabled={!!land.agentId && land.agentId === user?.uid}
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Buy via Escrow
                </Button>
                <Button
                  variant="outline"
                  className="border-2 border-primary text-primary hover:bg-primary hover:text-white bg-transparent font-semibold transition-colors px-6"
                  onClick={handleMessage}
                >
                  <><MessageSquare className="h-4 w-4 mr-2" />Message Seller</>
                </Button>
              </div>
            </div>

            {/* Description */}
            <div>
              <h2
                className="text-xl font-bold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
              >
                About This Land
              </h2>
              <p className="text-muted-foreground leading-relaxed text-[15px]">{land.description}</p>
            </div>

            {/* Features */}
            {land.features?.length > 0 && (
              <div>
                <h2
                  className="text-xl font-bold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                >
                  Features
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {land.features.map((f, i) => (
                    <div key={i} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Utilities */}
            {land.utilities && Object.keys(land.utilities).length > 0 && (
              <div>
                <h2
                  className="text-xl font-bold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                >
                  Utilities
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {Object.entries(land.utilities).map(([k, v]) => (
                    <div key={k} className="bg-[hsl(213,20%,97%)] dark:bg-[hsl(213,40%,12%)] rounded-xl px-4 py-3">
                      <p className="text-xs text-muted-foreground capitalize mb-0.5">{k}</p>
                      <p className="text-sm font-semibold text-primary">{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Zoning */}
            {land.zoningDetails && (
              <div>
                <h2
                  className="text-xl font-bold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                >
                  Zoning & Development
                </h2>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    {land.zoningDetails.current && (
                      <div className="flex justify-between text-sm border-b border-border pb-2">
                        <span className="text-muted-foreground">Current Zoning</span>
                        <span className="font-semibold text-foreground">{land.zoningDetails.current}</span>
                      </div>
                    )}
                    {land.zoningDetails.buildingCoverage && (
                      <div className="flex justify-between text-sm border-b border-border pb-2">
                        <span className="text-muted-foreground">Building Coverage</span>
                        <span className="font-semibold text-foreground">{land.zoningDetails.buildingCoverage}</span>
                      </div>
                    )}
                    {land.zoningDetails.floorAreaRatio && (
                      <div className="flex justify-between text-sm border-b border-border pb-2">
                        <span className="text-muted-foreground">Floor Area Ratio</span>
                        <span className="font-semibold text-foreground">{land.zoningDetails.floorAreaRatio}</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-4">
                    {land.zoningDetails.permitted?.length && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Permitted Uses</p>
                        <div className="flex flex-wrap gap-1.5">
                          {land.zoningDetails.permitted.map((u, i) => (
                            <span key={i} className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full">{u}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {land.zoningDetails.restrictions?.length && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Restrictions</p>
                        <ul className="space-y-1">
                          {land.zoningDetails.restrictions.map((r, i) => (
                            <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                              <span className="text-destructive mt-0.5">•</span>{r}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Map — mobile only (desktop shows it beside the carousel) */}
            {land.location?.lat && (
              <div className="lg:hidden">
                <h2
                  className="text-xl font-bold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                >
                  Location
                </h2>
                <div className="h-72 sm:h-80 rounded-2xl overflow-hidden border border-border shadow-sm">
                  <LeafletMap
                    center={[land.location.lat, land.location.lng]}
                    zoom={15}
                    markerPosition={[land.location.lat, land.location.lng]}
                    showSearch={false}
                    addressInput={null}
                  />
                </div>
              </div>
            )}
          </div>

          {/* ── Right: sticky sidebar ───────────────────────────────────── */}
          <div className="space-y-5 lg:sticky lg:top-28 lg:self-start">

            {/* Transaction Card — always shown */}
            <div className="border border-primary/20 rounded-2xl p-5 bg-white dark:bg-[hsl(213,50%,11%)] shadow-sm space-y-3">
              <p className="text-xs font-semibold text-foreground uppercase tracking-wide">Interested in this land?</p>

              <Button
                className="w-full bg-primary hover:bg-primary/90 text-white font-semibold h-11"
                onClick={() => setEscrowOpen(true)}
                disabled={!!land.agentId && land.agentId === user?.uid}
              >
                <Shield className="h-4 w-4 mr-2" />
                Buy via Escrow
              </Button>

              <Button
                variant="outline"
                className="w-full border-2 border-primary text-primary hover:bg-primary hover:text-white bg-transparent font-semibold h-11 transition-colors"
                onClick={handleMessage}
              >
                <><MessageSquare className="h-4 w-4 mr-2" />Message Seller</>
              </Button>

              <div className="flex items-start gap-2 bg-primary/5 border border-primary/15 rounded-xl px-3 py-2.5 mt-1">
                <Shield className="h-3.5 w-3.5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  <span className="font-semibold text-primary">Escrow protects you.</span>{" "}
                  Funds held securely until land is transferred to your name.
                </p>
              </div>
            </div>

            {/* Specifications */}
            <div className="border border-border rounded-2xl p-5 bg-white dark:bg-[hsl(213,50%,11%)] shadow-sm">
              <p className="text-xs font-semibold text-foreground uppercase tracking-wide mb-3">Land Details</p>
              <div className="space-y-2.5 text-sm">
                {[
                  { label: "Total Area", value: `${land.size} acres` },
                  { label: "Land Type", value: land.type },
                  { label: "Availability", value: `For ${land.availability}` },
                  ...(land.pricePerSqFt ? [{ label: "Price / sq ft", value: convertAndFormat(land.pricePerSqFt) }] : []),
                  ...(land.ref ? [{ label: "Reference", value: land.ref }] : []),
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-semibold text-foreground text-right">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Agent Card */}
            {land.agentName && (
              <div className="border border-border rounded-2xl p-5 bg-white dark:bg-[hsl(213,50%,11%)] shadow-sm">
                <p className="text-xs font-semibold text-foreground uppercase tracking-wide mb-4">Listed By</p>
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative h-12 w-12 rounded-full overflow-hidden bg-muted flex-shrink-0">
                    {land.agentPhoto ? (
                      <Image src={land.agentPhoto} alt={land.agentName} fill className="object-cover" />
                    ) : (
                      <div className="h-full flex items-center justify-center bg-primary/10">
                        <span className="text-primary font-bold text-sm">
                          {land.agentName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground text-sm leading-tight">{land.agentName}</p>
                    {land.agentTitle && <p className="text-xs text-muted-foreground">{land.agentTitle}</p>}
                    {land.agentRating && land.agentReviews && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-xs text-muted-foreground">{land.agentRating} · {land.agentReviews} reviews</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  {land.agentPhone && (
                    <a href={`https://wa.me/${land.agentPhone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" className="w-full border-green-600 text-green-600 hover:bg-green-600 hover:text-white bg-transparent text-sm h-9 transition-colors">
                        <Phone className="h-3.5 w-3.5 mr-2" />
                        WhatsApp
                      </Button>
                    </a>
                  )}
                  {land.agentEmail && (
                    <a href={`mailto:${land.agentEmail}`}>
                      <Button variant="outline" className="w-full bg-transparent text-sm h-9">
                        <Mail className="h-3.5 w-3.5 mr-2" />
                        Email Agent
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Mobile sticky CTA ──────────────────────────────────────────────── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-[hsl(213,50%,11%)] border-t border-border px-4 py-3 flex gap-2">
        <Button
          className="flex-1 bg-primary hover:bg-primary/90 text-white font-semibold h-11"
          onClick={() => setEscrowOpen(true)}
          disabled={!!land.agentId && land.agentId === user?.uid}
        >
          <Shield className="h-4 w-4 mr-2" />
          Buy via Escrow
        </Button>
        <Button
          variant="outline"
          className="flex-1 border-2 border-primary text-primary hover:bg-primary hover:text-white bg-transparent font-semibold h-11 transition-colors"
          onClick={handleMessage}
        >
          <><MessageSquare className="h-4 w-4 mr-2" />Message</>
        </Button>
      </div>
      <div className="lg:hidden h-20" />

      {/* Modals */}
      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        propertyTitle={land.name}
        propertyUrl={`/lands/${land.id}`}
        propertyImage={land.images?.[0]}
        propertyPrice={convertAndFormat(land.price)}
      />

      {land.agentId && (
        <EscrowRequestDialog
          open={escrowOpen}
          onClose={() => setEscrowOpen(false)}
          propertyId={land.id}
          propertyTitle={land.name}
          propertyType="land"
          sellerId={land.agentId}
          sellerName={land.agentName || "Seller"}
          sellerEmail={land.agentEmail}
          price={land.price}
        />
      )}

      {/* In-app messaging drawer */}
      <MessageDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} target={messageTarget} />
    </div>
  )
}
