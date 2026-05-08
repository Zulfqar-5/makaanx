"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  Download,
  Filter,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  Clock,
  AlertCircle,
  CreditCard,
  Calendar,
  Building2,
  User,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Eye,
  Mail,
  Banknote,
  DollarSign,
  CalendarDays,
  Crown,
  Lock,
  Brain,
  Sparkles,
} from "lucide-react"
import { useProfile } from "@/lib/profile-context"
import { LockedFeatureCard } from "@/components/landlord/locked-feature-card"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Label } from "@/components/ui/label"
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
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { toast } from "sonner"
import { format } from "date-fns"

interface Payment {
  id: number
  tenant: string
  tenantAvatar: string
  property: string
  propertyAddress: string
  amount: number
  type: "rent" | "deposit" | "utilities" | "maintenance"
  status: "received" | "pending" | "overdue"
  dueDate: string
  paidDate?: string
  paymentMethod?: string
  transactionId?: string
}

const payments: Payment[] = [
  {
    id: 1,
    tenant: "Ali Hassan",
    tenantAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
    property: "Modern Apartment in DHA Phase 5",
    propertyAddress: "Block J, DHA Phase 5, Lahore",
    amount: 45000,
    type: "rent",
    status: "received",
    dueDate: "Apr 01, 2026",
    paidDate: "Mar 30, 2026",
    paymentMethod: "Bank Transfer",
    transactionId: "TXN-2026-001",
  },
  {
    id: 2,
    tenant: "Fatima Khan",
    tenantAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
    property: "Luxury Villa in Bahria Town",
    propertyAddress: "Sector F, Bahria Town, Lahore",
    amount: 85000,
    type: "rent",
    status: "received",
    dueDate: "Apr 01, 2026",
    paidDate: "Apr 01, 2026",
    paymentMethod: "JazzCash",
    transactionId: "TXN-2026-002",
  },
  {
    id: 3,
    tenant: "Ahmed Raza",
    tenantAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
    property: "Studio Apartment in Model Town",
    propertyAddress: "Block C, Model Town, Lahore",
    amount: 25000,
    type: "rent",
    status: "pending",
    dueDate: "Apr 15, 2026",
  },
  {
    id: 4,
    tenant: "Sara Ahmed",
    tenantAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
    property: "Penthouse in Johar Town",
    propertyAddress: "Block A, Johar Town, Lahore",
    amount: 75000,
    type: "rent",
    status: "overdue",
    dueDate: "Apr 05, 2026",
  },
  {
    id: 5,
    tenant: "Mohammad Usman",
    tenantAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100",
    property: "Apartment 2C",
    propertyAddress: "Block D, DHA Phase 6, Lahore",
    amount: 55000,
    type: "rent",
    status: "pending",
    dueDate: "Apr 10, 2026",
  },
  {
    id: 6,
    tenant: "Ali Hassan",
    tenantAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
    property: "Modern Apartment in DHA Phase 5",
    propertyAddress: "Block J, DHA Phase 5, Lahore",
    amount: 5200,
    type: "utilities",
    status: "pending",
    dueDate: "Apr 20, 2026",
  },
  {
    id: 7,
    tenant: "Fatima Khan",
    tenantAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
    property: "Luxury Villa in Bahria Town",
    propertyAddress: "Sector F, Bahria Town, Lahore",
    amount: 170000,
    type: "deposit",
    status: "received",
    dueDate: "Mar 01, 2026",
    paidDate: "Mar 01, 2026",
    paymentMethod: "Bank Transfer",
    transactionId: "TXN-2026-003",
  },
]

const revenueData = [
  { month: "Jan", revenue: 320000, collected: 295000 },
  { month: "Feb", revenue: 340000, collected: 330000 },
  { month: "Mar", revenue: 380000, collected: 375000 },
  { month: "Apr", revenue: 420000, collected: 285000 },
  { month: "May", revenue: 450000, collected: 0 },
  { month: "Jun", revenue: 480000, collected: 0 },
]

// AI Forecast Data (Pro only)
const forecastData = [
  { month: "Apr", actual: 420000, predicted: 425000 },
  { month: "May", actual: 0, predicted: 485000 },
  { month: "Jun", actual: 0, predicted: 492000 },
  { month: "Jul", actual: 0, predicted: 510000 },
]

