"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  MapPin,
  Bed,
  Bath,
  Square,
  Heart,
  Shield,
  Star,
  TrendingUp,
  ArrowRight,
  UtensilsCrossed,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { useI18n } from "@/lib/i18n/context"
import { cn } from "@/lib/utils"
import { getFeaturedProperties, subscribeToProperties, type ListedProperty } from "@/lib/store/properties"

export function FeaturedProperties() {
  const { t, isRtl } = useI18n()
  const [favorites, setFavorites] = useState<number[]>([])
  const [properties, setProperties] = useState<ListedProperty[]>([])

  // Load properties from store on mount and subscribe to updates
  useEffect(() => {
    const loadProperties = () => {
      setProperties(getFeaturedProperties())
    }
    
    loadProperties()
    
    // Subscribe to property changes
    const unsubscribe = subscribeToProperties(loadProperties)
    return () => unsubscribe()
  }, [])

  const toggleFavorite = (id: number, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((fid) => fid !== id) : [...prev, id]
    )
  }

  const visibleProperties = properties

  return (
    <section className="py-20 px-4 bg-muted/30">
      <div className="container mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className={cn("text-center mb-12", isRtl && "font-urdu")}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
            Discover What You Love
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover verified rental properties across Pakistan with AI-powered trust scores
          </p>
        </motion.div>

        {/* Properties Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProperties.map((property, index) => (
            <motion.div
              key={property.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Link href={`/properties/${property.id}`}>
                <Card className="group overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer h-full">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={property.image}
                      alt={property.title}
                      className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex gap-2">
                      {property.featured && (
                        <Badge className="bg-amber-500">Featured</Badge>
                      )}
                      {property.verified && (
                        <Badge className="bg-emerald-500 gap-1">
                          <Shield className="h-3 w-3" />
                          Verified
                        </Badge>
                      )}
                    </div>

                    {/* Trust Score */}
                    <div className="absolute top-3 right-3">
                      <Badge
                        variant="secondary"
                        className="bg-background/90 backdrop-blur gap-1"
                      >
                        <TrendingUp className="h-3 w-3 text-emerald-500" />
                        {property.trustScore}%
                      </Badge>
                    </div>

                    {/* Favorite Button */}
                    <Button
                      variant="secondary"
                      size="icon"
                      className="absolute bottom-3 right-3 h-9 w-9 bg-background/90 backdrop-blur opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => toggleFavorite(property.id, e)}
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          favorites.includes(property.id)
                            ? "fill-red-500 text-red-500"
                            : ""
                        }`}
                      />
                    </Button>
                  </div>

                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div>
                        <h3 className="font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                          {property.title}
                        </h3>
                        <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          <span className="truncate">{property.address}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
                        <div className="flex items-center gap-1">
                          <Bed className="h-4 w-4" />
                          <span>{property.bedrooms}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Bath className="h-4 w-4" />
                          <span>{property.bathrooms}</span>
                        </div>
                        {property.kitchens && (
                          <div className="flex items-center gap-1">
                            <UtensilsCrossed className="h-4 w-4" />
                            <span>{property.kitchens}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Square className="h-4 w-4" />
                          <span>{property.area} sq.ft</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-border">
                        <div>
                          <p className="text-xl font-bold text-foreground">
                            PKR {property.rent.toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            per month
                          </p>
                        </div>
                        <div className="flex items-center gap-1 text-sm">
                          <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                          <span className="font-medium">{property.rating}</span>
                          <span className="text-muted-foreground">
                            ({property.reviews})
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* View All Button */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Link href="/properties">
            <Button size="lg" variant="outline" className="gap-2">
              View All Properties
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
