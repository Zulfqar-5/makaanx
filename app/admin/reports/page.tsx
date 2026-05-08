"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Flag,
  User,
  Building2,
  Ban,
  MessageSquare,
  Calendar,
  Download,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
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

const initialReports = [
  {
    id: 1,
    type: "Fraud",
    priority: "urgent",
    description: "Suspicious listing with fake images and unrealistic pricing",
    property: "Luxury Villa DHA Phase 8",
    propertyId: 101,
    reportedBy: "Ahmed Khan",
    reporterAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100",
    reporterEmail: "ahmed.khan@email.com",
    reportedUser: "Fake Landlord",
    reportedUserId: 999,
    status: "open",
    createdAt: "2024-03-10",
    notes: [],
  },
  {
    id: 2,
    type: "Harassment",
    priority: "high",
    description: "Landlord sending threatening messages after viewing cancellation",
    property: "Apartment in Gulberg",
    propertyId: 102,
    reportedBy: "Fatima Ali",
    reporterAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
    reporterEmail: "fatima.ali@email.com",
    reportedUser: "Mohammad Tariq",
    reportedUserId: 456,
    status: "investigating",
    createdAt: "2024-03-09",
    notes: ["Initial contact made with reported user"],
  },
  {
    id: 3,
    type: "Scam",
    priority: "high",
    description: "Requesting advance payment before showing property",
    property: "Room in Model Town",
    propertyId: 103,
    reportedBy: "Sara Ahmed",
    reporterAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
    reporterEmail: "sara.ahmed@email.com",
    reportedUser: "Unknown User",
    reportedUserId: 789,
    status: "open",
    createdAt: "2024-03-08",
    notes: [],
  },
  {
    id: 4,
    type: "Misleading Info",
    priority: "medium",
    description: "Property photos do not match actual condition",
    property: "Studio in Johar Town",
    propertyId: 104,
    reportedBy: "Ali Hassan",
    reporterAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
    reporterEmail: "ali.hassan@email.com",
    reportedUser: "Ayesha Malik",
    reportedUserId: 321,
    status: "resolved",
    createdAt: "2024-03-05",
    resolution: "Warning issued to property owner",
    notes: ["Photos verified and updated by owner"],
  },
  {
    id: 5,
    type: "Other",
    priority: "low",
    description: "Duplicate listing of same property",
    property: "Commercial Space in Faisal Town",
    propertyId: 105,
    reportedBy: "Mohammad Usman",
    reporterAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
    reporterEmail: "m.usman@email.com",
    reportedUser: "Imran Ali",
    reportedUserId: 654,
    status: "dismissed",
    createdAt: "2024-03-04",
    resolution: "Not a duplicate, different units in same building",
    notes: [],
  },
]