export default function LandlordPaymentsPage() {
  const { isPro, setShowUpgradePrompt } = useProfile()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [showExportDialog, setShowExportDialog] = useState(false)
  const [showInvoiceDialog, setShowInvoiceDialog] = useState(false)
  const [exportDateFrom, setExportDateFrom] = useState<Date | undefined>(new Date(2026, 0, 1))
  const [exportDateTo, setExportDateTo] = useState<Date | undefined>(new Date())
  const [invoiceMonth, setInvoiceMonth] = useState("april")

  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment.tenant.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.property.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || payment.status === statusFilter
    const matchesType = typeFilter === "all" || payment.type === typeFilter
    return matchesSearch && matchesStatus && matchesType
  })

  const stats = {
    totalExpected: payments.reduce((acc, p) => acc + p.amount, 0),
    totalReceived: payments
      .filter((p) => p.status === "received")
      .reduce((acc, p) => acc + p.amount, 0),
    pending: payments
      .filter((p) => p.status === "pending")
      .reduce((acc, p) => acc + p.amount, 0),
    overdue: payments
      .filter((p) => p.status === "overdue")
      .reduce((acc, p) => acc + p.amount, 0),
    collectionRate: Math.round(
      (payments.filter((p) => p.status === "received").reduce((acc, p) => acc + p.amount, 0) /
        payments.reduce((acc, p) => acc + p.amount, 0)) *
        100
    ),
  }

  const sendReminder = (payment: Payment) => {
    toast.success(`Payment reminder sent to ${payment.tenant}`)
  }

  const generateInvoice = (payment: Payment) => {
    const invoiceContent = `
===============================================
             MAKAANX INVOICE
===============================================

Invoice No: INV-${Date.now().toString().slice(-6)}
Date: ${new Date().toLocaleDateString()}

LANDLORD DETAILS:
-----------------
Ahmed Khan
Phone: +92 300 1234567
Email: landlord@makaanx.com

TENANT DETAILS:
---------------
${payment.tenant}
Property: ${payment.property}
Address: ${payment.propertyAddress}

PAYMENT DETAILS:
----------------
Description           Amount (PKR)
-----------------------------------------
${payment.type.charAt(0).toUpperCase() + payment.type.slice(1)} Payment     ${payment.amount.toLocaleString()}
-----------------------------------------
TOTAL DUE:            PKR ${payment.amount.toLocaleString()}

Due Date: ${payment.dueDate}
Status: ${payment.status.toUpperCase()}
${payment.transactionId ? `Transaction ID: ${payment.transactionId}` : ""}
${payment.paidDate ? `Paid Date: ${payment.paidDate}` : ""}

===============================================
         Thank you for your payment!
        Powered by MakaanX Platform
===============================================
`

    const blob = new Blob([invoiceContent], { type: 'text/plain' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Invoice_${payment.tenant.replace(/\s+/g, '_')}_${Date.now()}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)

    toast.success(`Invoice generated for ${payment.property}`)
  }

  const handleExportReport = () => {
    const fromDate = exportDateFrom ? format(exportDateFrom, 'yyyy-MM-dd') : 'N/A'
    const toDate = exportDateTo ? format(exportDateTo, 'yyyy-MM-dd') : 'N/A'

    const reportContent = `
MakaanX Payment Report
======================
Report Period: ${fromDate} to ${toDate}
Generated: ${new Date().toLocaleString()}

SUMMARY
-------
Total Expected: PKR ${stats.totalExpected.toLocaleString()}
Total Received: PKR ${stats.totalReceived.toLocaleString()}
Pending: PKR ${stats.pending.toLocaleString()}
Overdue: PKR ${stats.overdue.toLocaleString()}
Collection Rate: ${stats.collectionRate}%

PAYMENT TRANSACTIONS
--------------------
${payments.map(p => `
Tenant: ${p.tenant}
Property: ${p.property}
Amount: PKR ${p.amount.toLocaleString()}
Type: ${p.type}
Status: ${p.status}
Due Date: ${p.dueDate}
${p.paidDate ? `Paid Date: ${p.paidDate}` : ''}
${p.transactionId ? `Transaction ID: ${p.transactionId}` : ''}
---`).join('\n')}

Report generated by MakaanX
`

    const blob = new Blob([reportContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `MakaanX_Payment_Report_${fromDate}_to_${toDate}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)

    setShowExportDialog(false)
    toast.success("Payment report exported successfully!")
  }

  const handleGenerateAllInvoices = () => {
    const pendingPayments = payments.filter(p => p.status === "pending" || p.status === "overdue")
    
    if (pendingPayments.length === 0) {
      toast.info("No pending invoices to generate")
      return
    }

    const invoicesContent = pendingPayments.map(payment => `
===============================================
             MAKAANX INVOICE
===============================================
Invoice No: INV-${Date.now().toString().slice(-6)}-${payment.id}
Date: ${new Date().toLocaleDateString()}

Tenant: ${payment.tenant}
Property: ${payment.property}
Address: ${payment.propertyAddress}

Amount Due: PKR ${payment.amount.toLocaleString()}
Type: ${payment.type}
Due Date: ${payment.dueDate}
Status: ${payment.status.toUpperCase()}
===============================================
`).join('\n\n')

    const blob = new Blob([invoicesContent], { type: 'text/plain' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `MakaanX_Invoices_${invoiceMonth}_2026.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)

    setShowInvoiceDialog(false)
    toast.success(`${pendingPayments.length} invoices generated successfully!`)
  }

  const openDetails = (payment: Payment) => {
    setSelectedPayment(payment)
    setShowDetails(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Payments</h1>
          <p className="text-muted-foreground mt-1">
            Track and manage rent payments from your tenants
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2" onClick={() => setShowExportDialog(true)}>
            <Download className="h-4 w-4" />
            Export Report
          </Button>
          <Button className="gap-2" onClick={() => setShowInvoiceDialog(true)}>
            <FileText className="h-4 w-4" />
            Generate Invoices
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">PKR {(stats.totalReceived / 1000).toFixed(0)}K</p>
                <p className="text-sm text-muted-foreground">Received</p>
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
                <p className="text-2xl font-bold">PKR {(stats.pending / 1000).toFixed(0)}K</p>
                <p className="text-sm text-muted-foreground">Pending</p>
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
                <p className="text-2xl font-bold">PKR {(stats.overdue / 1000).toFixed(0)}K</p>
                <p className="text-sm text-muted-foreground">Overdue</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.collectionRate}%</p>
                <p className="text-sm text-muted-foreground">Collection Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Collection Progress */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Monthly Collection Progress</CardTitle>
              <CardDescription>April 2026 rent collection status</CardDescription>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold">
                PKR {(stats.totalReceived / 1000).toFixed(0)}K / {(stats.totalExpected / 1000).toFixed(0)}K
              </p>
              <p className="text-sm text-muted-foreground">{stats.collectionRate}% collected</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={stats.collectionRate} className="h-3" />
          <div className="flex justify-between mt-3 text-sm">
            <span className="text-emerald-600">Received: PKR {stats.totalReceived.toLocaleString()}</span>
            <span className="text-amber-600">Pending: PKR {stats.pending.toLocaleString()}</span>
            <span className="text-red-600">Overdue: PKR {stats.overdue.toLocaleString()}</span>
          </div>
        </CardContent>
      </Card>

      {/* AI Payment Forecast - Pro Only */}
      <LockedFeatureCard
        title="AI Payment Forecast"
        description="Revenue predictions for next 3 months"
        icon={Brain}
        featureKey="payment_forecast"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            {forecastData.slice(1).map((item, index) => (
              <div key={index} className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground">{item.month} 2026</p>
                <p className="text-xl font-bold text-foreground">
                  PKR {(item.predicted / 1000).toFixed(0)}K
                </p>
                <Badge className="mt-1 bg-emerald-500/10 text-emerald-600 text-xs">
                  <ArrowUpRight className="h-3 w-3 mr-0.5" />
                  Predicted
                </Badge>
              </div>
            ))}
          </div>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastData}>
                <defs>
                  <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="predicted"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorPredicted)"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number) => [`PKR ${value.toLocaleString()}`, "Predicted"]}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <Sparkles className="h-4 w-4 text-amber-600" />
            <span className="text-sm text-amber-600">
              AI predicts 8% revenue growth over next quarter
            </span>
          </div>
        </div>
      </LockedFeatureCard>

      {/* Revenue Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue Overview</CardTitle>
          <CardDescription>Expected vs collected revenue by month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" tickFormatter={(value) => `${value / 1000}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number) => [`PKR ${value.toLocaleString()}`, ""]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                  name="Expected"
                />
                <Area
                  type="monotone"
                  dataKey="collected"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorCollected)"
                  name="Collected"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 gap-3 flex-wrap">
              <div className="relative flex-1 min-w-[200px] max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by tenant or property..."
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
                  <SelectItem value="received">Received</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="rent">Rent</SelectItem>
                  <SelectItem value="deposit">Deposit</SelectItem>
                  <SelectItem value="utilities">Utilities</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payments List */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Payments</TabsTrigger>
          <TabsTrigger value="pending">
            Pending
            <Badge variant="secondary" className="ml-2">
              {payments.filter((p) => p.status === "pending").length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="overdue">
            Overdue
            <Badge variant="secondary" className="ml-2 bg-red-500/10 text-red-600">
              {payments.filter((p) => p.status === "overdue").length}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredPayments.map((payment, index) => (
              <motion.div
                key={payment.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="overflow-hidden hover:shadow-md transition-shadow">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
                      {/* Tenant & Property Info */}
                      <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={payment.tenantAvatar} />
                          <AvatarFallback>{payment.tenant[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-foreground">{payment.tenant}</h3>
                            <Badge variant="outline" className="capitalize">
                              {payment.type}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                            <Building2 className="h-3 w-3" />
                            {payment.property}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            Due: {payment.dueDate}
                            {payment.paidDate && (
                              <span className="text-emerald-600">
                                (Paid: {payment.paidDate})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Amount & Status */}
                      <div className="flex items-center gap-4 sm:gap-6">
                        <div className="text-right">
                          <p className="text-xl font-bold text-foreground">
                            PKR {payment.amount.toLocaleString()}
                          </p>
                          {payment.paymentMethod && (
                            <p className="text-sm text-muted-foreground">{payment.paymentMethod}</p>
                          )}
                        </div>
                        <Badge
                          className={
                            payment.status === "received"
                              ? "bg-emerald-500 hover:bg-emerald-600"
                              : payment.status === "pending"
                              ? "bg-amber-500 hover:bg-amber-600"
                              : "bg-red-500 hover:bg-red-600"
                          }
                        >
                          {payment.status === "received" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                          {payment.status === "pending" && <Clock className="h-3 w-3 mr-1" />}
                          {payment.status === "overdue" && <AlertCircle className="h-3 w-3 mr-1" />}
                          {payment.status}
                        </Badge>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-5 w-5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openDetails(payment)}>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => generateInvoice(payment)}>
                              <FileText className="h-4 w-4 mr-2" />
                              Generate Invoice
                            </DropdownMenuItem>
                            {payment.status !== "received" && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => sendReminder(payment)}>
                                  <Mail className="h-4 w-4 mr-2" />
                                  Send Reminder
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredPayments.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No payments found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or filters
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          {payments
            .filter((p) => p.status === "pending")
            .map((payment) => (
              <Card key={payment.id} className="overflow-hidden">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={payment.tenantAvatar} />
                        <AvatarFallback>{payment.tenant[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold">{payment.tenant}</h3>
                        <p className="text-sm text-muted-foreground">{payment.property}</p>
                        <p className="text-sm text-muted-foreground">Due: {payment.dueDate}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="text-xl font-bold">PKR {payment.amount.toLocaleString()}</p>
                      <Button size="sm" onClick={() => sendReminder(payment)}>
                        Send Reminder
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
        </TabsContent>

        <TabsContent value="overdue" className="space-y-4">
          {payments
            .filter((p) => p.status === "overdue")
            .map((payment) => (
              <Card key={payment.id} className="overflow-hidden border-red-500/20 bg-red-500/5">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={payment.tenantAvatar} />
                        <AvatarFallback>{payment.tenant[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold">{payment.tenant}</h3>
                        <p className="text-sm text-muted-foreground">{payment.property}</p>
                        <p className="text-sm text-red-600">Overdue since: {payment.dueDate}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="text-xl font-bold text-red-600">PKR {payment.amount.toLocaleString()}</p>
                      <Button size="sm" variant="destructive" onClick={() => sendReminder(payment)}>
                        <AlertCircle className="h-4 w-4 mr-2" />
                        Urgent Reminder
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
        </TabsContent>
      </Tabs>

      {/* Payment Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Payment Details</DialogTitle>
          </DialogHeader>
          {selectedPayment && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14">
                  <AvatarImage src={selectedPayment.tenantAvatar} />
                  <AvatarFallback>{selectedPayment.tenant[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-semibold">{selectedPayment.tenant}</h3>
                  <p className="text-sm text-muted-foreground">{selectedPayment.property}</p>
                </div>
              </div>

              <div className="grid gap-4 p-4 bg-muted/50 rounded-xl">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-bold text-lg">PKR {selectedPayment.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type</span>
                  <Badge variant="outline" className="capitalize">{selectedPayment.type}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <Badge
                    className={
                      selectedPayment.status === "received"
                        ? "bg-emerald-500"
                        : selectedPayment.status === "pending"
                        ? "bg-amber-500"
                        : "bg-red-500"
                    }
                  >
                    {selectedPayment.status}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Due Date</span>
                  <span>{selectedPayment.dueDate}</span>
                </div>
                {selectedPayment.paidDate && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Paid Date</span>
                    <span className="text-emerald-600">{selectedPayment.paidDate}</span>
                  </div>
                )}
                {selectedPayment.paymentMethod && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payment Method</span>
                    <span>{selectedPayment.paymentMethod}</span>
                  </div>
                )}
                {selectedPayment.transactionId && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Transaction ID</span>
                    <span className="font-mono text-sm">{selectedPayment.transactionId}</span>
                  </div>
                )}
              </div>

              <div className="text-sm text-muted-foreground">
                <strong>Property Address:</strong> {selectedPayment.propertyAddress}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetails(false)}>
              Close
            </Button>
            {selectedPayment && (
              <Button onClick={() => generateInvoice(selectedPayment)}>
                <FileText className="h-4 w-4 mr-2" />
                Generate Invoice
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Export Report Dialog */}
      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Export Payment Report</DialogTitle>
            <DialogDescription>Select date range for your payment report</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>From Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarDays className="mr-2 h-4 w-4" />
                    {exportDateFrom ? format(exportDateFrom, "PPP") : "Select start date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={exportDateFrom}
                    onSelect={setExportDateFrom}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>To Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarDays className="mr-2 h-4 w-4" />
                    {exportDateTo ? format(exportDateTo, "PPP") : "Select end date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={exportDateTo}
                    onSelect={setExportDateTo}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="p-3 bg-muted/50 rounded-lg text-sm">
              <p className="text-muted-foreground">
                This will export all payment records between the selected dates including received, pending, and overdue payments.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExportDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleExportReport}>
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Generate Invoices Dialog */}
      <Dialog open={showInvoiceDialog} onOpenChange={setShowInvoiceDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Generate Invoices</DialogTitle>
            <DialogDescription>Generate invoices for all pending and overdue payments</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Invoice Month</Label>
              <Select value={invoiceMonth} onValueChange={setInvoiceMonth}>
                <SelectTrigger>
                  <SelectValue placeholder="Select month" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="january">January 2026</SelectItem>
                  <SelectItem value="february">February 2026</SelectItem>
                  <SelectItem value="march">March 2026</SelectItem>
                  <SelectItem value="april">April 2026</SelectItem>
                  <SelectItem value="may">May 2026</SelectItem>
                  <SelectItem value="june">June 2026</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Pending Payments</span>
                <span className="font-medium">{payments.filter(p => p.status === "pending").length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Overdue Payments</span>
                <span className="font-medium text-red-600">{payments.filter(p => p.status === "overdue").length}</span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t">
                <span className="font-medium">Total Invoices to Generate</span>
                <span className="font-bold">{payments.filter(p => p.status === "pending" || p.status === "overdue").length}</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInvoiceDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleGenerateAllInvoices}>
              <FileText className="h-4 w-4 mr-2" />
              Generate All Invoices
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
