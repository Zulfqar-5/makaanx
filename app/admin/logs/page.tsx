"use client"

import { useState } from "react"
import {
  Search,
  Filter,
  Download,
  RefreshCw,
  User,
  Shield,
  Building2,
  CreditCard,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  Settings,
  LogIn,
  LogOut,
  Eye,
  Edit,
  Trash2,
  Ban,
  Activity,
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
import { toast } from "sonner"

const initialLogs = [
  {
    id: 1,
    action: "User Login",
    type: "auth",
    user: "Ahmed Khan",
    userAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100",
    userRole: "landlord",
    details: "Successful login from Lahore, Pakistan",
    ip: "192.168.1.100",
    timestamp: "2024-03-10 14:30:00",
    status: "success",
  },
  {
    id: 2,
    action: "Property Listed",
    type: "property",
    user: "Fatima Ali",
    userAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
    userRole: "landlord",
    details: "New property: 3 Bedroom Villa in Bahria Town",
    ip: "192.168.1.101",
    timestamp: "2024-03-10 14:25:00",
    status: "success",
  },
  {
    id: 3,
    action: "Verification Approved",
    type: "admin",
    user: "Super Admin",
    userAvatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100",
    userRole: "admin",
    details: "CNIC verification approved for Mohammad Usman",
    ip: "10.0.0.1",
    timestamp: "2024-03-10 14:20:00",
    status: "success",
  },
  {
    id: 4,
    action: "Payment Received",
    type: "payment",
    user: "System",
    userAvatar: "",
    userRole: "system",
    details: "Monthly rent payment of PKR 85,000 received",
    ip: "system",
    timestamp: "2024-03-10 14:15:00",
    status: "success",
  },
  {
    id: 5,
    action: "Login Failed",
    type: "auth",
    user: "Unknown",
    userAvatar: "",
    userRole: "unknown",
    details: "Failed login attempt - Invalid password (3 attempts)",
    ip: "185.234.72.100",
    timestamp: "2024-03-10 14:10:00",
    status: "error",
  },
  {
    id: 6,
    action: "User Banned",
    type: "admin",
    user: "Super Admin",
    userAvatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100",
    userRole: "admin",
    details: "User 'FakeUser123' banned for fraudulent activity",
    ip: "10.0.0.1",
    timestamp: "2024-03-10 14:05:00",
    status: "warning",
  },
  {
    id: 7,
    action: "Property Deleted",
    type: "property",
    user: "Ali Hassan",
    userAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
    userRole: "landlord",
    details: "Property 'Studio in Johar Town' removed",
    ip: "192.168.1.102",
    timestamp: "2024-03-10 14:00:00",
    status: "success",
  },
  {
    id: 8,
    action: "Settings Updated",
    type: "settings",
    user: "Super Admin",
    userAvatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100",
    userRole: "admin",
    details: "Platform commission rate changed from 2% to 2.5%",
    ip: "10.0.0.1",
    timestamp: "2024-03-10 13:55:00",
    status: "success",
  },
  {
    id: 9,
    action: "Report Submitted",
    type: "report",
    user: "Sara Ahmed",
    userAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
    userRole: "tenant",
    details: "Fraud report submitted for property ID #1234",
    ip: "192.168.1.103",
    timestamp: "2024-03-10 13:50:00",
    status: "warning",
  },
  {
    id: 10,
    action: "Logout",
    type: "auth",
    user: "Mohammad Usman",
    userAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
    userRole: "tenant",
    details: "User logged out",
    ip: "192.168.1.104",
    timestamp: "2024-03-10 13:45:00",
    status: "success",
  },
]

const getActionIcon = (type: string) => {
  switch (type) {
    case "auth":
      return LogIn
    case "property":
      return Building2
    case "payment":
      return CreditCard
    case "admin":
      return Shield
    case "settings":
      return Settings
    case "report":
      return AlertTriangle
    default:
      return Activity
  }
}

export default function AdminLogsPage() {
  const [logs, setLogs] = useState(initialLogs)
  const [searchQuery, setSearchQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedLog, setSelectedLog] = useState<typeof initialLogs[0] | null>(null)
  const [showDetails, setShowDetails] = useState(false)

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.details.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = typeFilter === "all" || log.type === typeFilter
    const matchesStatus = statusFilter === "all" || log.status === statusFilter
    return matchesSearch && matchesType && matchesStatus
  })

  const stats = {
    total: logs.length,
    success: logs.filter(l => l.status === "success").length,
    warning: logs.filter(l => l.status === "warning").length,
    error: logs.filter(l => l.status === "error").length,
  }

  const handleExport = () => {
    toast.success("Logs exported to CSV")
  }

  const handleRefresh = () => {
    toast.success("Logs refreshed")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">System Logs</h1>
          <p className="text-muted-foreground">Monitor all platform activity and events</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-500/10">
                <Activity className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Total Events</p>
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
                <p className="text-2xl font-bold">{stats.success}</p>
                <p className="text-sm text-muted-foreground">Successful</p>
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
                <p className="text-2xl font-bold">{stats.warning}</p>
                <p className="text-sm text-muted-foreground">Warnings</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-red-500/10">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.error}</p>
                <p className="text-sm text-muted-foreground">Errors</p>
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
                placeholder="Search logs..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="auth">Authentication</SelectItem>
                <SelectItem value="property">Property</SelectItem>
                <SelectItem value="payment">Payment</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="settings">Settings</SelectItem>
                <SelectItem value="report">Reports</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="error">Error</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => {
                const ActionIcon = getActionIcon(log.type)
                return (
                  <TableRow key={log.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-lg ${
                          log.type === "auth" ? "bg-blue-500/10" :
                          log.type === "property" ? "bg-emerald-500/10" :
                          log.type === "payment" ? "bg-purple-500/10" :
                          log.type === "admin" ? "bg-red-500/10" :
                          "bg-gray-500/10"
                        }`}>
                          <ActionIcon className={`h-4 w-4 ${
                            log.type === "auth" ? "text-blue-600" :
                            log.type === "property" ? "text-emerald-600" :
                            log.type === "payment" ? "text-purple-600" :
                            log.type === "admin" ? "text-red-600" :
                            "text-gray-600"
                          }`} />
                        </div>
                        <span className="font-medium">{log.action}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {log.userAvatar ? (
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={log.userAvatar} />
                            <AvatarFallback>{log.user[0]}</AvatarFallback>
                          </Avatar>
                        ) : (
                          <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                            <User className="h-4 w-4 text-muted-foreground" />
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-medium">{log.user}</p>
                          <Badge variant="outline" className="text-xs capitalize">{log.userRole}</Badge>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-muted-foreground line-clamp-1">{log.details}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-muted-foreground">{log.timestamp}</p>
                    </TableCell>
                    <TableCell>
                      <Badge className={
                        log.status === "success" ? "bg-emerald-500" :
                        log.status === "warning" ? "bg-amber-500" :
                        "bg-red-500"
                      }>
                        {log.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedLog(log)
                          setShowDetails(true)
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Log Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Log Details</DialogTitle>
            <DialogDescription>Full event information</DialogDescription>
          </DialogHeader>
          {selectedLog && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                {selectedLog.userAvatar ? (
                  <Avatar>
                    <AvatarImage src={selectedLog.userAvatar} />
                    <AvatarFallback>{selectedLog.user[0]}</AvatarFallback>
                  </Avatar>
                ) : (
                  <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                    <User className="h-5 w-5 text-muted-foreground" />
                  </div>
                )}
                <div>
                  <p className="font-medium">{selectedLog.user}</p>
                  <Badge variant="outline" className="capitalize">{selectedLog.userRole}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Action</p>
                  <p className="font-medium">{selectedLog.action}</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Type</p>
                  <Badge variant="outline" className="capitalize">{selectedLog.type}</Badge>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge className={
                    selectedLog.status === "success" ? "bg-emerald-500" :
                    selectedLog.status === "warning" ? "bg-amber-500" :
                    "bg-red-500"
                  }>
                    {selectedLog.status}
                  </Badge>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">IP Address</p>
                  <p className="font-mono text-sm">{selectedLog.ip}</p>
                </div>
              </div>

              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">Details</p>
                <p className="text-sm">{selectedLog.details}</p>
              </div>

              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">Timestamp</p>
                <p className="font-mono text-sm">{selectedLog.timestamp}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetails(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
