"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  Search,
  Filter,
  MapPin,
  Bed,
  Bath,
  Square,
  Heart,
  Share2,
  ChevronDown,
  Grid3X3,
  List,
  SlidersHorizontal,
  Shield,
  Star,
  TrendingUp,
  X,
  Loader,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import apiClient from "@/lib/api-client"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Navbar } from "@/components/marketing/navbar"
import { Footer } from "@/components/marketing/footer"

interface Property {
  id: number
  title: string
  description?: string
  address: string
  city: string
  rent_amount: number
  bedrooms: number
  bathrooms: number
  area_sqft: number
  images?: string[]
  status: string
  created_at: string
  landlord_id: number
}

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([])
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [searchQuery, setSearchQuery] = useState("")
  const [filters, setFilters] = useState({
    minRent: 0,
    maxRent: 500000,
    bedrooms: 0,
    bathrooms: 0,
    city: "",
    verified: false,
  })

  // Fetch properties on component mount
  useEffect(() => {
    fetchProperties()
  }, [])

  // Filter properties when search or filters change
  useEffect(() => {
    filterProperties()
  }, [searchQuery, filters, properties])

  const fetchProperties = async () => {
    setIsLoading(true)
    try {
      const data = await apiClient.getProperties()
      setProperties(Array.isArray(data) ? data : [])
    } catch (error: any) {
      console.error("Failed to fetch properties:", error)
      toast.error("Failed to load properties")
      setProperties([])
    } finally {
      setIsLoading(false)
    }
  }

  const filterProperties = () => {
    let filtered = properties.filter((property) => {
      const matchesSearch =
        property.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        property.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        property.city.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesRent =
        property.rent_amount >= filters.minRent &&
        property.rent_amount <= filters.maxRent

      const matchesBedrooms =
        filters.bedrooms === 0 || property.bedrooms >= filters.bedrooms

      const matchesBathrooms =
        filters.bathrooms === 0 || property.bathrooms >= filters.bathrooms

      const matchesCity =
        filters.city === "" || property.city.toLowerCase() === filters.city.toLowerCase()

      return (
        matchesSearch &&
        matchesRent &&
        matchesBedrooms &&
        matchesBathrooms &&
        matchesCity
      )
    })

    setFilteredProperties(filtered)
  }

  const resetFilters = () => {
    setSearchQuery("")
    setFilters({
      minRent: 0,
      maxRent: 500000,
      bedrooms: 0,
      bathrooms: 0,
      city: "",
      verified: false,
    })
  }

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      fetchProperties()
      return
    }

    setIsLoading(true)
    try {
      const data = await apiClient.searchProperties({ 
        city: query,
        min_rent: filters.minRent,
        max_rent: filters.maxRent,
      })
      setProperties(Array.isArray(data) ? data : [])
    } catch (error) {
      toast.error("Search failed")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <h1 className="text-4xl font-bold mb-2">Find Your Perfect Home</h1>
            <p className="text-muted-foreground">
              Explore {properties.length} verified properties in Pakistan
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search by location, property type..."
                  className="pl-10 h-12 text-base"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => handleSearch(searchQuery)}
              >
                <Search className="h-5 w-5" />
              </Button>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar Filters */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-1"
            >
              <Card className="sticky top-24">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Filter className="h-4 w-4" />
                      Filters
                    </h3>
                    <button
                      onClick={resetFilters}
                      className="text-sm text-primary hover:underline"
                    >
                      Reset
                    </button>
                  </div>

                  <ScrollArea className="h-auto">
                    <div className="space-y-6">
                      {/* Rent Range */}
                      <div className="space-y-3">
                        <Label className="font-semibold">Rent Range</Label>
                        <div className="space-y-2">
                          <Slider
                            value={[filters.minRent]}
                            onValueChange={(value) =>
                              setFilters({ ...filters, minRent: value[0] })
                            }
                            max={500000}
                            step={10000}
                            className="w-full"
                          />
                          <Slider
                            value={[filters.maxRent]}
                            onValueChange={(value) =>
                              setFilters({ ...filters, maxRent: value[0] })
                            }
                            max={500000}
                            step={10000}
                            className="w-full"
                          />
                          <div className="text-sm text-muted-foreground">
                            PKR {filters.minRent.toLocaleString()} - PKR{" "}
                            {filters.maxRent.toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <Separator />

                      {/* Bedrooms */}
                      <div className="space-y-3">
                        <Label className="font-semibold">Bedrooms</Label>
                        <Select
                          value={filters.bedrooms.toString()}
                          onValueChange={(value) =>
                            setFilters({ ...filters, bedrooms: parseInt(value) })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="0">Any</SelectItem>
                            <SelectItem value="1">1+</SelectItem>
                            <SelectItem value="2">2+</SelectItem>
                            <SelectItem value="3">3+</SelectItem>
                            <SelectItem value="4">4+</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <Separator />

                      {/* Bathrooms */}
                      <div className="space-y-3">
                        <Label className="font-semibold">Bathrooms</Label>
                        <Select
                          value={filters.bathrooms.toString()}
                          onValueChange={(value) =>
                            setFilters({ ...filters, bathrooms: parseInt(value) })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="0">Any</SelectItem>
                            <SelectItem value="1">1+</SelectItem>
                            <SelectItem value="2">2+</SelectItem>
                            <SelectItem value="3">3+</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <Separator />

                      {/* City */}
                      <div className="space-y-3">
                        <Label className="font-semibold">City</Label>
                        <Input
                          placeholder="e.g., Lahore"
                          value={filters.city}
                          onChange={(e) =>
                            setFilters({ ...filters, city: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </motion.div>

            {/* Properties Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-3"
            >
              {/* View Controls */}
              <div className="flex items-center justify-between mb-6">
                <div className="text-sm text-muted-foreground">
                  {filteredProperties.length} properties found
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={viewMode === "grid" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <Loader className="h-8 w-8 animate-spin mx-auto mb-2 text-muted-foreground" />
                    <p className="text-muted-foreground">Loading properties...</p>
                  </div>
                </div>
              ) : filteredProperties.length === 0 ? (
                <Card className="p-12 text-center">
                  <p className="text-muted-foreground mb-4">
                    No properties found matching your criteria.
                  </p>
                  <Button variant="outline" onClick={resetFilters}>
                    Clear Filters
                  </Button>
                </Card>
              ) : (
                <div
                  className={cn(
                    "gap-6",
                    viewMode === "grid"
                      ? "grid grid-cols-1 md:grid-cols-2"
                      : "space-y-4"
                  )}
                >
                  {filteredProperties.map((property, index) => (
                    <motion.div
                      key={property.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link href={`/properties/${property.id}`}>
                        <Card
                          className={cn(
                            "overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full",
                            viewMode === "list" && "flex"
                          )}
                        >
                          <div
                            className={cn(
                              "relative bg-muted",
                              viewMode === "grid" ? "h-48 w-full" : "h-40 w-40 flex-shrink-0"
                            )}
                          >
                            <img
                              src={
                                property.images?.[0] ||
                                "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=500&h=400&fit=crop"
                              }
                              alt={property.title}
                              className="w-full h-full object-cover"
                            />
                            {property.status === "available" && (
                              <Badge className="absolute top-3 right-3">Available</Badge>
                            )}
                          </div>

                          <CardContent className="p-4 flex-1">
                            <h3 className="font-semibold line-clamp-2 mb-2">
                              {property.title}
                            </h3>

                            <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
                              <MapPin className="h-4 w-4" />
                              {property.address}
                            </div>

                            <div className="flex items-baseline gap-1 mb-3">
                              <span className="text-2xl font-bold">
                                PKR {property.rent_amount.toLocaleString()}
                              </span>
                              <span className="text-sm text-muted-foreground">/mo</span>
                            </div>

                            <div
                              className={cn(
                                "gap-4 mb-4 text-sm",
                                viewMode === "grid" ? "grid grid-cols-3" : "flex"
                              )}
                            >
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Bed className="h-4 w-4" />
                                <span>{property.bedrooms} Beds</span>
                              </div>
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Bath className="h-4 w-4" />
                                <span>{property.bathrooms} Baths</span>
                              </div>
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Square className="h-4 w-4" />
                                <span>{property.area_sqft} Sqft</span>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1"
                              >
                                <Heart className="h-4 w-4 mr-2" />
                                Save
                              </Button>
                              <Button
                                size="sm"
                                className="flex-1"
                              >
                                View Details
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
