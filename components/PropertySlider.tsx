"use client";

import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import { ChevronLeft, ChevronRight, Building2 } from "lucide-react";
import { PropertyCard } from "./PropertyCard";

import "swiper/css";
import "swiper/css/navigation";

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

interface PropertySliderProps {
  properties: Property[];
  isLoading?: boolean;
  isError?: boolean;
}

export function PropertySlider({ properties, isLoading = false, isError = false }: PropertySliderProps) {
  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-40 rounded-2xl bg-muted/50 border border-border gap-2 text-center px-4">
        <p className="text-sm font-medium text-foreground">No listings available right now</p>
        <p className="text-xs text-muted-foreground">We're still growing our catalogue — check back soon for new properties in this category.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-2xl bg-muted animate-pulse h-72" />
        ))}
      </div>
    );
  }

  if (!properties.length) {
    return (
      <div className="flex flex-col items-center justify-center h-48 rounded-2xl bg-muted/50 border border-border gap-3">
        <Building2 className="h-10 w-10 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">No listings yet. Check back soon.</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <Swiper
        modules={[Navigation]}
        spaceBetween={20}
        slidesPerView={1}
        navigation={{
          nextEl: ".swiper-btn-next",
          prevEl: ".swiper-btn-prev",
        }}
        breakpoints={{
          480: { slidesPerView: 1.5 },
          640: { slidesPerView: 2 },
          1024: { slidesPerView: 3 },
          1280: { slidesPerView: 4 },
        }}
        className="pb-2"
      >
        {properties.map((property) => (
          <SwiperSlide key={property.id}>
            <PropertyCard
              id={property.id}
              image={property.image}
              price={property.price}
              title={property.title}
              description={property.description}
              link={property.link}
              bedrooms={property.bedrooms}
              bathrooms={property.bathrooms}
              area={property.area}
              location={property.location}
              agentName={property.agentName}
              listingType={property.listingType}
            />
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Navigation buttons */}
      <button className="swiper-btn-prev absolute left-0 top-1/2 z-10 -translate-y-1/2 -translate-x-4 flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-slate-800 shadow-lg border border-border hover:bg-primary hover:text-white transition-colors disabled:opacity-30">
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button className="swiper-btn-next absolute right-0 top-1/2 z-10 -translate-y-1/2 translate-x-4 flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-slate-800 shadow-lg border border-border hover:bg-primary hover:text-white transition-colors disabled:opacity-30">
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
