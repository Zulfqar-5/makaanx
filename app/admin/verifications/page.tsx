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
  Shield,
  FileText,
  User,
  Calendar,
  Download,
  AlertTriangle,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"

const initialVerifications = [
  {
    id: 1,
    user: "Ahmed Khan",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100",
    email: "ahmed.khan@email.com",
    type: "CNIC",
    documentNumber: "35201-1234567-8",
    submittedAt: "2024-03-10",
    status: "pending",
    userType: "landlord",
    documents: ["cnic_front.jpg", "cnic_back.jpg"],
  },
  {
    id: 2,
    user: "Fatima Ali",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
    email: "fatima.ali@email.com",
    type: "Property Ownership",
    documentNumber: "LOE-2024-5678",
    submittedAt: "2024-03-09",
    status: "in_review",
    userType: "landlord",
    documents: ["ownership_deed.pdf", "utility_bill.pdf"],
  },
  {
    id: 3,
    user: "Mohammad Usman",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
    email: "m.usman@email.com",
    type: "CNIC",
    documentNumber: "35202-9876543-2",
    submittedAt: "2024-03-08",
    status: "pending",
    userType: "tenant",
    documents: ["cnic_front.jpg", "cnic_back.jpg"],
  },
  {
    id: 4,
    user: "Sara Ahmed",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
    email: "sara.ahmed@email.com",
    type: "Employment",
    documentNumber: "EMP-2024-1234",
    submittedAt: "2024-03-07",
    status: "approved",
    userType: "tenant",
    documents: ["employment_letter.pdf", "salary_slip.pdf"],
  },
  {
    id: 5,
    user: "Ali Hassan",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
    email: "ali.hassan@email.com",
    type: "Bank Statement",
    documentNumber: "BS-2024-9999",
    submittedAt: "2024-03-06",
    status: "rejected",
    userType: "tenant",
    rejectionReason: "Document quality too low to verify",
    documents: ["bank_statement.pdf"],
  },
]

