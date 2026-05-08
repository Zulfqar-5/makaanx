"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  Plus,
  MoreHorizontal,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Users,
  Building2,
  Eye,
  Edit,
  Trash2,
  MessageSquare,
  CreditCard,
  User,
  FileText,
  Star,
  Crown,
  Lock,
  Shield,
  RefreshCw,
} from "lucide-react"
import { useProfile } from "@/lib/profile-context"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"

interface Tenant {
  id: number
  name: string
  email: string
  phone: string
  avatar: string
  propertyId: string // Property ID like "MKX-001"
  property: string
  propertyAddress: string
  rentAmount: number
  leaseStart: string
  leaseEnd: string
  status: "active" | "pending" | "overdue" | "expired"
  paymentStatus: "paid" | "pending" | "overdue"
  trustScore: number
  moveInDate: string
  notes?: string
  // AI-powered fields (Pro only)
  riskLevel?: "low" | "medium" | "high"
  riskReason?: string
  renewalProbability?: number
}

// Available properties for assignment
const availableProperties = [
  { id: "MKX-001", title: "Modern Apartment in DHA Phase 5", address: "Block J, DHA Phase 5, Lahore", rent: 45000 },
  { id: "MKX-002", title: "Luxury Villa in Bahria Town", address: "Sector F, Bahria Town, Lahore", rent: 85000 },
  { id: "MKX-003", title: "Commercial Shop in Gulberg", address: "MM Alam Road, Gulberg III, Lahore", rent: 120000 },
  { id: "MKX-004", title: "Studio Apartment in Model Town", address: "Block C, Model Town, Lahore", rent: 25000 },
  { id: "MKX-005", title: "Penthouse in Johar Town", address: "Block A, Johar Town, Lahore", rent: 75000 },
  { id: "MKX-006", title: "Single Room in Student Hostel", address: "Near LUMS, DHA Phase 5, Lahore", rent: 15000 },
]

const initialTenants: Tenant[] = [
  {
    id: 1,
    name: "Ali Hassan",
    email: "ali.hassan@email.com",
    phone: "+92 321 1234567",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
    propertyId: "MKX-001",
    property: "Modern Apartment in DHA Phase 5",
    propertyAddress: "Block J, DHA Phase 5, Lahore",
    rentAmount: 45000,
    leaseStart: "Jan 01, 2026",
    leaseEnd: "Dec 31, 2026",
    status: "active",
    paymentStatus: "paid",
    trustScore: 92,
    moveInDate: "Jan 01, 2026",
    riskLevel: "low",
    riskReason: "Consistent on-time payments",
    renewalProbability: 92,
  },
  {
    id: 2,
    name: "Fatima Khan",
    email: "fatima.k@email.com",
    phone: "+92 300 9876543",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
    propertyId: "MKX-002",
    property: "Luxury Villa in Bahria Town",
    propertyAddress: "Sector F, Bahria Town, Lahore",
    rentAmount: 85000,
    leaseStart: "Mar 01, 2026",
    leaseEnd: "Feb 28, 2027",
    status: "active",
    paymentStatus: "paid",
    trustScore: 88,
    moveInDate: "Mar 01, 2026",
    riskLevel: "low",
    riskReason: "Good payment history",
    renewalProbability: 85,
  },
  {
    id: 3,
    name: "Ahmed Raza",
    email: "ahmed.raza@email.com",
    phone: "+92 333 4567890",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
    propertyId: "MKX-004",
    property: "Studio Apartment in Model Town",
    propertyAddress: "Block C, Model Town, Lahore",
    rentAmount: 25000,
    leaseStart: "Feb 15, 2026",
    leaseEnd: "Feb 14, 2027",
    status: "active",
    paymentStatus: "pending",
    trustScore: 95,
    moveInDate: "Feb 15, 2026",
    riskLevel: "low",
    riskReason: "Excellent tenant record",
    renewalProbability: 78,
  },
  {
    id: 4,
    name: "Sara Ahmed",
    email: "sara.ahmed@email.com",
    phone: "+92 312 5678901",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
    propertyId: "MKX-005",
    property: "Penthouse in Johar Town",
    propertyAddress: "Block A, Johar Town, Lahore",
    rentAmount: 75000,
    leaseStart: "Nov 01, 2025",
    leaseEnd: "Oct 31, 2026",
    status: "active",
    paymentStatus: "overdue",
    trustScore: 78,
    moveInDate: "Nov 01, 2025",
    notes: "Rent is 5 days overdue. Sent reminder.",
    riskLevel: "high",
    riskReason: "Payment overdue by 7 days",
    renewalProbability: 45,
  },
  {
    id: 5,
    name: "Mohammad Usman",
    email: "m.usman@email.com",
    phone: "+92 345 6789012",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100",
    propertyId: "MKX-007",
    property: "Apartment 2C",
    propertyAddress: "Block D, DHA Phase 6, Lahore",
    rentAmount: 55000,
    leaseStart: "Apr 01, 2025",
    leaseEnd: "Apr 27, 2026",
    status: "expired",
    paymentStatus: "paid",
    trustScore: 85,
    moveInDate: "Apr 01, 2025",
    notes: "Lease expires in 15 days. Renewal discussion pending.",
    riskLevel: "medium",
    riskReason: "Lease expiring in 15 days",
    renewalProbability: 68,
  },
]

