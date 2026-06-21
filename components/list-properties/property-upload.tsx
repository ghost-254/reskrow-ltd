//compoments/list-properties/property-upload.tsx


"use client"
import { Button } from "@/components/ui/button"
import PropertyForm from "./property-form"
import { ArrowLeft } from "lucide-react"

interface PropertyUploadProps {
  onBack: () => void
  propertyCategory: string
}

export default function PropertyUpload({ onBack, propertyCategory }: PropertyUploadProps) {
  return (
    <div className="min-h-screen bg-[hsl(213,20%,97%)] dark:bg-[hsl(213,45%,7%)] py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        <Button onClick={onBack} variant="ghost" className="mb-6 flex items-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to selection
        </Button>

        <div className="mb-8">
          <p className="text-[hsl(43,65%,47%)] font-semibold text-xs uppercase tracking-[0.15em] mb-2 capitalize">{propertyCategory} Listing</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
            List Your Property
          </h1>
          <p className="text-muted-foreground text-sm">Fill out the details below to create your listing. Fields marked with * are required.</p>
        </div>

        <PropertyForm propertyCategory={propertyCategory} />
      </div>
    </div>
  )
}
