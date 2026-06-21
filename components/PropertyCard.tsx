import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Bed, Bath, Ruler, MapPin } from "lucide-react";
import { getListingBadge, formatKsh } from "@/lib/listing";

interface PropertyCardProps {
  id: string;
  image: string;
  price: number;
  title: string;
  description: string;
  link: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  location?: string;
  agentName?: string;
  listingType?: string;
}

export function PropertyCard({
  image,
  price,
  title,
  description,
  link,
  bedrooms,
  bathrooms,
  area,
  location,
  agentName,
  listingType,
}: PropertyCardProps) {
  const badge = getListingBadge(listingType);

  return (
    <Link href={link || "#"} className="group block h-full">
      <div className="property-card-hover rounded-2xl overflow-hidden bg-card border border-border shadow-sm h-full flex flex-col">
        {/* Image */}
        <div className="relative h-48 overflow-hidden flex-shrink-0">
          <Image
            src={image || "/placeholder.jpg"}
            alt={title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

          {/* Listing type badge — uniform across the app */}
          <Badge className={`absolute top-3 left-3 text-[11px] font-semibold tracking-wide border-0 ${badge.className}`}>
            {badge.label}
          </Badge>

          {/* Price badge */}
          <div className="absolute bottom-3 left-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm rounded-lg px-3 py-1.5 shadow">
            <span className="text-sm font-bold text-foreground">{formatKsh(price)}</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1 gap-2">
          <h3 className="font-semibold text-base text-foreground group-hover:text-primary transition-colors line-clamp-1 leading-snug" style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
            {title}
          </h3>

          {location && (
            <div className="flex items-center gap-1 text-muted-foreground">
              <MapPin size={12} className="flex-shrink-0" />
              <span className="text-xs truncate">{location}</span>
            </div>
          )}

          <p className="text-muted-foreground text-xs line-clamp-2 flex-1">{description}</p>

          {(bedrooms || bathrooms || area) && (
            <div className="flex items-center gap-3 pt-2 border-t border-border text-xs text-muted-foreground">
              {bedrooms != null && (
                <div className="flex items-center gap-1">
                  <Bed size={12} />
                  <span>{bedrooms} bed</span>
                </div>
              )}
              {bathrooms != null && (
                <div className="flex items-center gap-1">
                  <Bath size={12} />
                  <span>{bathrooms} bath</span>
                </div>
              )}
              {area != null && (
                <div className="flex items-center gap-1">
                  <Ruler size={12} />
                  <span>{area} sq ft</span>
                </div>
              )}
            </div>
          )}

          {agentName && (
            <p className="text-xs text-muted-foreground/70 mt-1">
              Listed by <span className="font-medium text-muted-foreground">{agentName}</span>
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
