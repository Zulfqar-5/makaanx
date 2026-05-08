"use client"

import { useState } from "react"
import {
  Search,
  MoreHorizontal,
  Eye,
  Ban,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  User,
  Calendar,
  Flag,
  Trash2,
  Send,
  Filter,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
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
import { toast } from "sonner"

const initialConversations = [
  {
    id: 1,
    participants: [
      { name: "Ahmed Khan", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100", type: "landlord" },
      { name: "Fatima Ali", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100", type: "tenant" },
    ],
    property: "Luxury Apartment DHA Phase 5",
    lastMessage: "When can we schedule a viewing?",
    lastMessageTime: "10 min ago",
    unread: 2,
    flagged: false,
    status: "active",
    messages: [
      { id: 1, sender: "Fatima Ali", text: "Hi, I'm interested in your apartment listing.", time: "2:30 PM" },
      { id: 2, sender: "Ahmed Khan", text: "Hello! Yes, it's still available.", time: "2:35 PM" },
      { id: 3, sender: "Fatima Ali", text: "Great! What's the monthly rent?", time: "2:40 PM" },
      { id: 4, sender: "Ahmed Khan", text: "It's PKR 85,000 per month, all utilities included.", time: "2:45 PM" },
      { id: 5, sender: "Fatima Ali", text: "When can we schedule a viewing?", time: "2:50 PM" },
    ],
  },
  {
    id: 2,
    participants: [
      { name: "Mohammad Usman", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100", type: "landlord" },
      { name: "Sara Ahmed", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100", type: "tenant" },
    ],
    property: "Studio in Gulberg III",
    lastMessage: "Please send proof of employment",
    lastMessageTime: "1 hour ago",
    unread: 0,
    flagged: true,
    status: "flagged",
    messages: [
      { id: 1, sender: "Sara Ahmed", text: "I'd like to rent the studio.", time: "1:00 PM" },
      { id: 2, sender: "Mohammad Usman", text: "Please send proof of employment", time: "1:30 PM" },
    ],
  },
  {
    id: 3,
    participants: [
      { name: "Ali Hassan", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100", type: "landlord" },
      { name: "Ayesha Malik", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100", type: "tenant" },
    ],
    property: "3 Bedroom House Bahria Town",
    lastMessage: "Contract has been signed. Thank you!",
    lastMessageTime: "3 hours ago",
    unread: 0,
    flagged: false,
    status: "completed",
    messages: [
      { id: 1, sender: "Ayesha Malik", text: "I've reviewed the contract.", time: "10:00 AM" },
      { id: 2, sender: "Ali Hassan", text: "Let me know if you have any questions.", time: "10:30 AM" },
      { id: 3, sender: "Ayesha Malik", text: "Contract has been signed. Thank you!", time: "11:00 AM" },
    ],
  },
  {
    id: 4,
    participants: [
      { name: "Imran Ali", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100", type: "tenant" },
      { name: "Zainab Khan", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100", type: "landlord" },
    ],
    property: "Commercial Space Model Town",
    lastMessage: "Is the space still available?",
    lastMessageTime: "5 hours ago",
    unread: 1,
    flagged: false,
    status: "active",
    messages: [
      { id: 1, sender: "Imran Ali", text: "Is the space still available?", time: "9:00 AM" },
    ],
  },
]

export default function AdminMessagesPage() {
  const [conversations, setConversations] = useState(initialConversations)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedConversation, setSelectedConversation] = useState<typeof initialConversations[0] | null>(null)
  const [showConversation, setShowConversation] = useState(false)
  const [adminMessage, setAdminMessage] = useState("")

  const filteredConversations = conversations.filter(c => {
    const matchesSearch = c.participants.some(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         c.property.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || c.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const stats = {
    total: conversations.length,
    active: conversations.filter(c => c.status === "active").length,
    flagged: conversations.filter(c => c.flagged).length,
    unread: conversations.reduce((sum, c) => sum + c.unread, 0),
  }

  const handleFlagConversation = (id: number) => {
    setConversations(prev => prev.map(c => 
      c.id === id ? { ...c, flagged: !c.flagged, status: c.flagged ? "active" : "flagged" } : c
    ))
    toast.success("Conversation flag status updated")
  }

  const handleDeleteConversation = (id: number) => {
    setConversations(prev => prev.filter(c => c.id !== id))
    toast.success("Conversation deleted")
  }

  const handleSendAdminMessage = () => {
    if (!adminMessage.trim() || !selectedConversation) return

    const newMessage = {
      id: selectedConversation.messages.length + 1,
      sender: "Admin",
      text: adminMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setConversations(prev => prev.map(c => 
      c.id === selectedConversation.id 
        ? { ...c, messages: [...c.messages, newMessage], lastMessage: adminMessage, lastMessageTime: "Just now" }
        : c
    ))

    setSelectedConversation(prev => prev ? { ...prev, messages: [...prev.messages, newMessage] } : null)
    setAdminMessage("")
    toast.success("Admin message sent")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Messages</h1>
          <p className="text-muted-foreground">Monitor and moderate user conversations</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-500/10">
                <MessageSquare className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Total Conversations</p>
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
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-amber-500/10">
                <AlertTriangle className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.unread}</p>
                <p className="text-sm text-muted-foreground">Unread Messages</p>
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
                placeholder="Search by user or property..."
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
                <SelectItem value="flagged">Flagged</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Conversations List */}
      <Card>
        <CardHeader>
          <CardTitle>Conversations</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {filteredConversations.map((conversation) => (
              <div
                key={conversation.id}
                className="flex items-center gap-4 p-4 hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => {
                  setSelectedConversation(conversation)
                  setShowConversation(true)
                }}
              >
                <div className="flex -space-x-2">
                  {conversation.participants.map((p, i) => (
                    <Avatar key={i} className="border-2 border-background">
                      <AvatarImage src={p.avatar} />
                      <AvatarFallback>{p.name[0]}</AvatarFallback>
                    </Avatar>
                  ))}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium truncate">
                      {conversation.participants.map(p => p.name).join(" & ")}
                    </p>
                    {conversation.flagged && (
                      <Badge variant="destructive" className="text-xs">Flagged</Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{conversation.property}</p>
                  <p className="text-sm text-muted-foreground truncate">{conversation.lastMessage}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="text-xs text-muted-foreground">{conversation.lastMessageTime}</span>
                  {conversation.unread > 0 && (
                    <Badge className="bg-primary">{conversation.unread}</Badge>
                  )}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={(e) => {
                      e.stopPropagation()
                      setSelectedConversation(conversation)
                      setShowConversation(true)
                    }}>
                      <Eye className="h-4 w-4 mr-2" />
                      View Conversation
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={(e) => {
                      e.stopPropagation()
                      handleFlagConversation(conversation.id)
                    }}>
                      <Flag className="h-4 w-4 mr-2" />
                      {conversation.flagged ? "Unflag" : "Flag"} Conversation
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteConversation(conversation.id)
                      }}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Conversation Dialog */}
      <Dialog open={showConversation} onOpenChange={setShowConversation}>
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Conversation Details</DialogTitle>
            <DialogDescription>
              {selectedConversation?.property}
            </DialogDescription>
          </DialogHeader>
          {selectedConversation && (
            <>
              <div className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
                {selectedConversation.participants.map((p, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Avatar>
                      <AvatarImage src={p.avatar} />
                      <AvatarFallback>{p.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm">{p.name}</p>
                      <Badge variant="outline" className="text-xs capitalize">{p.type}</Badge>
                    </div>
                    {i < selectedConversation.participants.length - 1 && (
                      <span className="mx-2 text-muted-foreground">↔</span>
                    )}
                  </div>
                ))}
              </div>

              <ScrollArea className="flex-1 max-h-[300px] p-4 border rounded-lg">
                <div className="space-y-4">
                  {selectedConversation.messages.map((message) => (
                    <div key={message.id} className={`flex ${message.sender === "Admin" ? "justify-center" : ""}`}>
                      <div className={`max-w-[70%] p-3 rounded-lg ${
                        message.sender === "Admin" 
                          ? "bg-amber-500/10 border border-amber-500/20 text-center" 
                          : "bg-muted/50"
                      }`}>
                        <p className="text-xs font-medium text-muted-foreground mb-1">
                          {message.sender} {message.sender === "Admin" && "(System Message)"}
                        </p>
                        <p className="text-sm">{message.text}</p>
                        <p className="text-xs text-muted-foreground mt-1">{message.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <div className="space-y-2">
                <p className="text-sm font-medium">Send Admin Message</p>
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Type an admin message to both parties..."
                    value={adminMessage}
                    onChange={(e) => setAdminMessage(e.target.value)}
                    className="min-h-[60px]"
                  />
                  <Button onClick={handleSendAdminMessage} disabled={!adminMessage.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConversation(false)}>Close</Button>
            {selectedConversation && (
              <Button
                variant={selectedConversation.flagged ? "secondary" : "destructive"}
                onClick={() => {
                  handleFlagConversation(selectedConversation.id)
                  setSelectedConversation(prev => prev ? { ...prev, flagged: !prev.flagged } : null)
                }}
              >
                <Flag className="h-4 w-4 mr-2" />
                {selectedConversation.flagged ? "Unflag" : "Flag"} Conversation
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
