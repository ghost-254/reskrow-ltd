//components/list-properties/land-upload-new.tsx

"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import LandForm from "./landform"
import { ArrowLeft } from "lucide-react"

interface LandUploadProps {
  onBack: () => void
}

export default function LandUpload({ onBack }: LandUploadProps) {
  return (
    <div className="min-h-screen bg-[hsl(213,20%,97%)] dark:bg-[hsl(213,45%,7%)] py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <Button onClick={onBack} variant="ghost" className="mb-6 flex items-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to selection
        </Button>

        <div className="mb-8">
          <p className="text-[hsl(43,65%,47%)] font-semibold text-xs uppercase tracking-[0.15em] mb-2">Land Listing</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
            List Your Land
          </h1>
          <p className="text-muted-foreground text-sm">Fill out the details below to create your land listing. Fields marked with * are required.</p>
        </div>

        <Card className="shadow-sm border border-border">
          <CardContent className="p-6 sm:p-8">
            <LandForm />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
