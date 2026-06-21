//app/properties/page.tsx

"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Search,
  MapPin,
  Bed,
  Bath,
  Ruler,
  Heart,
  Share2,
  Car,
  Calendar,
  Building,
  Home,
  Shield,
  MessageSquare,
  Loader2,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { collection, getDocs, query, orderBy } from "firebase/firestore"
import { db, auth } from "@/utils/firebase/config"
import { useAuthState } from "react-firebase-hooks/auth"
import { LoadingSpinner } from "@/components/LoadingSpinner"
import { useCurrency } from "@/hooks/useCurrency"
import { useFavorites } from "@/hooks/useFavorites"
import { ShareModal } from "@/components/ShareModal"
import { MessageDrawer, type MessageTarget } from "@/components/MessageDrawer"
import { getListingBadge } from "@/lib/listing"
import { useToast } from "@/hooks/use-toast"

interface Property {
  id: string
  // Basic Information
  title: string
  description: string
  propertyType: string
  listingType: string
  price: number
  priceType?: string

  // Location
  address: string
  city: string
  state: string
  zipCode: string
  country: string
  coordinates?: { lat: number; lng: number }

  // Property Details
  bedrooms: number
  bathrooms: number
  area: number
  lotSize?: number
  yearBuilt?: number
  floors?: number

  // Features & Amenities
  features: string[]
  amenities: string[]
  appliances: string[]
  utilities: string[]

  // Building Information
  buildingName?: string
  buildingAge?: number
  totalFloors?: number
  floorNumber?: number

  // Parking & Transportation
  parkingSpaces?: number
  parkingType?: string
  nearbyTransport: string[]

  // Financial
  maintenanceFee?: number
  propertyTax?: number
  hoaFees?: number

  // Media & Agent
  images: string[]
  virtualTour?: string
  floorPlan?: string
  agentId?: string
  agentName: string
  agentPhone: string
  agentEmail: string
  agentPhoto?: string

  // Metadata
  createdAt: any
  updatedAt: any
  status: string
  featured?: boolean
}

interface Land {
  id: string
  name: string
  description: string
  price: string
  size: string
  type: string
  address: string
  city: string
  state: string
  zipCode: string
  country: string
  coordinates?: { lat: number; lng: number }
  availability: string
  zoning?: string
  utilities: string[]
  access: string[]
  features: string[]
  images: string[]
  agentName: string
  agentPhone: string
  agentEmail: string
  agentPhoto?: string
  createdAt: any
  updatedAt: any
  status: string
}

