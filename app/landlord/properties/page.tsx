"use client"

import { useState, useEffect, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  Plus,
  Search,
  Grid3X3,
  List,
  MapPin,
  Bed,
  Bath,
  Square,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Users,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Building2,
  Home,
  Store,
  DoorOpen,
  Camera,
  Video,
  Upload,
  X,
  UtensilsCrossed,
  FileText,
  Shield,
  CreditCard,
  Download,
  Printer,
  Sparkles,
  Brain,
  Loader2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Info,
  Zap,
  BarChart3,
  EyeOff,
  ToggleLeft,
  ToggleRight,
  Hash,
  Copy,
  UserPlus,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { Progress } from "@/components/ui/progress"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { addProperty as addPropertyToStore } from "@/lib/store/properties"
import { useProfile, FREE_PLAN_LIMITS } from "@/lib/profile-context"
import { Crown, Lock } from "lucide-react"

interface Property {
  id: number
  propertyId: string // Unique readable ID like "MKX-001"
  title: string
  type: string
  address: string
  rent: number
  bedrooms: number
  bathrooms: number
  area: number
  status: "occupied" | "vacant" | "maintenance"
  tenant: string | null
  occupancyRate: number
  image: string
  trustScore: number | null
  description?: string
  kitchenType?: string
  hasKitchen?: boolean
  escrowEnabled?: boolean
  advanceMonths?: number
  isListed: boolean // Whether property is listed publicly
}

const initialProperties: Property[] = [
  {
    id: 1,
    propertyId: "MKX-001",
    title: "Modern Apartment in DHA Phase 5",
    type: "Apartment",
    address: "Block J, DHA Phase 5, Lahore",
    rent: 45000,
    bedrooms: 2,
    bathrooms: 2,
    area: 1200,
    status: "occupied",
    tenant: "Ali Hassan",
    occupancyRate: 100,
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800",
    trustScore: 92,
    isListed: true,
  },
  {
    id: 2,
    propertyId: "MKX-002",
    title: "Luxury Villa in Bahria Town",
    type: "House",
    address: "Sector F, Bahria Town, Lahore",
    rent: 85000,
    bedrooms: 4,
    bathrooms: 3,
    area: 3500,
    status: "occupied",
    tenant: "Fatima Khan",
    occupancyRate: 100,
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800",
    trustScore: 88,
    isListed: true,
  },
  {
    id: 3,
    propertyId: "MKX-003",
    title: "Commercial Shop in Gulberg",
    type: "Commercial",
    address: "MM Alam Road, Gulberg III, Lahore",
    rent: 120000,
    bedrooms: 0,
    bathrooms: 1,
    area: 800,
    status: "vacant",
    tenant: null,
    occupancyRate: 0,
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800",
    trustScore: null,
    isListed: true,
  },
  {
    id: 4,
    propertyId: "MKX-004",
    title: "Studio Apartment in Model Town",
    type: "Apartment",
    address: "Block C, Model Town, Lahore",
    rent: 25000,
    bedrooms: 1,
    bathrooms: 1,
    area: 600,
    status: "occupied",
    tenant: "Ahmed Raza",
    occupancyRate: 100,
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
    trustScore: 95,
    isListed: true,
  },
  {
    id: 5,
    propertyId: "MKX-005",
    title: "Penthouse in Johar Town",
    type: "Apartment",
    address: "Block A, Johar Town, Lahore",
    rent: 75000,
    bedrooms: 3,
    bathrooms: 2,
    area: 2000,
    status: "maintenance",
    tenant: "Sara Ahmed",
    occupancyRate: 100,
    image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
    trustScore: 78,
    isListed: false,
  },
  {
    id: 6,
    propertyId: "MKX-006",
    title: "Single Room in Student Hostel",
    type: "Room",
    address: "Near LUMS, DHA Phase 5, Lahore",
    rent: 15000,
    bedrooms: 1,
    bathrooms: 1,
    area: 200,
    status: "vacant",
    tenant: null,
    occupancyRate: 0,
    image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800",
    trustScore: null,
    isListed: true,
  },
]

// Generate unique property ID
const generatePropertyId = (properties: Property[]) => {
  const maxNum = properties.reduce((max, p) => {
    const num = parseInt(p.propertyId.replace("MKX-", "")) || 0
    return num > max ? num : max
  }, 0)
  return `MKX-${String(maxNum + 1).padStart(3, "0")}`
}

const propertyTypes = [
  { value: "all", label: "All Types", icon: Grid3X3 },
  { value: "apartment", label: "Apartments", icon: Building2 },
  { value: "house", label: "Houses", icon: Home },
  { value: "commercial", label: "Commercial", icon: Store },
  { value: "room", label: "Rooms", icon: DoorOpen },
]

const defaultImages = [
  "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
]

export default function LandlordPropertiesPage() {
  const searchParams = useSearchParams()
  const { isPro, setShowUpgradePrompt } = useProfile()
  const [properties, setProperties] = useState<Property[]>(initialProperties)
  const [view, setView] = useState<"grid" | "list">("grid")
  const [searchQuery, setSearchQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  
  // Dialog states
  const [addPropertyOpen, setAddPropertyOpen] = useState(false)

  // Check for add=true query param to auto-open dialog
  // Also check for search query
  useEffect(() => {
    if (searchParams.get("add") === "true") {
      setAddPropertyOpen(true)
      // Clean up URL
      window.history.replaceState({}, "", "/landlord/properties")
    }
    const search = searchParams.get("search")
    if (search) {
      setSearchQuery(search)
      // Clean up URL
      window.history.replaceState({}, "", "/landlord/properties")
    }
  }, [searchParams])
  const [editPropertyOpen, setEditPropertyOpen] = useState(false)
  const [viewPropertyOpen, setViewPropertyOpen] = useState(false)
  const [deletePropertyId, setDeletePropertyId] = useState<number | null>(null)
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)
  
  // Form state
  const [formData, setFormData] = useState({
    title: "",
    type: "Apartment",
    address: "",
    rent: "",
    bedrooms: "",
    bathrooms: "",
    area: "",
    description: "",
    kitchenType: "separate",
    hasKitchen: true,
    photos: [] as File[],
    videos: [] as File[],
    enableEscrow: false,
    advanceMonths: "1",
    condition: "good" as "excellent" | "good" | "fair" | "needs_work",
    amenities: [] as string[],
    furnishing: "unfurnished" as "fully" | "semi" | "unfurnished",
    floor: "",
    parking: false,
  })

  // AI/ML Features State
  const [pricePrediction, setPricePrediction] = useState<{
    predictedPrice: number;
    minPrice: number;
    maxPrice: number;
    confidence: number;
    factors: { name: string; impact: "positive" | "negative" | "neutral"; description: string }[];
    nearbyComparisons: { title: string; rent: number; area: number; distance: string }[];
  } | null>(null)
  const [isPredicting, setIsPredicting] = useState(false)
  const [useManualPrice, setUseManualPrice] = useState(false)
  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false)
  const [aiDescription, setAiDescription] = useState("")
  const [showPriceDetails, setShowPriceDetails] = useState(false)
  const [showAgreement, setShowAgreement] = useState(false)
  const [agreementGenerated, setAgreementGenerated] = useState(false)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)

  const filteredProperties = properties.filter((property) => {
    const matchesSearch =
      property.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      property.address.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType =
      typeFilter === "all" || property.type.toLowerCase() === typeFilter
    const matchesStatus =
      statusFilter === "all" || property.status === statusFilter
    return matchesSearch && matchesType && matchesStatus
  })

  const stats = {
    total: properties.length,
    occupied: properties.filter((p) => p.status === "occupied").length,
    vacant: properties.filter((p) => p.status === "vacant").length,
    maintenance: properties.filter((p) => p.status === "maintenance").length,
  }

  // CRUD Operations
  const handleAddProperty = () => {
    if (!formData.title || !formData.address || !formData.rent) {
      toast.error("Please fill in all required fields")
      return
    }
    
    const propertyImage = formData.photos.length > 0 
      ? URL.createObjectURL(formData.photos[0]) 
      : defaultImages[Math.floor(Math.random() * defaultImages.length)]
    
    const newPropertyId = generatePropertyId(properties)
    
    const newProperty: Property = {
      id: Date.now(),
      propertyId: newPropertyId,
      title: formData.title,
      type: formData.type,
      address: formData.address,
      rent: parseInt(formData.rent),
      bedrooms: parseInt(formData.bedrooms) || 0,
      bathrooms: parseInt(formData.bathrooms) || 1,
      area: parseInt(formData.area) || 0,
      status: "vacant",
      tenant: null,
      occupancyRate: 0,
      image: propertyImage,
      trustScore: null,
      description: formData.description,
      kitchenType: formData.hasKitchen ? formData.kitchenType : undefined,
      hasKitchen: formData.hasKitchen,
      escrowEnabled: formData.enableEscrow,
      advanceMonths: formData.enableEscrow ? parseInt(formData.advanceMonths) : undefined,
      isListed: true, // Default to listed
    }
    
    // Add to local state for landlord dashboard
    setProperties(prev => [newProperty, ...prev])
    
    // Also add to the global property store for landing page display
    addPropertyToStore({
      title: formData.title,
      type: formData.type,
      address: formData.address,
      rent: parseInt(formData.rent),
      bedrooms: parseInt(formData.bedrooms) || 2,
      bathrooms: parseInt(formData.bathrooms) || 1,
      kitchens: formData.hasKitchen ? 1 : 0,
      area: parseInt(formData.area) || 1000,
      image: propertyImage,
      verified: false, // New properties start unverified
      trustScore: 75, // Default trust score
      featured: false,
      rating: 0,
      reviews: 0,
      status: "active",
      landlordId: "current-user", // Would be real user ID in production
    })
    
    setAddPropertyOpen(false)
    resetForm()
    toast.success("Property listed successfully! It will appear on the homepage.")
  }

  const handleEditProperty = () => {
    if (!selectedProperty || !formData.title || !formData.address || !formData.rent) {
      toast.error("Please fill in all required fields")
      return
    }
    
    setProperties(prev => prev.map(property => 
      property.id === selectedProperty.id
        ? {
            ...property,
            title: formData.title,
            type: formData.type,
            address: formData.address,
            rent: parseInt(formData.rent),
            bedrooms: parseInt(formData.bedrooms) || 0,
            bathrooms: parseInt(formData.bathrooms) || 1,
            area: parseInt(formData.area) || 0,
            description: formData.description,
          }
        : property
    ))
    setEditPropertyOpen(false)
    setSelectedProperty(null)
    resetForm()
    toast.success("Property updated successfully")
  }

  const handleDeleteProperty = () => {
    if (!deletePropertyId) return
    setProperties(prev => prev.filter(p => p.id !== deletePropertyId))
    setDeletePropertyId(null)
    toast.success("Property deleted successfully")
  }

  const togglePropertyListing = (propertyId: number) => {
    setProperties(prev => prev.map(p => {
      if (p.id === propertyId) {
        const newIsListed = !p.isListed
        toast.success(newIsListed ? "Property is now listed publicly" : "Property unlisted from public view")
        return { ...p, isListed: newIsListed }
      }
      return p
    }))
  }

  const copyPropertyId = (propertyId: string) => {
    navigator.clipboard.writeText(propertyId)
    toast.success(`Property ID ${propertyId} copied to clipboard`)
  }

  const handleStatusChange = (propertyId: number, newStatus: Property["status"]) => {
    setProperties(prev => prev.map(property =>
      property.id === propertyId
        ? { 
            ...property, 
            status: newStatus,
            occupancyRate: newStatus === "occupied" ? 100 : 0,
            tenant: newStatus === "vacant" ? null : property.tenant
          }
        : property
    ))
    toast.success(`Property status updated to ${newStatus}`)
  }

  const resetForm = () => {
    setFormData({
      title: "",
      type: "Apartment",
      address: "",
      rent: "",
      bedrooms: "",
      bathrooms: "",
      area: "",
      description: "",
      kitchenType: "separate",
      hasKitchen: true,
      photos: [],
      videos: [],
      enableEscrow: false,
      advanceMonths: "1",
      condition: "good",
      amenities: [],
      furnishing: "unfurnished",
      floor: "",
      parking: false,
    })
    setAgreementGenerated(false)
    setPricePrediction(null)
    setUseManualPrice(false)
    setAiDescription("")
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) {
      setFormData(prev => ({
        ...prev,
        photos: [...prev.photos, ...Array.from(files)].slice(0, 10)
      }))
    }
  }

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) {
      setFormData(prev => ({
        ...prev,
        videos: [...prev.videos, ...Array.from(files)].slice(0, 3)
      }))
    }
  }

  const removePhoto = (index: number) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }))
  }

  const removeVideo = (index: number) => {
    setFormData(prev => ({
      ...prev,
      videos: prev.videos.filter((_, i) => i !== index)
    }))
  }

  const calculatePlatformFee = (rent: number) => {
    return Math.round(rent * 0.05)
  }

  // ML Price Prediction Function
  const predictPrice = async () => {
    if (!formData.address || !formData.area || !formData.type) {
      toast.error("Please fill in location, area, and property type first")
      return
    }

    setIsPredicting(true)
    
    // Simulate ML prediction with realistic algorithm
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const area = parseInt(formData.area) || 1000
    const bedrooms = parseInt(formData.bedrooms) || 2
    const bathrooms = parseInt(formData.bathrooms) || 1
    
    // Base price per sq.ft based on location
    const locationMultipliers: Record<string, number> = {
      "dha": 55,
      "bahria": 50,
      "gulberg": 60,
      "model town": 45,
      "johar town": 40,
      "defence": 55,
      "lahore": 35,
    }
    
    let baseRate = 35
    const addressLower = formData.address.toLowerCase()
    for (const [location, rate] of Object.entries(locationMultipliers)) {
      if (addressLower.includes(location)) {
        baseRate = rate
        break
      }
    }
    
    // Property type multiplier
    const typeMultipliers: Record<string, number> = {
      "Apartment": 1.0,
      "House": 1.2,
      "Commercial": 1.5,
      "Room": 0.6,
    }
    
    // Condition multiplier
    const conditionMultipliers: Record<string, number> = {
      "excellent": 1.15,
      "good": 1.0,
      "fair": 0.85,
      "needs_work": 0.7,
    }
    
    // Furnishing multiplier
    const furnishingMultipliers: Record<string, number> = {
      "fully": 1.25,
      "semi": 1.1,
      "unfurnished": 1.0,
    }
    
    // Calculate base price
    let predictedPrice = area * baseRate * (typeMultipliers[formData.type] || 1)
    
    // Apply multipliers
    predictedPrice *= conditionMultipliers[formData.condition] || 1
    predictedPrice *= furnishingMultipliers[formData.furnishing] || 1
    
    // Add bedroom value
    predictedPrice += bedrooms * 5000
    
    // Add bathroom value
    predictedPrice += bathrooms * 3000
    
    // Add amenities value
    predictedPrice += formData.amenities.length * 2000
    
    // Add parking value
    if (formData.parking) predictedPrice += 5000
    
    // Add kitchen value
    if (formData.hasKitchen) {
      predictedPrice += formData.kitchenType === "separate" ? 5000 : 3000
    }
    
    // Round to nearest 1000
    predictedPrice = Math.round(predictedPrice / 1000) * 1000
    
    // Calculate range
    const minPrice = Math.round(predictedPrice * 0.85 / 1000) * 1000
    const maxPrice = Math.round(predictedPrice * 1.15 / 1000) * 1000
    
    // Generate factors
    const factors = []
    
    if (addressLower.includes("dha") || addressLower.includes("bahria") || addressLower.includes("gulberg")) {
      factors.push({ name: "Prime Location", impact: "positive" as const, description: "Property is in a premium area with high demand" })
    }
    
    if (formData.condition === "excellent") {
      factors.push({ name: "Excellent Condition", impact: "positive" as const, description: "Well-maintained property commands higher rent" })
    } else if (formData.condition === "needs_work") {
      factors.push({ name: "Needs Renovation", impact: "negative" as const, description: "Property condition may affect rental value" })
    }
    
    if (formData.furnishing === "fully") {
      factors.push({ name: "Fully Furnished", impact: "positive" as const, description: "Furnished properties attract higher rent" })
    }
    
    if (area > 1500) {
      factors.push({ name: "Spacious Layout", impact: "positive" as const, description: "Larger area increases property value" })
    } else if (area < 600) {
      factors.push({ name: "Compact Size", impact: "negative" as const, description: "Smaller properties have limited rental potential" })
    }
    
    if (formData.amenities.length >= 3) {
      factors.push({ name: "Rich Amenities", impact: "positive" as const, description: "Multiple amenities add value to the property" })
    }
    
    if (formData.parking) {
      factors.push({ name: "Parking Available", impact: "positive" as const, description: "Parking space is a sought-after feature" })
    }
    
    // Generate nearby comparisons
    const nearbyComparisons = [
      { title: "Similar Apartment in Block J", rent: Math.round((predictedPrice * 0.95) / 1000) * 1000, area: area - 100, distance: "0.3 km" },
      { title: `${formData.type} in nearby sector`, rent: Math.round((predictedPrice * 1.05) / 1000) * 1000, area: area + 150, distance: "0.5 km" },
      { title: "Recently listed property", rent: Math.round((predictedPrice * 0.98) / 1000) * 1000, area: area, distance: "0.8 km" },
    ]
    
    setPricePrediction({
      predictedPrice,
      minPrice,
      maxPrice,
      confidence: 87,
      factors,
      nearbyComparisons,
    })
    
    // Auto-fill the suggested price
    if (!useManualPrice) {
      setFormData(prev => ({ ...prev, rent: predictedPrice.toString() }))
    }
    
    setIsPredicting(false)
    toast.success("Price prediction complete!")
  }

  // AI Description Generator
  const generateAIDescription = async () => {
    if (!formData.type || !formData.area) {
      toast.error("Please fill in property details first")
      return
    }

    setIsGeneratingDescription(true)
    
    // Simulate AI generation
    await new Promise(resolve => setTimeout(resolve, 2500))
    
    const bedrooms = parseInt(formData.bedrooms) || 2
    const bathrooms = parseInt(formData.bathrooms) || 1
    const area = parseInt(formData.area) || 1000
    
    const conditionDescriptions: Record<string, string> = {
      "excellent": "immaculate condition with premium finishes",
      "good": "well-maintained with quality fittings",
      "fair": "good condition with potential for personalization",
      "needs_work": "value-priced opportunity with renovation potential",
    }
    
    const furnishingDescriptions: Record<string, string> = {
      "fully": "Comes fully furnished with modern furniture and appliances, ready for immediate move-in.",
      "semi": "Includes essential furniture and fixtures, allowing you to add your personal touch.",
      "unfurnished": "Offers a blank canvas for you to design your ideal living space.",
    }
    
    const amenityDescriptions = formData.amenities.length > 0 
      ? `Key amenities include ${formData.amenities.join(", ")}.` 
      : ""
    
    const kitchenDescription = formData.hasKitchen
      ? `Features a ${formData.kitchenType === "separate" ? "spacious separate" : formData.kitchenType === "open" ? "modern open-concept" : formData.kitchenType} kitchen perfect for cooking enthusiasts.`
      : ""
    
    const parkingDescription = formData.parking ? "Dedicated parking space included." : ""
    
    const description = `Welcome to this stunning ${bedrooms}-bedroom, ${bathrooms}-bathroom ${formData.type.toLowerCase()} spanning ${area.toLocaleString()} sq.ft in ${formData.address || "a prime location"}. This property is in ${conditionDescriptions[formData.condition]}.

${furnishingDescriptions[formData.furnishing]}

${kitchenDescription} ${amenityDescriptions} ${parkingDescription}

Ideal for ${bedrooms === 1 ? "young professionals or couples" : bedrooms <= 2 ? "small families or working professionals" : "families"} seeking a comfortable and convenient living experience. ${formData.address?.toLowerCase().includes("dha") || formData.address?.toLowerCase().includes("bahria") ? "Located in one of the most sought-after neighborhoods with excellent connectivity and nearby amenities including schools, hospitals, and shopping centers." : "Conveniently located with easy access to main roads and essential services."}

Schedule a viewing today to experience this exceptional property firsthand!`.trim()
    
    setAiDescription(description)
    setFormData(prev => ({ ...prev, description }))
    setIsGeneratingDescription(false)
    toast.success("AI description generated!")
  }

  const generateAgreement = () => {
    setAgreementGenerated(true)
    toast.success("Rental agreement generated successfully!")
  }

  const openEditDialog = (property: Property) => {
    setSelectedProperty(property)
    setFormData({
      title: property.title,
      type: property.type,
      address: property.address,
      rent: property.rent.toString(),
      bedrooms: property.bedrooms.toString(),
      bathrooms: property.bathrooms.toString(),
      area: property.area.toString(),
      description: property.description || "",
      kitchenType: property.kitchenType || "separate",
      hasKitchen: property.hasKitchen ?? true,
      photos: [],
      videos: [],
      enableEscrow: property.escrowEnabled || false,
      advanceMonths: property.advanceMonths?.toString() || "1",
      condition: "good",
      amenities: [],
      furnishing: "unfurnished",
      floor: "",
      parking: false,
    })
    setEditPropertyOpen(true)
  }

  const openViewDialog = (property: Property) => {
    setSelectedProperty(property)
    setViewPropertyOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Properties</h1>
          <p className="text-muted-foreground mt-1">
            Manage and monitor all your rental properties
          </p>
        </div>
        {/* Add Property Button with subscription check */}
        {!isPro && properties.length >= FREE_PLAN_LIMITS.maxProperties ? (
          <Button 
            className="gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white" 
            onClick={() => setShowUpgradePrompt(true)}
          >
            <Crown className="h-4 w-4" />
            Upgrade to Add More
          </Button>
        ) : (
          <Button className="gap-2" onClick={() => setAddPropertyOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Property
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Building2 className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.occupied}</p>
                <p className="text-sm text-muted-foreground">Occupied</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <DoorOpen className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.vacant}</p>
                <p className="text-sm text-muted-foreground">Vacant</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/10">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.maintenance}</p>
                <p className="text-sm text-muted-foreground">Maintenance</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search properties..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Property Type" />
                </SelectTrigger>
                <SelectContent>
                  {propertyTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <type.icon className="h-4 w-4" />
                        {type.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="occupied">Occupied</SelectItem>
                  <SelectItem value="vacant">Vacant</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Tabs value={view} onValueChange={(v) => setView(v as "grid" | "list")}>
                <TabsList>
                  <TabsTrigger value="grid" className="gap-2">
                    <Grid3X3 className="h-4 w-4" />
                    Grid
                  </TabsTrigger>
                  <TabsTrigger value="list" className="gap-2">
                    <List className="h-4 w-4" />
                    List
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Properties Grid */}
      <AnimatePresence mode="popLayout">
        {view === "grid" ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProperties.map((property, index) => (
              <motion.div
                key={property.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={property.image}
                      alt={property.title}
                      className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge
                        className={
                          property.status === "occupied"
                            ? "bg-emerald-500 hover:bg-emerald-600"
                            : property.status === "vacant"
                            ? "bg-amber-500 hover:bg-amber-600"
                            : "bg-red-500 hover:bg-red-600"
                        }
                      >
                        {property.status}
                      </Badge>
                    </div>
                    <div className="absolute top-3 right-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="secondary"
                            size="icon"
                            className="h-8 w-8 bg-background/80 backdrop-blur"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <div className="px-2 py-1.5 text-xs font-mono text-muted-foreground flex items-center gap-1">
                            <Hash className="h-3 w-3" />
                            {property.propertyId}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5 ml-auto"
                              onClick={(e) => { e.stopPropagation(); copyPropertyId(property.propertyId); }}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => openViewDialog(property)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openEditDialog(property)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Property
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toast.info("Tenant management coming soon")}>
                            <Users className="h-4 w-4 mr-2" />
                            Manage Tenants
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => togglePropertyListing(property.id)}>
                            {property.isListed ? (
                              <>
                                <EyeOff className="h-4 w-4 mr-2" />
                                Unlist Property
                              </>
                            ) : (
                              <>
                                <Eye className="h-4 w-4 mr-2" />
                                List Property
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleStatusChange(property.id, property.status === "occupied" ? "vacant" : "occupied")}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Mark as {property.status === "occupied" ? "Vacant" : "Occupied"}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(property.id, "maintenance")}>
                            <AlertCircle className="h-4 w-4 mr-2" />
                            Mark for Maintenance
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={() => setDeletePropertyId(property.id)}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    {property.trustScore && (
                      <div className="absolute bottom-3 right-3">
                        <Badge
                          variant="secondary"
                          className="bg-background/80 backdrop-blur gap-1"
                        >
                          <TrendingUp className="h-3 w-3 text-emerald-500" />
                          {property.trustScore}% Trust
                        </Badge>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="font-mono text-xs">
                              {property.propertyId}
                            </Badge>
                            {!property.isListed && (
                              <Badge variant="outline" className="text-xs text-muted-foreground">
                                <EyeOff className="h-3 w-3 mr-1" />
                                Unlisted
                              </Badge>
                            )}
                          </div>
                          <Badge variant="outline" className="shrink-0">
                            {property.type}
                          </Badge>
                        </div>
                        <h3 className="font-semibold text-foreground line-clamp-1 mt-2">
                          {property.title}
                        </h3>
                        <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          <span className="truncate">{property.address}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        {property.bedrooms > 0 && (
                          <div className="flex items-center gap-1">
                            <Bed className="h-4 w-4" />
                            <span>{property.bedrooms}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Bath className="h-4 w-4" />
                          <span>{property.bathrooms}</span>
                        </div>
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
                          <p className="text-xs text-muted-foreground">per month</p>
                        </div>
                        {property.tenant && (
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Current Tenant</p>
                            <p className="text-sm font-medium text-foreground">
                              {property.tenant}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {filteredProperties.map((property) => (
                  <motion.div
                    key={property.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors"
                  >
                    <img
                      src={property.image}
                      alt={property.title}
                      className="w-24 h-16 object-cover rounded-lg"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-foreground truncate">
                          {property.title}
                        </h3>
                        <Badge variant="outline">{property.type}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground truncate">
                        {property.address}
                      </p>
                    </div>
                    <div className="hidden md:flex items-center gap-4 text-sm text-muted-foreground">
                      {property.bedrooms > 0 && (
                        <div className="flex items-center gap-1">
                          <Bed className="h-4 w-4" />
                          {property.bedrooms}
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Bath className="h-4 w-4" />
                        {property.bathrooms}
                      </div>
                      <div className="flex items-center gap-1">
                        <Square className="h-4 w-4" />
                        {property.area}
                      </div>
                    </div>
                    <Badge
                      className={
                        property.status === "occupied"
                          ? "bg-emerald-500/10 text-emerald-600"
                          : property.status === "vacant"
                          ? "bg-amber-500/10 text-amber-600"
                          : "bg-red-500/10 text-red-600"
                      }
                    >
                      {property.status}
                    </Badge>
                    <p className="font-semibold text-foreground">
                      PKR {property.rent.toLocaleString()}
                    </p>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openViewDialog(property)}>
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEditDialog(property)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => setDeletePropertyId(property.id)}>
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </AnimatePresence>

      {filteredProperties.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No properties found matching your criteria.
        </div>
      )}

      {/* Add Property Dialog */}
      <Dialog open={addPropertyOpen} onOpenChange={setAddPropertyOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
          <DialogHeader className="shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle>Add New Property</DialogTitle>
                <DialogDescription>
                  Fill in the details to list a new property on MakaanX
                </DialogDescription>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-lg">
                <Hash className="h-4 w-4 text-muted-foreground" />
                <span className="font-mono text-sm font-medium">{generatePropertyId(properties)}</span>
                <Badge variant="secondary" className="text-xs">Auto-assigned</Badge>
              </div>
            </div>
          </DialogHeader>
          <div className="grid gap-6 py-4 overflow-y-auto flex-1">
            {/* Basic Info */}
            <div className="grid gap-2">
              <Label htmlFor="title">Property Title *</Label>
              <Input 
                id="title" 
                placeholder="e.g., Modern Apartment in DHA Phase 5"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="type">Property Type</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Apartment">Apartment</SelectItem>
                    <SelectItem value="House">House</SelectItem>
                    <SelectItem value="Commercial">Commercial</SelectItem>
                    <SelectItem value="Room">Room</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="condition">Property Condition</Label>
                <Select value={formData.condition} onValueChange={(v) => setFormData({ ...formData, condition: v as typeof formData.condition })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select condition" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="excellent">Excellent - Like New</SelectItem>
                    <SelectItem value="good">Good - Well Maintained</SelectItem>
                    <SelectItem value="fair">Fair - Some Wear</SelectItem>
                    <SelectItem value="needs_work">Needs Renovation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="furnishing">Furnishing Status</Label>
                <Select value={formData.furnishing} onValueChange={(v) => setFormData({ ...formData, furnishing: v as typeof formData.furnishing })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select furnishing" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fully">Fully Furnished</SelectItem>
                    <SelectItem value="semi">Semi Furnished</SelectItem>
                    <SelectItem value="unfurnished">Unfurnished</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="floor">Floor Number</Label>
                <Input 
                  id="floor" 
                  placeholder="e.g., Ground, 1, 2"
                  value={formData.floor}
                  onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                />
              </div>
            </div>

            {/* Amenities Selection */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Amenities & Features</Label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {["WiFi", "AC", "Parking", "Generator", "Security", "Gym", "Pool", "Garden", "Lift", "CCTV", "Balcony", "Terrace"].map((amenity) => (
                  <div 
                    key={amenity}
                    onClick={() => {
                      const newAmenities = formData.amenities.includes(amenity)
                        ? formData.amenities.filter(a => a !== amenity)
                        : [...formData.amenities, amenity]
                      setFormData({ ...formData, amenities: newAmenities, parking: newAmenities.includes("Parking") })
                    }}
                    className={`flex items-center justify-center p-2.5 rounded-lg border-2 cursor-pointer transition-all text-sm font-medium ${
                      formData.amenities.includes(amenity)
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    {amenity}
                  </div>
                ))}
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="address">Address *</Label>
              <Input 
                id="address" 
                placeholder="Full address of the property"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="bedrooms">Bedrooms</Label>
                <Input 
                  id="bedrooms" 
                  type="number" 
                  placeholder="2"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="bathrooms">Bathrooms</Label>
                <Input 
                  id="bathrooms" 
                  type="number" 
                  placeholder="2"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="area">Area (sq.ft)</Label>
                <Input 
                  id="area" 
                  type="number" 
                  placeholder="1200"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                />
              </div>
            </div>

            {/* ML Price Prediction */}
            <Separator />
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold flex items-center gap-2">
                  <Brain className="h-4 w-4 text-primary" />
                  AI Price Prediction
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3.5 w-3.5 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        <p>Our ML model analyzes location, property features, market trends, and nearby listings to suggest optimal pricing.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={predictPrice}
                  disabled={isPredicting || !formData.address || !formData.area}
                  className="gap-2"
                >
                  {isPredicting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4" />
                      Predict Price
                    </>
                  )}
                </Button>
              </div>

              {isPredicting && (
                <Card className="border-primary/30 bg-primary/5">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Loader2 className="h-5 w-5 animate-spin text-primary" />
                        <div>
                          <p className="font-medium">Analyzing Property Data</p>
                          <p className="text-sm text-muted-foreground">Comparing with nearby listings and market trends...</p>
                        </div>
                      </div>
                      <Progress value={66} className="h-2" />
                    </div>
                  </CardContent>
                </Card>
              )}

              {pricePrediction && !isPredicting && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <Card className="border-emerald-500/30 bg-emerald-500/5">
                    <CardContent className="p-4 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Suggested Rent Price</p>
                          <p className="text-3xl font-bold text-emerald-600">
                            PKR {pricePrediction.predictedPrice.toLocaleString()}
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">
                            Range: PKR {pricePrediction.minPrice.toLocaleString()} - {pricePrediction.maxPrice.toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-2 text-emerald-600">
                            <BarChart3 className="h-4 w-4" />
                            <span className="text-sm font-medium">{pricePrediction.confidence}% Confidence</span>
                          </div>
                          <Progress value={pricePrediction.confidence} className="h-1.5 w-24 mt-1" />
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Button
                          type="button"
                          size="sm"
                          variant={!useManualPrice ? "default" : "outline"}
                          onClick={() => {
                            setUseManualPrice(false)
                            setFormData(prev => ({ ...prev, rent: pricePrediction.predictedPrice.toString() }))
                          }}
                          className="gap-2"
                        >
                          <Sparkles className="h-4 w-4" />
                          Use Suggested Price
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={useManualPrice ? "default" : "outline"}
                          onClick={() => setUseManualPrice(true)}
                        >
                          Set Manual Price
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={predictPrice}
                          className="gap-1"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Recalculate
                        </Button>
                      </div>

                      <Collapsible open={showPriceDetails} onOpenChange={setShowPriceDetails}>
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" size="sm" className="w-full justify-between">
                            <span>View Price Analysis</span>
                            {showPriceDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="space-y-4 pt-3">
                          {/* Price Factors */}
                          <div className="space-y-2">
                            <p className="text-sm font-medium">Price Impact Factors</p>
                            <div className="space-y-2">
                              {pricePrediction.factors.map((factor, idx) => (
                                <div key={idx} className="flex items-center gap-3 p-2 rounded-lg bg-background">
                                  <div className={`w-2 h-2 rounded-full ${
                                    factor.impact === "positive" ? "bg-emerald-500" :
                                    factor.impact === "negative" ? "bg-red-500" : "bg-gray-400"
                                  }`} />
                                  <div className="flex-1">
                                    <p className="text-sm font-medium">{factor.name}</p>
                                    <p className="text-xs text-muted-foreground">{factor.description}</p>
                                  </div>
                                  <Badge variant={factor.impact === "positive" ? "default" : factor.impact === "negative" ? "destructive" : "secondary"} className="text-xs">
                                    {factor.impact === "positive" ? "+" : factor.impact === "negative" ? "-" : "~"}
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Nearby Comparisons */}
                          <div className="space-y-2">
                            <p className="text-sm font-medium">Nearby Property Comparisons</p>
                            <div className="space-y-2">
                              {pricePrediction.nearbyComparisons.map((comp, idx) => (
                                <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-background">
                                  <div>
                                    <p className="text-sm font-medium">{comp.title}</p>
                                    <p className="text-xs text-muted-foreground">{comp.area} sq.ft | {comp.distance} away</p>
                                  </div>
                                  <p className="font-semibold">PKR {comp.rent.toLocaleString()}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </CollapsibleContent>
                      </Collapsible>
                    </CardContent>
                  </Card>

                  {useManualPrice && (
                    <div className="grid gap-2">
                      <Label htmlFor="rent">Set Your Price (PKR) *</Label>
                      <Input 
                        id="rent" 
                        type="number" 
                        placeholder="Enter your price"
                        value={formData.rent}
                        onChange={(e) => setFormData({ ...formData, rent: e.target.value })}
                        className="text-lg font-semibold"
                      />
                      {parseInt(formData.rent) < pricePrediction.minPrice && (
                        <p className="text-sm text-amber-600 flex items-center gap-1">
                          <AlertCircle className="h-3.5 w-3.5" />
                          Price is below market range. Consider increasing for better returns.
                        </p>
                      )}
                      {parseInt(formData.rent) > pricePrediction.maxPrice && (
                        <p className="text-sm text-amber-600 flex items-center gap-1">
                          <AlertCircle className="h-3.5 w-3.5" />
                          Price is above market range. May take longer to find tenants.
                        </p>
                      )}
                    </div>
                  )}
                </motion.div>
              )}

              {!pricePrediction && !isPredicting && (
                <Card className="border-dashed">
                  <CardContent className="p-4 text-center">
                    <Brain className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Fill in property details and click &quot;Predict Price&quot; to get AI-powered pricing suggestions
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Kitchen Options */}
            <Separator />
            <div className="space-y-4">
              <Label className="text-base font-semibold flex items-center gap-2">
                <UtensilsCrossed className="h-4 w-4" />
                Kitchen Options
              </Label>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.hasKitchen}
                    onCheckedChange={(checked) => setFormData({ ...formData, hasKitchen: checked })}
                  />
                  <Label>Has Kitchen</Label>
                </div>
                {formData.hasKitchen && (
                  <Select value={formData.kitchenType} onValueChange={(v) => setFormData({ ...formData, kitchenType: v })}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Kitchen Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="separate">Separate Kitchen</SelectItem>
                      <SelectItem value="open">Open Kitchen</SelectItem>
                      <SelectItem value="kitchenette">Kitchenette</SelectItem>
                      <SelectItem value="shared">Shared Kitchen</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>

            {/* Photo Upload */}
            <Separator />
            <div className="space-y-4">
              <Label className="text-base font-semibold flex items-center gap-2">
                <Camera className="h-4 w-4" />
                Property Photos (Max 10)
              </Label>
              <div className="flex flex-wrap gap-3">
                {formData.photos.map((photo, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={URL.createObjectURL(photo)}
                      alt={`Photo ${index + 1}`}
                      className="w-20 h-20 object-cover rounded-lg border"
                    />
                    <button
                      onClick={() => removePhoto(index)}
                      className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {formData.photos.length < 10 && (
                  <button
                    onClick={() => photoInputRef.current?.click()}
                    className="w-20 h-20 border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                  >
                    <Upload className="h-5 w-5" />
                    <span className="text-xs">Add</span>
                  </button>
                )}
              </div>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handlePhotoUpload}
              />
            </div>

            {/* Video Upload */}
            <div className="space-y-4">
              <Label className="text-base font-semibold flex items-center gap-2">
                <Video className="h-4 w-4" />
                Property Videos (Max 3)
              </Label>
              <div className="flex flex-wrap gap-3">
                {formData.videos.map((video, index) => (
                  <div key={index} className="relative group">
                    <div className="w-32 h-20 bg-muted rounded-lg border flex items-center justify-center">
                      <Video className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <p className="text-xs text-muted-foreground truncate w-32 mt-1">{video.name}</p>
                    <button
                      onClick={() => removeVideo(index)}
                      className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {formData.videos.length < 3 && (
                  <button
                    onClick={() => videoInputRef.current?.click()}
                    className="w-32 h-20 border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                  >
                    <Upload className="h-5 w-5" />
                    <span className="text-xs">Add Video</span>
                  </button>
                )}
              </div>
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                multiple
                className="hidden"
                onChange={handleVideoUpload}
              />
            </div>

            {/* AI Description Generator */}
            <Separator />
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Property Description
                  <Badge variant="secondary" className="text-xs">AI Powered</Badge>
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={generateAIDescription}
                  disabled={isGeneratingDescription || !formData.type || !formData.area}
                  className="gap-2"
                >
                  {isGeneratingDescription ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate with AI
                    </>
                  )}
                </Button>
              </div>

              {isGeneratingDescription && (
                <Card className="border-primary/30 bg-primary/5">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                        <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
                      </div>
                      <div>
                        <p className="font-medium">AI is crafting your description</p>
                        <p className="text-sm text-muted-foreground">Analyzing photos and property details...</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Textarea
                id="description"
                placeholder="Describe your property, amenities, nearby facilities... or click 'Generate with AI' to auto-create a compelling description"
                rows={5}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="min-h-[120px]"
              />

              {aiDescription && formData.description === aiDescription && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Sparkles className="h-3 w-3 text-primary" />
                  <span>AI-generated description - feel free to edit and personalize</span>
                </div>
              )}

              <p className="text-xs text-muted-foreground">
                Tip: Add photos and fill in property details before generating for a more accurate description
              </p>
            </div>

            {/* Platform Fee & Agreement */}
            <Separator />
            <div className="space-y-4">
              <Label className="text-base font-semibold flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Rental Agreement & Platform Fee
              </Label>
              
              {formData.rent && (
                <Card className="bg-amber-500/10 border-amber-500/30">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground">Platform Service Fee (5%)</p>
                        <p className="text-xs text-muted-foreground">One-time fee charged when property is rented</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-amber-600">
                          PKR {calculatePlatformFee(parseInt(formData.rent) || 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground">from PKR {parseInt(formData.rent || "0").toLocaleString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Generate Rental Agreement</p>
                  <p className="text-sm text-muted-foreground">Auto-generate a legal rental agreement</p>
                </div>
                <Button 
                  variant={agreementGenerated ? "secondary" : "outline"} 
                  onClick={generateAgreement}
                  disabled={!formData.title || !formData.address || !formData.rent}
                  className="gap-2"
                >
                  {agreementGenerated ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      Generated
                    </>
                  ) : (
                    <>
                      <FileText className="h-4 w-4" />
                      Generate
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Escrow Payment */}
            <Separator />
            <div className="space-y-4">
              <Label className="text-base font-semibold flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Escrow Payment (Optional)
              </Label>
              
              <Card className="bg-emerald-500/10 border-emerald-500/30">
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Enable Escrow for Advance Rent</p>
                      <p className="text-sm text-muted-foreground">Secure payment protection for both parties</p>
                    </div>
                    <Switch
                      checked={formData.enableEscrow}
                      onCheckedChange={(checked) => setFormData({ ...formData, enableEscrow: checked })}
                    />
                  </div>
                  
                  {formData.enableEscrow && (
                    <div className="pt-2 border-t space-y-3">
                      <div className="flex items-center gap-4">
                        <Label htmlFor="advanceMonths" className="shrink-0">Advance Months</Label>
                        <Select value={formData.advanceMonths} onValueChange={(v) => setFormData({ ...formData, advanceMonths: v })}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1 Month</SelectItem>
                            <SelectItem value="2">2 Months</SelectItem>
                            <SelectItem value="3">3 Months</SelectItem>
                            <SelectItem value="6">6 Months</SelectItem>
                            <SelectItem value="12">12 Months</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {formData.rent && (
                        <div className="flex items-center justify-between p-3 bg-background rounded-lg">
                          <div className="flex items-center gap-2">
                            <CreditCard className="h-4 w-4 text-emerald-600" />
                            <span className="text-sm">Escrow Amount</span>
                          </div>
                          <span className="font-bold text-emerald-600">
                            PKR {(parseInt(formData.rent) * parseInt(formData.advanceMonths)).toLocaleString()}
                          </span>
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Escrow funds will be held securely and released to you after tenant confirmation.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => { setAddPropertyOpen(false); resetForm(); }}>
              Cancel
            </Button>
            <Button onClick={handleAddProperty}>Add Property</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Property Dialog */}
      <Dialog open={editPropertyOpen} onOpenChange={setEditPropertyOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Property</DialogTitle>
            <DialogDescription>
              Update the property details
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-title">Property Title *</Label>
              <Input 
                id="edit-title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-type">Property Type</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Apartment">Apartment</SelectItem>
                    <SelectItem value="House">House</SelectItem>
                    <SelectItem value="Commercial">Commercial</SelectItem>
                    <SelectItem value="Room">Room</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-rent">Monthly Rent (PKR) *</Label>
                <Input 
                  id="edit-rent" 
                  type="number"
                  value={formData.rent}
                  onChange={(e) => setFormData({ ...formData, rent: e.target.value })}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-address">Address *</Label>
              <Input 
                id="edit-address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-bedrooms">Bedrooms</Label>
                <Input 
                  id="edit-bedrooms" 
                  type="number"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-bathrooms">Bathrooms</Label>
                <Input 
                  id="edit-bathrooms" 
                  type="number"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-area">Area (sq.ft)</Label>
                <Input 
                  id="edit-area" 
                  type="number"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditPropertyOpen(false); resetForm(); }}>
              Cancel
            </Button>
            <Button onClick={handleEditProperty}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Property Dialog */}
      <Dialog open={viewPropertyOpen} onOpenChange={setViewPropertyOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
          {selectedProperty && (
            <>
              <DialogHeader className="shrink-0">
                <div className="flex items-start justify-between">
                  <div>
                    <DialogTitle>{selectedProperty.title}</DialogTitle>
                    <DialogDescription>{selectedProperty.address}</DialogDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono text-xs flex items-center gap-1">
                      <Hash className="h-3 w-3" />
                      {selectedProperty.propertyId}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => copyPropertyId(selectedProperty.propertyId)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </DialogHeader>
              <div className="space-y-4 py-4 overflow-y-auto flex-1">
                <img
                  src={selectedProperty.image}
                  alt={selectedProperty.title}
                  className="w-full h-48 object-cover rounded-lg"
                />
                
                {/* Listing Status */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    {selectedProperty.isListed ? (
                      <Eye className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span className="text-sm font-medium">
                      {selectedProperty.isListed ? "Listed Publicly" : "Not Listed"}
                    </span>
                  </div>
                  <Switch
                    checked={selectedProperty.isListed}
                    onCheckedChange={() => togglePropertyListing(selectedProperty.id)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Property ID</p>
                    <p className="font-mono font-medium">{selectedProperty.propertyId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Type</p>
                    <p className="font-medium">{selectedProperty.type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge
                      className={
                        selectedProperty.status === "occupied"
                          ? "bg-emerald-500/10 text-emerald-600"
                          : selectedProperty.status === "vacant"
                          ? "bg-amber-500/10 text-amber-600"
                          : "bg-red-500/10 text-red-600"
                      }
                    >
                      {selectedProperty.status}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Rent</p>
                    <p className="font-medium text-lg">PKR {selectedProperty.rent.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Trust Score</p>
                    <p className="font-medium">{selectedProperty.trustScore ? `${selectedProperty.trustScore}%` : "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Bedrooms</p>
                    <p className="font-medium">{selectedProperty.bedrooms || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Bathrooms</p>
                    <p className="font-medium">{selectedProperty.bathrooms}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Area</p>
                    <p className="font-medium">{selectedProperty.area} sq.ft</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Current Tenant</p>
                    <p className="font-medium">{selectedProperty.tenant || "None"}</p>
                  </div>
                </div>
                {selectedProperty.description && (
                  <div>
                    <p className="text-sm text-muted-foreground">Description</p>
                    <p className="text-sm mt-1">{selectedProperty.description}</p>
                  </div>
                )}
              </div>
              <DialogFooter className="shrink-0">
                <Button variant="outline" onClick={() => setViewPropertyOpen(false)}>Close</Button>
                <Button onClick={() => { setViewPropertyOpen(false); openEditDialog(selectedProperty); }}>Edit Property</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletePropertyId} onOpenChange={() => setDeletePropertyId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Property</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this property? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteProperty} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