export default function LandlordTenantsPage() {
  const { isPro, setShowUpgradePrompt } = useProfile()
  const [tenants, setTenants] = useState<Tenant[]>(initialTenants)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [paymentFilter, setPaymentFilter] = useState("all")
  
  // Dialog states
  const [viewTenantOpen, setViewTenantOpen] = useState(false)
  const [addTenantOpen, setAddTenantOpen] = useState(false)
  const [editTenantOpen, setEditTenantOpen] = useState(false)
  const [deleteTenantId, setDeleteTenantId] = useState<number | null>(null)
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null)
  
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    propertyId: "", // Property ID for assignment
    property: "",
    propertyAddress: "",
    rentAmount: "",
    leaseStart: "",
    leaseEnd: "",
    notes: "",
  })

  // Auto-fill property details when property ID is selected
  const handlePropertySelect = (propertyId: string) => {
    const property = availableProperties.find(p => p.id === propertyId)
    if (property) {
      setFormData(prev => ({
        ...prev,
        propertyId,
        property: property.title,
        propertyAddress: property.address,
        rentAmount: property.rent.toString(),
      }))
    }
  }

  const filteredTenants = tenants.filter((tenant) => {
    const matchesSearch =
      tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tenant.property.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tenant.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus =
      statusFilter === "all" || tenant.status === statusFilter
    const matchesPayment =
      paymentFilter === "all" || tenant.paymentStatus === paymentFilter
    return matchesSearch && matchesStatus && matchesPayment
  })

  const stats = {
    total: tenants.length,
    active: tenants.filter((t) => t.status === "active").length,
    overdue: tenants.filter((t) => t.paymentStatus === "overdue").length,
    expiring: tenants.filter((t) => t.status === "expired").length,
  }

  const handleAddTenant = () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.propertyId) {
      toast.error("Please fill in all required fields including property assignment")
      return
    }

    const newTenant: Tenant = {
      id: Date.now(),
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100",
      propertyId: formData.propertyId,
      property: formData.property,
      propertyAddress: formData.propertyAddress,
      rentAmount: parseInt(formData.rentAmount) || 0,
      leaseStart: formData.leaseStart || "Apr 01, 2026",
      leaseEnd: formData.leaseEnd || "Mar 31, 2027",
      status: "active",
      paymentStatus: "pending",
      trustScore: 80,
      moveInDate: formData.leaseStart || "Apr 01, 2026",
      notes: formData.notes,
    }

    setTenants((prev) => [newTenant, ...prev])
    setAddTenantOpen(false)
    resetForm()
    toast.success(`Tenant assigned to property ${formData.propertyId} successfully`)
  }

  const handleEditTenant = () => {
    if (!selectedTenant || !formData.name || !formData.email) {
      toast.error("Please fill in all required fields")
      return
    }

    setTenants((prev) =>
      prev.map((tenant) =>
        tenant.id === selectedTenant.id
          ? {
              ...tenant,
              name: formData.name,
              email: formData.email,
              phone: formData.phone,
              property: formData.property,
              propertyAddress: formData.propertyAddress,
              rentAmount: parseInt(formData.rentAmount) || tenant.rentAmount,
              leaseStart: formData.leaseStart || tenant.leaseStart,
              leaseEnd: formData.leaseEnd || tenant.leaseEnd,
              notes: formData.notes,
            }
          : tenant
      )
    )
    setEditTenantOpen(false)
    setSelectedTenant(null)
    resetForm()
    toast.success("Tenant updated successfully")
  }

  const handleDeleteTenant = () => {
    if (!deleteTenantId) return
    setTenants((prev) => prev.filter((tenant) => tenant.id !== deleteTenantId))
    setDeleteTenantId(null)
    toast.success("Tenant removed successfully")
  }

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      propertyId: "",
      property: "",
      propertyAddress: "",
      rentAmount: "",
      leaseStart: "",
      leaseEnd: "",
      notes: "",
    })
  }

  const openEditDialog = (tenant: Tenant) => {
    setSelectedTenant(tenant)
    setFormData({
      name: tenant.name,
      email: tenant.email,
      phone: tenant.phone,
      property: tenant.property,
      propertyAddress: tenant.propertyAddress,
      rentAmount: tenant.rentAmount.toString(),
      leaseStart: tenant.leaseStart,
      leaseEnd: tenant.leaseEnd,
      notes: tenant.notes || "",
    })
    setEditTenantOpen(true)
  }

  const openViewDialog = (tenant: Tenant) => {
    setSelectedTenant(tenant)
    setViewTenantOpen(true)
  }

  const sendPaymentReminder = (tenant: Tenant) => {
    toast.success(`Payment reminder sent to ${tenant.name}`)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Tenants</h1>
          <p className="text-muted-foreground mt-1">
            Manage your tenants and their lease information
          </p>
        </div>
        <Button className="gap-2" onClick={() => setAddTenantOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Tenant
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Total Tenants</p>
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
                <p className="text-2xl font-bold">{stats.active}</p>
                <p className="text-sm text-muted-foreground">Active</p>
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
                <p className="text-2xl font-bold">{stats.overdue}</p>
                <p className="text-sm text-muted-foreground">Overdue</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.expiring}</p>
                <p className="text-sm text-muted-foreground">Expiring Soon</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 gap-3 flex-wrap">
              <div className="relative flex-1 min-w-[200px] max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search tenants..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
              <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Payment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Payments</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tenants List */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredTenants.map((tenant, index) => (
            <motion.div
              key={tenant.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="overflow-hidden hover:shadow-md transition-shadow">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
                    {/* Tenant Info */}
                    <div className="flex items-center gap-4">
                      <Avatar className="h-14 w-14">
                        <AvatarImage src={tenant.avatar} />
                        <AvatarFallback>{tenant.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-foreground">{tenant.name}</h3>
                          <Badge
                            variant="secondary"
                            className="bg-emerald-500/10 text-emerald-600"
                          >
                            <Star className="h-3 w-3 mr-1" />
                            {tenant.trustScore}%
                          </Badge>
                          {/* AI Risk Badge - Pro Only */}
                          {isPro && tenant.riskLevel && (
                            <Badge
                              variant="secondary"
                              className={
                                tenant.riskLevel === "low"
                                  ? "bg-emerald-500/10 text-emerald-600"
                                  : tenant.riskLevel === "medium"
                                  ? "bg-amber-500/10 text-amber-600"
                                  : "bg-red-500/10 text-red-600"
                              }
                            >
                              <Shield className="h-3 w-3 mr-1" />
                              {tenant.riskLevel === "low" ? "Low Risk" : tenant.riskLevel === "medium" ? "Medium Risk" : "High Risk"}
                            </Badge>
                          )}
                          {!isPro && (
                            <Badge
                              variant="outline"
                              className="cursor-pointer border-amber-500/30 text-amber-600 hover:bg-amber-500/10"
                              onClick={() => setShowUpgradePrompt(true)}
                            >
                              <Lock className="h-3 w-3 mr-1" />
                              AI Risk
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                          <Building2 className="h-3 w-3" />
                          {tenant.property}
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {tenant.email}
                          </span>
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {tenant.phone}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status & Actions */}
                    <div className="flex items-center gap-4 sm:gap-6">
                      {/* Renewal Probability - Pro Only */}
                      {isPro && tenant.renewalProbability !== undefined && (
                        <div className="text-center hidden md:block">
                          <div className="flex items-center gap-1">
                            <RefreshCw className="h-3 w-3 text-muted-foreground" />
                            <span className={`text-sm font-bold ${
                              tenant.renewalProbability >= 80 ? "text-emerald-600" : 
                              tenant.renewalProbability >= 60 ? "text-amber-600" : "text-red-600"
                            }`}>
                              {tenant.renewalProbability}%
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">Renewal</p>
                        </div>
                      )}
                      <div className="text-right">
                        <p className="text-lg font-bold text-foreground">
                          PKR {tenant.rentAmount.toLocaleString()}
                        </p>
                        <p className="text-sm text-muted-foreground">per month</p>
                      </div>
                      <div className="flex flex-col gap-1 items-end">
                        <Badge
                          className={
                            tenant.status === "active"
                              ? "bg-emerald-500 hover:bg-emerald-600"
                              : tenant.status === "pending"
                              ? "bg-amber-500 hover:bg-amber-600"
                              : "bg-red-500 hover:bg-red-600"
                          }
                        >
                          {tenant.status}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={
                            tenant.paymentStatus === "paid"
                              ? "border-emerald-500 text-emerald-600"
                              : tenant.paymentStatus === "pending"
                              ? "border-amber-500 text-amber-600"
                              : "border-red-500 text-red-600"
                          }
                        >
                          <CreditCard className="h-3 w-3 mr-1" />
                          {tenant.paymentStatus}
                        </Badge>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-5 w-5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openViewDialog(tenant)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openEditDialog(tenant)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Tenant
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toast.info("Opening messages...")}>
                            <MessageSquare className="h-4 w-4 mr-2" />
                            Send Message
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {tenant.paymentStatus !== "paid" && (
                            <DropdownMenuItem onClick={() => sendPaymentReminder(tenant)}>
                              <AlertCircle className="h-4 w-4 mr-2" />
                              Send Payment Reminder
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => toast.info("Generating lease document...")}>
                            <FileText className="h-4 w-4 mr-2" />
                            View Lease
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => setDeleteTenantId(tenant.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Remove Tenant
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* Lease Info */}
                  <div className="mt-4 pt-4 border-t border-border flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Lease: {tenant.leaseStart} - {tenant.leaseEnd}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{tenant.propertyAddress}</span>
                    </div>
                  </div>

                  {tenant.notes && (
                    <div className="mt-3 p-3 bg-amber-500/10 rounded-lg text-sm text-amber-700">
                      <strong>Note:</strong> {tenant.notes}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredTenants.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No tenants found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || statusFilter !== "all" || paymentFilter !== "all"
                  ? "Try adjusting your search or filters"
                  : "Start by adding your first tenant"}
              </p>
              <Button onClick={() => setAddTenantOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Tenant
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* View Tenant Dialog */}
      <Dialog open={viewTenantOpen} onOpenChange={setViewTenantOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Tenant Details</DialogTitle>
          </DialogHeader>
          {selectedTenant && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={selectedTenant.avatar} />
                  <AvatarFallback>{selectedTenant.name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">{selectedTenant.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className="bg-emerald-500/10 text-emerald-600">
                      <Star className="h-3 w-3 mr-1" />
                      {selectedTenant.trustScore}% Trust Score
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="grid gap-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                  <span>{selectedTenant.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-muted-foreground" />
                  <span>{selectedTenant.phone}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                  <span>{selectedTenant.property}</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <span>{selectedTenant.propertyAddress}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-xl">
                <div>
                  <p className="text-sm text-muted-foreground">Monthly Rent</p>
                  <p className="text-lg font-bold">PKR {selectedTenant.rentAmount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Move-in Date</p>
                  <p className="font-medium">{selectedTenant.moveInDate}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Lease Start</p>
                  <p className="font-medium">{selectedTenant.leaseStart}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Lease End</p>
                  <p className="font-medium">{selectedTenant.leaseEnd}</p>
                </div>
              </div>

              {selectedTenant.notes && (
                <div className="p-3 bg-amber-500/10 rounded-lg text-sm">
                  <strong>Notes:</strong> {selectedTenant.notes}
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewTenantOpen(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                setViewTenantOpen(false)
                if (selectedTenant) openEditDialog(selectedTenant)
              }}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Tenant Dialog */}
      <Dialog
        open={addTenantOpen || editTenantOpen}
        onOpenChange={(open) => {
          if (!open) {
            setAddTenantOpen(false)
            setEditTenantOpen(false)
            setSelectedTenant(null)
            resetForm()
          }
        }}
      >
        <DialogContent className="max-w-lg max-h-[90vh] flex flex-col">
          <DialogHeader className="shrink-0">
            <DialogTitle>{editTenantOpen ? "Edit Tenant" : "Add New Tenant"}</DialogTitle>
            <DialogDescription>
              {editTenantOpen
                ? "Update tenant information"
                : "Add a new tenant and assign them to a property"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4 overflow-y-auto flex-1">
            {/* Property Assignment - Most Important */}
            <Card className="border-primary/50 bg-primary/5">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  <Label className="text-base font-semibold">Assign Property *</Label>
                </div>
                <Select 
                  value={formData.propertyId} 
                  onValueChange={handlePropertySelect}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select property by ID" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableProperties.map((property) => (
                      <SelectItem key={property.id} value={property.id}>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{property.id}</span>
                          <span className="truncate">{property.title}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formData.propertyId && (
                  <div className="p-3 bg-background rounded-lg space-y-1">
                    <p className="text-sm font-medium">{formData.property}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {formData.propertyAddress}
                    </p>
                    <p className="text-sm font-semibold text-primary">
                      PKR {parseInt(formData.rentAmount).toLocaleString()}/month
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Tenant Details */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter tenant name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+92 XXX XXXXXXX"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="tenant@email.com"
              />
            </div>
            
            {/* Lease Details */}
            <div className="border-t pt-4 mt-4">
              <Label className="text-base font-semibold mb-3 block">Lease Details</Label>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="rentAmount">Monthly Rent</Label>
                  <Input
                    id="rentAmount"
                    type="number"
                    value={formData.rentAmount}
                    onChange={(e) => setFormData({ ...formData, rentAmount: e.target.value })}
                    placeholder="45000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="leaseStart">Lease Start</Label>
                  <Input
                    id="leaseStart"
                    value={formData.leaseStart}
                    onChange={(e) => setFormData({ ...formData, leaseStart: e.target.value })}
                    placeholder="Apr 01, 2026"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="leaseEnd">Lease End</Label>
                  <Input
                    id="leaseEnd"
                    value={formData.leaseEnd}
                    onChange={(e) => setFormData({ ...formData, leaseEnd: e.target.value })}
                    placeholder="Mar 31, 2027"
                  />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Any additional notes..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setAddTenantOpen(false)
                setEditTenantOpen(false)
                resetForm()
              }}
            >
              Cancel
            </Button>
            <Button onClick={editTenantOpen ? handleEditTenant : handleAddTenant}>
              {editTenantOpen ? "Save Changes" : "Add Tenant"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTenantId} onOpenChange={() => setDeleteTenantId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Tenant</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this tenant? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteTenant}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