export default function AdminReportsPage() {
  const [reports, setReports] = useState(initialReports)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [selectedReport, setSelectedReport] = useState<typeof initialReports[0] | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [showBanConfirm, setShowBanConfirm] = useState(false)
  const [resolution, setResolution] = useState("")

  const filteredReports = reports.filter(r => {
    const matchesSearch = r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         r.property.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         r.reportedBy.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || r.status === statusFilter
    const matchesPriority = priorityFilter === "all" || r.priority === priorityFilter
    return matchesSearch && matchesStatus && matchesPriority
  })

  const stats = {
    total: reports.length,
    open: reports.filter(r => r.status === "open").length,
    investigating: reports.filter(r => r.status === "investigating").length,
    resolved: reports.filter(r => r.status === "resolved").length,
    urgent: reports.filter(r => r.priority === "urgent" && r.status !== "resolved").length,
  }

  const handleStartInvestigation = (id: number) => {
    setReports(prev => prev.map(r => r.id === id ? { ...r, status: "investigating" } : r))
    toast.success("Investigation started")
  }

  const handleResolve = (id: number) => {
    if (!resolution.trim()) {
      toast.error("Please provide a resolution")
      return
    }
    setReports(prev => prev.map(r => r.id === id ? { ...r, status: "resolved", resolution } : r))
    setShowDetails(false)
    setSelectedReport(null)
    setResolution("")
    toast.success("Report resolved")
  }

  const handleDismiss = (id: number) => {
    setReports(prev => prev.map(r => r.id === id ? { ...r, status: "dismissed", resolution: "Report dismissed after review" } : r))
    setShowDetails(false)
    setSelectedReport(null)
    toast.success("Report dismissed")
  }

  const handleBanUser = () => {
    if (selectedReport) {
      setReports(prev => prev.map(r => r.id === selectedReport.id ? { ...r, status: "resolved", resolution: "User banned from platform" } : r))
      setShowBanConfirm(false)
      setShowDetails(false)
      setSelectedReport(null)
      toast.success(`User "${selectedReport.reportedUser}" has been banned`)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reports & Complaints</h1>
          <p className="text-muted-foreground">Manage user reports and platform complaints</p>
        </div>
        <Button variant="outline" onClick={() => toast.success("Reports exported")}>
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-sm text-muted-foreground">Total Reports</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-red-500/20 bg-red-500/5">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">{stats.urgent}</p>
              <p className="text-sm text-muted-foreground">Urgent</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-600">{stats.open}</p>
              <p className="text-sm text-muted-foreground">Open</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{stats.investigating}</p>
              <p className="text-sm text-muted-foreground">Investigating</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-600">{stats.resolved}</p>
              <p className="text-sm text-muted-foreground">Resolved</p>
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
                placeholder="Search reports..."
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
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="investigating">Investigating</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="dismissed">Dismissed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report</TableHead>
                <TableHead>Property</TableHead>
                <TableHead>Reported By</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell>
                    <div>
                      <Badge className={
                        report.type === "Fraud" ? "bg-red-500" :
                        report.type === "Harassment" ? "bg-purple-500" :
                        report.type === "Scam" ? "bg-orange-500" :
                        "bg-gray-500"
                      }>
                        {report.type}
                      </Badge>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                        {report.description}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{report.property}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={report.reporterAvatar} />
                        <AvatarFallback>{report.reportedBy[0]}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm">{report.reportedBy}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={
                      report.priority === "urgent" ? "border-red-500 text-red-600" :
                      report.priority === "high" ? "border-orange-500 text-orange-600" :
                      report.priority === "medium" ? "border-amber-500 text-amber-600" :
                      "border-gray-500 text-gray-600"
                    }>
                      {report.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={
                      report.status === "open" ? "bg-amber-500" :
                      report.status === "investigating" ? "bg-blue-500" :
                      report.status === "resolved" ? "bg-emerald-500" :
                      "bg-gray-500"
                    }>
                      {report.status}
                    </Badge>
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
                          setSelectedReport(report)
                          setShowDetails(true)
                        }}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        {report.status === "open" && (
                          <DropdownMenuItem onClick={() => handleStartInvestigation(report.id)}>
                            <Clock className="h-4 w-4 mr-2" />
                            Start Investigation
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        {report.status !== "resolved" && report.status !== "dismissed" && (
                          <>
                            <DropdownMenuItem className="text-emerald-600" onClick={() => {
                              setSelectedReport(report)
                              setShowDetails(true)
                            }}>
                              <CheckCircle2 className="h-4 w-4 mr-2" />
                              Resolve
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => {
                              setSelectedReport(report)
                              setShowBanConfirm(true)
                            }}>
                              <Ban className="h-4 w-4 mr-2" />
                              Ban User
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Report Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Report Details</DialogTitle>
            <DialogDescription>Full report information and resolution options</DialogDescription>
          </DialogHeader>
          {selectedReport && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={
                  selectedReport.type === "Fraud" ? "bg-red-500" :
                  selectedReport.type === "Harassment" ? "bg-purple-500" :
                  selectedReport.type === "Scam" ? "bg-orange-500" :
                  "bg-gray-500"
                }>
                  {selectedReport.type}
                </Badge>
                <Badge variant="outline" className={
                  selectedReport.priority === "urgent" ? "border-red-500 text-red-600" :
                  selectedReport.priority === "high" ? "border-orange-500 text-orange-600" :
                  "border-amber-500 text-amber-600"
                }>
                  {selectedReport.priority}
                </Badge>
                <Badge className={
                  selectedReport.status === "open" ? "bg-amber-500" :
                  selectedReport.status === "investigating" ? "bg-blue-500" :
                  selectedReport.status === "resolved" ? "bg-emerald-500" :
                  "bg-gray-500"
                }>
                  {selectedReport.status}
                </Badge>
              </div>

              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">Description</p>
                <p>{selectedReport.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Property</p>
                  <p className="font-medium">{selectedReport.property}</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Reported User</p>
                  <p className="font-medium">{selectedReport.reportedUser}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Avatar>
                  <AvatarImage src={selectedReport.reporterAvatar} />
                  <AvatarFallback>{selectedReport.reportedBy[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{selectedReport.reportedBy}</p>
                  <p className="text-sm text-muted-foreground">{selectedReport.reporterEmail}</p>
                </div>
              </div>

              {selectedReport.resolution && (
                <div className="p-4 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                  <p className="text-sm font-medium text-emerald-600">Resolution</p>
                  <p className="text-sm">{selectedReport.resolution}</p>
                </div>
              )}

              {selectedReport.status !== "resolved" && selectedReport.status !== "dismissed" && (
                <div className="space-y-2">
                  <Label>Resolution Notes</Label>
                  <Textarea
                    placeholder="Enter resolution details..."
                    value={resolution}
                    onChange={(e) => setResolution(e.target.value)}
                  />
                </div>
              )}
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => {
              setShowDetails(false)
              setSelectedReport(null)
              setResolution("")
            }}>
              Close
            </Button>
            {selectedReport && selectedReport.status !== "resolved" && selectedReport.status !== "dismissed" && (
              <>
                <Button variant="secondary" onClick={() => handleDismiss(selectedReport.id)}>
                  <XCircle className="h-4 w-4 mr-2" />
                  Dismiss
                </Button>
                <Button variant="destructive" onClick={() => setShowBanConfirm(true)}>
                  <Ban className="h-4 w-4 mr-2" />
                  Ban User
                </Button>
                <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => handleResolve(selectedReport.id)}>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Resolve
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ban Confirmation */}
      <AlertDialog open={showBanConfirm} onOpenChange={setShowBanConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ban User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to ban "{selectedReport?.reportedUser}"? This will:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Remove all their active listings</li>
                <li>Prevent them from logging in</li>
                <li>Cancel any pending transactions</li>
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleBanUser}
            >
              Ban User
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
