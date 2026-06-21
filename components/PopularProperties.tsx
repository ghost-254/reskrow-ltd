"use client";

import { useEffect, useState } from "react";
import { collection, query, where, orderBy, limit, getDocs, Query } from "firebase/firestore";
import { db } from "@/utils/firebase/config";
import { PropertySlider } from "./PropertySlider";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface Property {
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

/** Try a query; if it fails (e.g. missing composite index), fall back to no orderBy */
async function safeFetch(primaryQ: Query, fallbackQ: Query) {
  try {
    const snap = await getDocs(primaryQ);
    return snap.docs;
  } catch {
    const snap = await getDocs(fallbackQ);
    return snap.docs;
  }
}

function mapDoc(doc: any): Property {
  const d = doc.data();
  return {
    id: doc.id,
    title: d.title || d.name || "Untitled Property",
    description: d.description || "",
    price: Number(d.price) || 0,
    image: Array.isArray(d.images) && d.images.length > 0 ? d.images[0] : "/placeholder.jpg",
    link: `/properties/${doc.id}`,
    bedrooms: d.bedrooms,
    bathrooms: d.bathrooms,
    area: d.area,
    location: [d.city, d.country].filter(Boolean).join(", "),
    agentName: d.agentName,
    listingType: d.listingType,
  };
}

/** Fetch properties by type — tries both lowercase and title-case variants */
async function fetchByType(type: string): Promise<Property[]> {
  // Try lowercase first, then capitalized (e.g. "residential" or "Residential")
  const variants = [type, type.charAt(0).toUpperCase() + type.slice(1)];

  for (const variant of variants) {
    try {
      // Primary: with orderBy (needs composite index)
      const withOrder = query(
        collection(db, "properties"),
        where("propertyType", "==", variant),
        orderBy("createdAt", "desc"),
        limit(8)
      );
      // Fallback: without orderBy (no index needed)
      const noOrder = query(
        collection(db, "properties"),
        where("propertyType", "==", variant),
        limit(8)
      );

      const docs = await safeFetch(withOrder, noOrder);
      if (docs.length > 0) return docs.map(mapDoc);
    } catch {
      // try next variant
    }
  }
  return [];
}

async function fetchLands(): Promise<Property[]> {
  try {
    const withOrder = query(
      collection(db, "lands"),
      orderBy("createdAt", "desc"),
      limit(8)
    );
    const noOrder = query(collection(db, "lands"), limit(8));
    const docs = await safeFetch(withOrder, noOrder);
    return docs.map((doc: any) => {
      const d = doc.data();
      return {
        id: doc.id,
        title: d.name || d.title || "Untitled Land",
        description: d.description || "",
        price: Number(d.price) || 0,
        image: Array.isArray(d.images) && d.images.length > 0 ? d.images[0] : "/placeholder.jpg",
        link: `/lands/${doc.id}`,
        location: [d.city, d.country].filter(Boolean).join(", "),
        agentName: d.agentName,
        listingType: d.availability || "For Sale",
      };
    });
  } catch {
    return [];
  }
}

interface SectionState {
  data: Property[];
  loading: boolean;
  error: boolean;
}

const emptyState: SectionState = { data: [], loading: true, error: false };

export function PopularProperties() {
  const [residential, setResidential] = useState<SectionState>(emptyState);
  const [commercial, setCommercial] = useState<SectionState>(emptyState);
  const [industrial, setIndustrial] = useState<SectionState>(emptyState);
  const [lands, setLands] = useState<SectionState>(emptyState);

  useEffect(() => {
    fetchByType("residential")
      .then((data) => setResidential({ data, loading: false, error: false }))
      .catch(() => setResidential({ data: [], loading: false, error: true }));

    fetchByType("commercial")
      .then((data) => setCommercial({ data, loading: false, error: false }))
      .catch(() => setCommercial({ data: [], loading: false, error: true }));

    fetchByType("industrial")
      .then((data) => setIndustrial({ data, loading: false, error: false }))
      .catch(() => setIndustrial({ data: [], loading: false, error: true }));

    fetchLands()
      .then((data) => setLands({ data, loading: false, error: false }))
      .catch(() => setLands({ data: [], loading: false, error: true }));
  }, []);

  const sections = [
    { key: "residential", title: "Residential Properties", state: residential, href: "/properties?type=residential" },
    { key: "commercial", title: "Commercial Properties", state: commercial, href: "/properties?type=commercial" },
    { key: "industrial", title: "Industrial Properties", state: industrial, href: "/properties?type=industrial" },
    { key: "lands", title: "Land & Plots", state: lands, href: "/properties?type=land" },
  ];

  return (
    <section className="py-16 bg-[hsl(213,20%,97%)] dark:bg-[hsl(213,40%,10%)]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 accent-bar-center">
          <p className="text-[hsl(43,65%,47%)] font-semibold text-xs uppercase tracking-[0.15em] mb-3">
            Browse Our Listings
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
            Featured Properties
          </h2>
          <p className="text-muted-foreground mt-3 max-w-lg mx-auto text-sm leading-relaxed">
            Explore our curated selection of verified properties across Kenya — from Nairobi apartments to Rift Valley estates.
          </p>
        </div>

        <div className="space-y-16">
          {sections.map(({ key, title, state, href }) => (
            <div key={key}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl sm:text-2xl font-bold text-foreground" style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
                  {title}
                </h3>
                <Link href={href} className="flex items-center gap-1 text-sm font-medium text-primary hover:text-[hsl(43,65%,47%)] transition-colors">
                  View all <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <PropertySlider
                properties={state.data}
                isLoading={state.loading}
                isError={state.error}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