export default function AdminVerificationsPage() {
  const [verifications, setVerifications] = useState(initialVerifications)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [selectedVerification, setSelectedVerification] = useState<typeof initialVerifications[0] | null>(null)
  const [showReviewDialog, setShowReviewDialog] = useState(false)
  const [rejectionReason, setRejectionReason] = useState("")

  const filteredVerifications = verifications.filter(v => {
    const matchesSearch = v.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         v.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         v.documentNumber.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || v.status === statusFilter
    const matchesType = typeFilter === "all" || v.type.toLowerCase().includes(typeFilter)
    return matchesSearch && matchesStatus && matchesType
  })

  const stats = {
    total: verifications.length,
    pending: verifications.filter(v => v.status === "pending").length,
    inReview: verifications.filter(v => v.status === "in_review").length,
    approved: verifications.filter(v => v.status === "approved").length,
    rejected: verifications.filter(v => v.status === "rejected").length,
  }

  const handleApprove = (id: number) => {
    setVerifications(prev => prev.map(v => v.id === id ? { ...v, status: "approved" } : v))
    setShowReviewDialog(false)
    setSelectedVerification(null)
    toast.success("Verification approved successfully")
  }

  const handleReject = (id: number) => {
    if (!rejectionReason.trim()) {
      toast.error("Please provide a rejection reason")
      return
    }
    setVerifications(prev => prev.map(v => v.id === id ? { ...v, status: "rejected", rejectionReason } : v))
    setShowReviewDialog(false)
    setSelectedVerification(null)
    setRejectionReason("")
    toast.success("Verification rejected")
  }

  const handleStartReview = (id: number) => {
    setVerifications(prev => prev.map(v => v.id === id ? { ...v, status: "in_review" } : v))
    toast.success("Review started")
  }

  const openReviewDialog = (verification: typeof initialVerifications[0]) => {
    setSelectedVerification(verification)
    setShowReviewDialog(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Verifications</h1>
          <p className="text-muted-foreground">Review and process user verification requests</p>
        </div>
        <Button variant="outline" onClick={() => toast.success("Verification report exported")}>
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-sm text-muted-foreground">Total</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
              <p className="text-sm text-muted-foreground">Pending</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{stats.inReview}</p>
              <p className="text-sm text-muted-foreground">In Review</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-600">{stats.approved}</p>
              <p className="text-sm text-muted-foreground">Approved</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
              <p className="text-sm text-muted-foreground">Rejected</p>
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
                placeholder="Search by name, email, or document number..."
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
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_review">In Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Document Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="cnic">CNIC</SelectItem>
                <SelectItem value="property">Property Ownership</SelectItem>
                <SelectItem value="employment">Employment</SelectItem>
                <SelectItem value="bank">Bank Statement</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Verifications Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Document Type</TableHead>
                <TableHead>Document Number</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredVerifications.map((verification) => (
                <TableRow key={verification.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={verification.avatar} />
                        <AvatarFallback>{verification.user[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{verification.user}</p>
                        <p className="text-sm text-muted-foreground">{verification.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{verification.type}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{verification.documentNumber}</TableCell>
                  <TableCell>{verification.submittedAt}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        verification.status === "approved"
                          ? "bg-emerald-500"
                          : verification.status === "rejected"
                          ? "bg-red-500"
                          : verification.status === "in_review"
                          ? "bg-blue-500"
                          : "bg-amber-500"
                      }
                    >
                      {verification.status === "in_review" ? "In Review" : verification.status}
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
                        <DropdownMenuItem onClick={() => openReviewDialog(verification)}>
                          <Eye className="h-4 w-4 mr-2" />
                          Review
                        </DropdownMenuItem>
                        {verification.status === "pending" && (
                          <DropdownMenuItem onClick={() => handleStartReview(verification.id)}>
                            <Clock className="h-4 w-4 mr-2" />
                            Start Review
                          </DropdownMenuItem>
                        )}
                        {(verification.status === "pending" || verification.status === "in_review") && (
                          <>
                            <DropdownMenuItem className="text-emerald-600" onClick={() => handleApprove(verification.id)}>
                              <CheckCircle2 className="h-4 w-4 mr-2" />
                              Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => openReviewDialog(verification)}>
                              <XCircle className="h-4 w-4 mr-2" />
                              Reject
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

      {/* Review Dialog */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review Verification</DialogTitle>
            <DialogDescription>Review submitted documents and approve or reject the verification</DialogDescription>
          </DialogHeader>
          {selectedVerification && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                <Avatar className="h-14 w-14">
                  <AvatarImage src={selectedVerification.avatar} />
                  <AvatarFallback>{selectedVerification.user[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-lg">{selectedVerification.user}</h3>
                  <p className="text-sm text-muted-foreground">{selectedVerification.email}</p>
                  <Badge variant="outline" className="mt-1 capitalize">{selectedVerification.userType}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Document Type</p>
                  <p className="font-medium">{selectedVerification.type}</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Document Number</p>
                  <p className="font-mono">{selectedVerification.documentNumber}</p>
                </div>
              </div>

              <div className="p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
                <p className="text-sm font-medium text-blue-600 mb-2">Submitted Documents</p>
                <div className="flex flex-wrap gap-2">
                  {selectedVerification.documents.map((doc, i) => (
                    <Button key={i} variant="outline" size="sm" onClick={() => toast.success(`Opening ${doc}`)}>
                      <FileText className="h-4 w-4 mr-2" />
                      {doc}
                    </Button>
                  ))}
                </div>
              </div>

              {selectedVerification.status !== "approved" && (
                <div className="space-y-2">
                  <Label>Rejection Reason (required for rejection)</Label>
                  <Textarea
                    placeholder="Enter reason for rejection..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                  />
                </div>
              )}

              {selectedVerification.rejectionReason && (
                <div className="p-4 bg-red-500/10 rounded-lg border border-red-500/20">
                  <p className="text-sm font-medium text-red-600">Previous Rejection Reason</p>
                  <p className="text-sm text-red-600/80">{selectedVerification.rejectionReason}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => {
              setShowReviewDialog(false)
              setSelectedVerification(null)
              setRejectionReason("")
            }}>
              Close
            </Button>
            {selectedVerification && (selectedVerification.status === "pending" || selectedVerification.status === "in_review") && (
              <>
                <Button variant="destructive" onClick={() => handleReject(selectedVerification.id)}>
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject
                </Button>
                <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => handleApprove(selectedVerification.id)}>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Approve
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