export default function PropertiesPage() {
  const [activeTab, setActiveTab] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [priceRange, setPriceRange] = useState("all")
  const [propertyType, setPropertyType] = useState("all")
  const [sortBy, setSortBy] = useState("newest")

  const [properties, setProperties] = useState<Property[]>([])
  const [lands, setLands] = useState<Land[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [messageTarget, setMessageTarget] = useState<MessageTarget | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const { convertAndFormat, loading: currencyLoading } = useCurrency()
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites()
  const [user] = useAuthState(auth)
  const router = useRouter()
  const { toast } = useToast()
  const [shareModal, setShareModal] = useState<{
    isOpen: boolean
    property?: Property | Land
    type?: "property" | "land"
  }>({ isOpen: false })

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      setError(null)

      try {
        // Fetch properties
        const propertiesQuery = query(collection(db, "properties"), orderBy("createdAt", "desc"))
        const propertiesSnapshot = await getDocs(propertiesQuery)
        const propertiesData = propertiesSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Property[]

        // Fetch lands
        const landsQuery = query(collection(db, "lands"), orderBy("createdAt", "desc"))
        const landsSnapshot = await getDocs(landsQuery)
        const landsData = landsSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Land[]

        setProperties(propertiesData)
        setLands(landsData)
      } catch (err) {
        console.error("Error fetching data:", err)
        setError("Failed to load properties. Please try again.")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const filteredProperties = properties.filter((property) => {
    const matchesSearch =
      property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.description.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesType = propertyType === "all" || property.propertyType === propertyType

    const matchesTab =
      activeTab === "all" ||
      (activeTab === "sale" && property.listingType === "For Sale") ||
      (activeTab === "rent" && property.listingType === "For Rent") ||
      (activeTab === "lease" && property.listingType === "For Lease")

    const matchesPrice = (() => {
      if (priceRange === "all") return true
      const price = property.price
      switch (priceRange) {
        case "0-1000000":
          return price < 1000000
        case "1000000-5000000":
          return price >= 1000000 && price < 5000000
        case "5000000-10000000":
          return price >= 5000000 && price < 10000000
        case "10000000+":
          return price >= 10000000
        default:
          return true
      }
    })()

    return matchesSearch && matchesType && matchesTab && matchesPrice
  })

  const handleFavoriteToggle = async (property: Property | Land, type: "property" | "land") => {
    const propertyId = property.id

    if (isFavorite(propertyId)) {
      await removeFromFavorites(propertyId)
    } else {
      await addToFavorites(propertyId, type, {
        title: "title" in property ? property.title : property.name,
        price: typeof property.price === "string" ? Number(property.price) : property.price,
        image: property.images?.[0] || "",
        address: property.address || "",
      })
    }
  }

  const handleShare = (property: Property | Land, type: "property" | "land") => {
    setShareModal({ isOpen: true, property, type })
  }

  const handleMessage = (property: Property) => {
    if (!user) { router.push("/auth?tab=signin"); return }

    if (property.agentId && property.agentId === user.uid) {
      toast({ title: "This is your own listing", description: "You can't message yourself." })
      return
    }

    // Always open the in-app chat drawer. The drawer handles a missing
    // seller account gracefully (no WhatsApp, no dead-ends).
    setMessageTarget({
      propertyId: property.id,
      propertyTitle: property.title,
      propertyImage: property.images?.[0] || "",
      sellerId: property.agentId || "",
      sellerName: property.agentName || "Seller",
    })
    setDrawerOpen(true)
  }

  /* ── Redesigned property card ───────────────────────────────── */
  const PropertyCard = ({ property }: { property: Property }) => (
    <Card className="group hover:shadow-xl transition-all duration-300 border-0 shadow-md overflow-hidden">
      <div className="relative">
        <Image
          src={property.images?.[0] || "/placeholder.svg?height=250&width=400&query=modern property"}
          alt={property.title || "Property"}
          width={400}
          height={250}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge className={`border-0 text-[11px] font-semibold ${getListingBadge(property.listingType).className}`}>
            {getListingBadge(property.listingType).label}
          </Badge>
          {property.featured && <Badge className="bg-accent hover:bg-accent/90 text-white border-0 text-[11px] font-semibold">Featured</Badge>}
        </div>
        <div className="absolute top-3 right-3 flex gap-2">
          <Button
            size="icon"
            variant="secondary"
            className={`h-8 w-8 bg-white/90 hover:bg-white transition-colors ${
              isFavorite(property.id) ? "text-red-500" : "text-muted-foreground"
            }`}
            onClick={() => handleFavoriteToggle(property, "property")}
          >
            <Heart className={`h-4 w-4 ${isFavorite(property.id) ? "fill-current" : ""}`} />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="h-8 w-8 bg-white/90 hover:bg-white"
            onClick={() => handleShare(property, "property")}
          >
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">
            <Link href={`/properties/${property.id}`}>{property.title || "Untitled Property"}</Link>
          </h3>
          <div className="text-right">
            <div className="text-xl font-bold text-primary">
              {currencyLoading ? "Loading..." : convertAndFormat(property.price || 0)}
            </div>
            {property.priceType === "monthly" && <div className="text-sm text-muted-foreground">per month</div>}
            {property.maintenanceFee && (
              <div className="text-xs text-muted-foreground">
                +{currencyLoading ? "Loading..." : convertAndFormat(property.maintenanceFee)}/mo maintenance
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center text-muted-foreground mb-3">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="text-sm">
            {property.address || "Address not specified"}, {property.city || "City not specified"}
          </span>
        </div>

        <div className="flex items-center gap-4 mb-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Bed className="h-4 w-4" />
            <span>{property.bedrooms || 0} BD</span>
          </div>
          <div className="flex items-center gap-1">
            <Bath className="h-4 w-4" />
            <span>{property.bathrooms || 0} BA</span>
          </div>
          <div className="flex items-center gap-1">
            <Ruler className="h-4 w-4" />
            <span>{property.area || 0} SF</span>
          </div>
          {property.parkingSpaces && (
            <div className="flex items-center gap-1">
              <Car className="h-4 w-4" />
              <span>{property.parkingSpaces}</span>
            </div>
          )}
        </div>

        {(property.buildingName || property.yearBuilt) && (
          <div className="flex items-center gap-4 mb-3 text-sm text-muted-foreground">
            {property.buildingName && (
              <div className="flex items-center gap-1">
                <Building className="h-4 w-4" />
                <span>{property.buildingName}</span>
              </div>
            )}
            {property.yearBuilt && (
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>Built {property.yearBuilt}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-1 mb-4">
          {property.features?.slice(0, 3).map((feature, index) => (
            <Badge key={index} variant="secondary" className="text-xs">
              {feature}
            </Badge>
          ))}
          {property.amenities?.slice(0, 2).map((amenity, index) => (
            <Badge key={`amenity-${index}`} variant="outline" className="text-xs">
              {amenity}
            </Badge>
          ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center overflow-hidden">
              {property.agentPhoto ? (
                <Image
                  src={property.agentPhoto || "/placeholder.svg"}
                  alt={property.agentName || "Agent"}
                  width={32}
                  height={32}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs font-semibold text-primary">
                  {property.agentName
                    ? property.agentName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                    : "AG"}
                </span>
              )}
            </div>
            <div>
              <div className="text-sm font-medium text-foreground">{property.agentName || "Agent"}</div>
              <div className="text-xs text-muted-foreground">
                Updated: {property.updatedAt?.toDate?.()?.toLocaleDateString() || "Recently"}
              </div>
            </div>
          </div>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="outline"
              className="h-8 px-2 bg-transparent border-primary text-primary hover:bg-primary hover:text-white transition-colors"
              onClick={() => handleMessage(property)}
            >
              <MessageSquare className="h-3 w-3 mr-1" />Message
            </Button>
            <Link href={`/properties/${property.id}`}>
              <Button size="sm" className="h-8 px-2 bg-primary text-white hover:bg-primary/90">
                <Shield className="h-3 w-3 mr-1" />
                Escrow
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  const LandCard = ({ land }: { land: Land }) => (
    <Card className="group hover:shadow-xl transition-all duration-300 border-0 shadow-md overflow-hidden">
      <div className="relative">
        <Image
          src={land.images?.[0] || "/placeholder.svg?height=250&width=400&query=land plot"}
          alt={land.name || "Land"}
          width={400}
          height={250}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3">
          <Badge className={`border-0 text-[11px] font-semibold ${getListingBadge(land.availability).className}`}>
            {getListingBadge(land.availability).label}
          </Badge>
        </div>
        <div className="absolute top-3 right-3 flex gap-2">
          <Button
            size="icon"
            variant="secondary"
            className={`h-8 w-8 bg-white/90 hover:bg-white transition-colors ${
              isFavorite(land.id) ? "text-red-500" : "text-muted-foreground"
            }`}
            onClick={() => handleFavoriteToggle(land, "land")}
          >
            <Heart className={`h-4 w-4 ${isFavorite(land.id) ? "fill-current" : ""}`} />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="h-8 w-8 bg-white/90 hover:bg-white"
            onClick={() => handleShare(land, "land")}
          >
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">
            <Link href={`/lands/${land.id}`}>{land.name || "Untitled Land"}</Link>
          </h3>
          <div className="text-right">
            <div className="text-xl font-bold text-primary">
              {currencyLoading ? "Loading..." : convertAndFormat(Number(land.price || 0))}
            </div>
          </div>
        </div>

        <div className="flex items-center text-muted-foreground mb-3">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="text-sm">
            {land.address || "Address not specified"}, {land.city || "City not specified"}
          </span>
        </div>

        <div className="flex items-center gap-4 mb-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Ruler className="h-4 w-4" />
            <span>{land.size || "Size not specified"} acres</span>
          </div>
          <div className="flex items-center gap-1">
            <Home className="h-4 w-4" />
            <span className="font-medium">{land.type || "Type not specified"}</span>
          </div>
          {land.zoning && (
            <div>
              <span className="text-xs bg-muted px-2 py-1 rounded">{land.zoning}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-1 mb-4">
          {land.features?.slice(0, 3).map((feature, index) => (
            <Badge key={index} variant="secondary" className="text-xs">
              {feature}
            </Badge>
          ))}
          {land.utilities?.slice(0, 2).map((utility, index) => (
            <Badge key={`utility-${index}`} variant="outline" className="text-xs">
              {utility}
            </Badge>
          ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center overflow-hidden">
              {land.agentPhoto ? (
                <Image
                  src={land.agentPhoto || "/placeholder.svg"}
                  alt={land.agentName || "Agent"}
                  width={32}
                  height={32}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs font-semibold text-primary">
                  {land.agentName
                    ? land.agentName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                    : "AG"}
                </span>
              )}
            </div>
            <div>
              <div className="text-sm font-medium text-foreground">{land.agentName || "Agent"}</div>
              <div className="text-xs text-muted-foreground">
                Updated: {land.updatedAt?.toDate?.()?.toLocaleDateString() || "Recently"}
              </div>
            </div>
          </div>
          <div className="flex gap-1">
            <Link href={`/lands/${land.id}`}>
              <Button size="sm" variant="outline" className="h-8 px-2 bg-transparent border-primary text-primary hover:bg-primary hover:text-white transition-colors">
                <MessageSquare className="h-3 w-3 mr-1" />
                Enquire
              </Button>
            </Link>
            <Link href={`/lands/${land.id}`}>
              <Button size="sm" className="h-8 px-2 bg-primary text-white hover:bg-primary/90">
                <Shield className="h-3 w-3 mr-1" />
                Escrow
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <LoadingSpinner size={44} />
          <p className="text-sm text-muted-foreground">Loading properties…</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-destructive text-sm">{error}</p>
          <Button onClick={() => window.location.reload()} variant="outline">Try Again</Button>
        </div>
      </div>
    )
  }

  const allVisible = activeTab === "land"
    ? lands
    : activeTab === "sale"
      ? filteredProperties.filter((p) => p.listingType === "For Sale")
      : activeTab === "rent"
        ? filteredProperties.filter((p) => p.listingType === "For Rent")
        : null // "all" handled separately

  return (
    <div className="min-h-screen bg-white dark:bg-[hsl(213,45%,7%)]">

      {/* ── Page Hero ─────────────────────────────────────────────── */}
      <div className="bg-primary dark:bg-[hsl(213,55%,7%)] py-10 sm:py-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="text-[hsl(43,65%,60%)] text-xs font-semibold uppercase tracking-[0.15em] mb-2">
                Real Estate
              </p>
              <h1
                className="text-3xl sm:text-4xl font-bold text-white"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
              >
                Browse Properties
              </h1>
              <p className="text-white/60 text-sm mt-1">
                {filteredProperties.length + lands.length} listing{filteredProperties.length + lands.length !== 1 ? "s" : ""} available
              </p>
            </div>
            <Link href="/properties/create">
              <Button className="bg-[hsl(43,65%,47%)] hover:bg-[hsl(43,65%,42%)] text-white font-semibold w-full sm:w-auto">
                + List Your Property
              </Button>
            </Link>
          </div>

          {/* ── Search + Filters ── */}
          <div className="mt-6 bg-white dark:bg-[hsl(213,50%,12%)] rounded-2xl p-3 sm:p-4 flex flex-col lg:flex-row gap-3 w-full">
            {/* min-w-0 lets the input shrink so the filters never overflow */}
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by location, name…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl bg-muted dark:bg-[hsl(213,40%,15%)] text-foreground placeholder:text-muted-foreground border-0 outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div className="flex gap-2 w-full lg:w-auto flex-shrink-0">
              <Select value={priceRange} onValueChange={setPriceRange}>
                <SelectTrigger className="h-10 text-sm rounded-xl flex-1 lg:flex-none lg:w-[150px]">
                  <SelectValue placeholder="Price Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any Price</SelectItem>
                  <SelectItem value="0-1000000">Under KSh 1M</SelectItem>
                  <SelectItem value="1000000-5000000">KSh 1M – 5M</SelectItem>
                  <SelectItem value="5000000-10000000">KSh 5M – 10M</SelectItem>
                  <SelectItem value="10000000+">Above KSh 10M</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-10 text-sm rounded-xl flex-1 lg:flex-none lg:w-[150px]">
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price-low">Price: Low–High</SelectItem>
                  <SelectItem value="price-high">Price: High–Low</SelectItem>
                  <SelectItem value="area">Largest Area</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tab pills ─────────────────────────────────────────────── */}
      <div className="sticky top-16 z-30 bg-white dark:bg-[hsl(213,50%,11%)] border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 overflow-x-auto py-2 scrollbar-hide">
            {[
              { value: "all", label: "All" },
              { value: "sale", label: "For Sale" },
              { value: "rent", label: "For Rent" },
              { value: "land", label: "Land & Plots" },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 ${
                  activeTab === tab.value
                    ? "bg-primary text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Grid ──────────────────────────────────────────────────── */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {activeTab === "all" ? (
          <div className="space-y-10">
            {filteredProperties.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-foreground mb-5 flex items-center gap-2">
                  <span className="h-4 w-1 bg-[hsl(43,65%,47%)] rounded-full inline-block" />
                  Properties ({filteredProperties.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredProperties.map((p) => <PropertyCard key={p.id} property={p} />)}
                </div>
              </div>
            )}
            {lands.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-foreground mb-5 flex items-center gap-2">
                  <span className="h-4 w-1 bg-green-500 rounded-full inline-block" />
                  Land & Plots ({lands.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {lands.map((l) => <LandCard key={l.id} land={l} />)}
                </div>
              </div>
            )}
          </div>
        ) : activeTab === "land" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {lands.map((l) => <LandCard key={l.id} land={l} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {(allVisible as Property[]).map((p) => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}

        {/* Empty state */}
        {filteredProperties.length === 0 && lands.length === 0 && (
          <div className="text-center py-20">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Search className="h-7 w-7 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-1">No listings match your search</h3>
            <p className="text-sm text-muted-foreground mb-6">Try clearing your filters to see all properties.</p>
            <Button
              variant="outline"
              onClick={() => { setSearchTerm(""); setPropertyType("all"); setPriceRange("all"); setActiveTab("all") }}
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>

      {/* Share Modal */}
      <ShareModal
        isOpen={shareModal.isOpen}
        onClose={() => setShareModal({ isOpen: false })}
        propertyTitle={shareModal.property ? ("title" in shareModal.property ? shareModal.property.title : shareModal.property.name) : ""}
        propertyUrl={shareModal.property ? `/${shareModal.type === "property" ? "properties" : "lands"}/${shareModal.property.id}` : ""}
        propertyImage={shareModal.property?.images?.[0]}
        propertyPrice={shareModal.property ? (currencyLoading ? "Loading…" : convertAndFormat(typeof shareModal.property.price === "string" ? Number(shareModal.property.price) : shareModal.property.price)) : ""}
      />

      {/* In-app messaging drawer */}
      <MessageDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} target={messageTarget} />
    </div>
  )
}

