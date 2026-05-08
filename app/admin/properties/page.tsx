"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Ban,
  CheckCircle2,
  XCircle,
  Building2,
  MapPin,
  User,
  Calendar,
  TrendingUp,
  AlertTriangle,
  Flag,
  Trash2,
  Edit,
  ExternalLink,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "sonner"

const initialProperties = [
  {
    id: 1,
    title: "Luxury Apartment in DHA Phase 5",
    type: "Apartment",
    location: "DHA Phase 5, Lahore",
    price: 85000,
    owner: "Ahmed Khan",
    ownerAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100",
    status: "active",
    verified: true,
    featured: true,
    views: 1250,
    inquiries: 34,
    createdAt: "2024-01-15",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400",
  },
  {
    id: 2,
    title: "3 Bedroom Villa in Bahria Town",
    type: "Villa",
    location: "Bahria Town, Lahore",
    price: 150000,
    owner: "Fatima Ali",
    ownerAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
    status: "pending",
    verified: false,
    featured: false,
    views: 450,
    inquiries: 12,
    createdAt: "2024-02-20",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400",
  },
  {
    id: 3,
    title: "Studio Apartment in Gulberg",
    type: "Studio",
    location: "Gulberg III, Lahore",
    price: 35000,
    owner: "Mohammad Usman",
    ownerAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
    status: "flagged",
    verified: true,
    featured: false,
    views: 890,
    inquiries: 28,
    createdAt: "2024-02-25",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400",
  },
  {
    id: 4,
    title: "Commercial Plaza in Model Town",
    type: "Commercial",
    location: "Model Town, Lahore",
    price: 500000,
    owner: "Sara Ahmed",
    ownerAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
    status: "active",
    verified: true,
    featured: true,
    views: 2100,
    inquiries: 45,
    createdAt: "2024-01-10",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400",
  },
  {
    id: 5,
    title: "Penthouse in Johar Town",
    type: "Penthouse",
    location: "Johar Town, Lahore",
    price: 200000,
    owner: "Ali Hassan",
    ownerAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
    status: "suspended",
    verified: false,
    featured: false,
    views: 320,
    inquiries: 8,
    createdAt: "2024-03-01",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=400",
  },
]

export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState(initialProperties)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [selectedProperty, setSelectedProperty] = useState<typeof initialProperties[0] | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [propertyToDelete, setPropertyToDelete] = useState<number | null>(null)

  const filteredProperties = properties.filter(property => {
    const matchesSearch = property.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         property.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         property.owner.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || property.status === statusFilter
    const matchesType = typeFilter === "all" || property.type.toLowerCase() === typeFilter
    return matchesSearch && matchesStatus && matchesType
  })

  const stats = {
    total: properties.length,
    active: properties.filter(p => p.status === "active").length,
    pending: properties.filter(p => p.status === "pending").length,
    flagged: properties.filter(p => p.status === "flagged").length,
  }

  const handleApprove = (id: number) => {
    setProperties(prev => prev.map(p => p.id === id ? { ...p, status: "active", verified: true } : p))
    toast.success("Property approved successfully")
  }

  const handleSuspend = (id: number) => {
    setProperties(prev => prev.map(p => p.id === id ? { ...p, status: "suspended" } : p))
    toast.success("Property suspended")
  }

  const handleDelete = () => {
    if (propertyToDelete) {
      setProperties(prev => prev.filter(p => p.id !== propertyToDelete))
      setShowDeleteConfirm(false)
      setPropertyToDelete(null)
      toast.success("Property deleted successfully")
    }
  }

  const handleFeature = (id: number) => {
    setProperties(prev => prev.map(p => p.id === id ? { ...p, featured: !p.featured } : p))
    toast.success("Property featured status updated")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Properties Management</h1>
          <p className="text-muted-foreground">Manage and moderate all platform listings</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10">
                <Building2 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Total Properties</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-emerald-500/10">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.active}</p>
                <p className="text-sm text-muted-foreground">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-amber-500/10">
                <AlertTriangle className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.pending}</p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-red-500/10">
                <Flag className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.flagged}</p>
                <p className="text-sm text-muted-foreground">Flagged</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search properties..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="flagged">Flagged</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="apartment">Apartment</SelectItem>
                <SelectItem value="villa">Villa</SelectItem>
                <SelectItem value="studio">Studio</SelectItem>
                <SelectItem value="commercial">Commercial</SelectItem>
                <SelectItem value="penthouse">Penthouse</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Properties Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Property</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Stats</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProperties.map((property) => (
                <TableRow key={property.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <img
                        src={property.image}
                        alt={property.title}
                        className="h-12 w-16 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-medium">{property.title}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {property.location}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={property.ownerAvatar} />
                        <AvatarFallback>{property.owner[0]}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm">{property.owner}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-medium">PKR {property.price.toLocaleString()}</span>
                    <span className="text-muted-foreground">/mo</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge
                        className={
                          property.status === "active"
                            ? "bg-emerald-500"
                            : property.status === "pending"
                            ? "bg-amber-500"
                            : property.status === "flagged"
                            ? "bg-red-500"
                            : "bg-gray-500"
                        }
                      >
                        {property.status}
                      </Badge>
                      {property.featured && (
                        <Badge variant="outline" className="border-primary text-primary">
                          Featured
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p>{property.views} views</p>
                      <p className="text-muted-foreground">{property.inquiries} inquiries</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => {
                          setSelectedProperty(property)
                          setShowDetails(true)
                        }}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleFeature(property.id)}>
                          <TrendingUp className="h-4 w-4 mr-2" />
                          {property.featured ? "Remove Featured" : "Make Featured"}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {property.status === "pending" && (
                          <DropdownMenuItem className="text-emerald-600" onClick={() => handleApprove(property.id)}>
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Approve
                          </DropdownMenuItem>
                        )}
                        {property.status !== "suspended" && (
                          <DropdownMenuItem className="text-amber-600" onClick={() => handleSuspend(property.id)}>
                            <Ban className="h-4 w-4 mr-2" />
                            Suspend
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => {
                            setPropertyToDelete(property.id)
                            setShowDeleteConfirm(true)
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Property Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Property Details</DialogTitle>
            <DialogDescription>Full property information and management options</DialogDescription>
          </DialogHeader>
          {selectedProperty && (
            <div className="space-y-4">
              <img
                src={selectedProperty.image}
                alt={selectedProperty.title}
                className="w-full h-48 object-cover rounded-lg"
              />
              <div>
                <h3 className="text-xl font-semibold">{selectedProperty.title}</h3>
                <p className="text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {selectedProperty.location}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Monthly Rent</p>
                  <p className="font-bold text-lg">PKR {selectedProperty.price.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Type</p>
                  <p className="font-bold text-lg">{selectedProperty.type}</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Views</p>
                  <p className="font-bold text-lg">{selectedProperty.views}</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Inquiries</p>
                  <p className="font-bold text-lg">{selectedProperty.inquiries}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Avatar>
                  <AvatarImage src={selectedProperty.ownerAvatar} />
                  <AvatarFallback>{selectedProperty.owner[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{selectedProperty.owner}</p>
                  <p className="text-sm text-muted-foreground">Property Owner</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetails(false)}>Close</Button>
            <Button onClick={() => {
              window.open(`/properties/${selectedProperty?.id}`, "_blank")
            }}>
              <ExternalLink className="h-4 w-4 mr-2" />
              View Public Listing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Property</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this property? This action cannot be undone and will remove all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDelete}
            >
              Delete Property
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
