"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  Send,
  Paperclip,
  Smile,
  MoreVertical,
  Phone,
  Video,
  Info,
  Check,
  CheckCheck,
  Image as ImageIcon,
  MapPin,
  ArrowLeft,
  Star,
  Shield,
  X,
  File,
  Download,
  Building2,
  User,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const emojiCategories = {
  smileys: ["😀", "😃", "😄", "😁", "😆", "😅", "🤣", "😂", "🙂", "😊", "😇", "🥰", "😍", "🤩", "😘", "😗", "😚", "😙", "🥲", "😋"],
  gestures: ["👍", "👎", "👏", "🙌", "🤝", "👋", "✌️", "🤞", "🤟", "🤙", "👌", "🤌", "👈", "👉", "👆", "👇", "☝️", "✋", "🤚", "🖐️"],
  hearts: ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔", "❣️", "💕", "💞", "💓", "💗", "💖", "💘", "💝", "💟", "♥️"],
  objects: ["🏠", "🏡", "🏢", "🏬", "🏣", "🏤", "🏥", "🏦", "🏨", "🏩", "🏪", "🏫", "🏭", "🔑", "🗝️", "📱", "💻", "📧", "📞", "💰"],
}

interface Message {
  id: number
  senderId: number | "me"
  content: string
  timestamp: string
  status: "sent" | "delivered" | "read"
  type?: "text" | "location" | "image" | "file"
  locationData?: {
    address: string
    coordinates: { lat: number; lng: number }
  }
  imageUrl?: string
  fileData?: {
    name: string
    size: string
    type: string
  }
}

interface Conversation {
  id: number
  name: string
  avatar: string
  lastMessage: string
  timestamp: string
  unread: number
  online: boolean
  role: "tenant" | "applicant" | "support"
  verified: boolean
  property: string
  propertyId: string
  propertyImage: string
  email?: string
  phone?: string
}

const initialConversations: Conversation[] = [
  {
    id: 1,
    name: "Ali Hassan",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
    lastMessage: "Thank you for confirming the viewing time",
    timestamp: "2 min",
    unread: 2,
    online: true,
    role: "tenant",
    verified: true,
    property: "DHA Phase 5 Apartment",
    propertyId: "prop-1",
    propertyImage: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400",
    email: "ali.hassan@email.com",
    phone: "+92 300 1234567",
  },
  {
    id: 2,
    name: "Fatima Khan",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
    lastMessage: "Is the rent negotiable?",
    timestamp: "15 min",
    unread: 0,
    online: true,
    role: "tenant",
    verified: true,
    property: "Bahria Town Villa",
    propertyId: "prop-2",
    propertyImage: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400",
    email: "fatima.khan@email.com",
    phone: "+92 321 9876543",
  },
  {
    id: 3,
    name: "Ahmed Raza",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
    lastMessage: "I would like to apply for the apartment",
    timestamp: "1 hour",
    unread: 1,
    online: false,
    role: "applicant",
    verified: true,
    property: "Model Town Studio",
    propertyId: "prop-3",
    propertyImage: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400",
    email: "ahmed.raza@email.com",
    phone: "+92 333 5551234",
  },
  {
    id: 4,
    name: "Sara Ahmed",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
    lastMessage: "Sorry for the late payment, transferring now",
    timestamp: "3 hours",
    unread: 0,
    online: false,
    role: "tenant",
    verified: false,
    property: "Johar Town Penthouse",
    propertyId: "prop-4",
    propertyImage: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=400",
    email: "sara.ahmed@email.com",
    phone: "+92 345 7778899",
  },
  {
    id: 5,
    name: "MakaanX Support",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100",
    lastMessage: "Your property listing has been approved!",
    timestamp: "Yesterday",
    unread: 0,
    online: true,
    role: "support",
    verified: true,
    property: "Support",
    propertyId: "",
    propertyImage: "",
    email: "support@makaanx.com",
    phone: "+92 21 1234567",
  },
  {
    id: 6,
    name: "Mohammad Usman",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100",
    lastMessage: "Can we discuss the lease renewal?",
    timestamp: "Yesterday",
    unread: 0,
    online: false,
    role: "tenant",
    verified: true,
    property: "DHA Phase 6 Apartment",
    propertyId: "prop-5",
    propertyImage: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400",
    email: "m.usman@email.com",
    phone: "+92 311 2223344",
  },
]

const initialMessages: Record<number, Message[]> = {
  1: [
    {
      id: 1,
      senderId: 1,
      content: "Good morning! I wanted to check in about the maintenance request I submitted.",
      timestamp: "10:30 AM",
      status: "read",
    },
    {
      id: 2,
      senderId: "me",
      content: "Good morning Ali! Yes, I received your request about the AC. I have scheduled a technician for tomorrow between 2-4 PM. Will you be available?",
      timestamp: "10:32 AM",
      status: "read",
    },
    {
      id: 3,
      senderId: 1,
      content: "That works perfectly! Thank you for the quick response.",
      timestamp: "10:35 AM",
      status: "read",
    },
    {
      id: 4,
      senderId: "me",
      content: "Great! The technician will call you 30 minutes before arriving. Is there anything else you need?",
      timestamp: "10:38 AM",
      status: "read",
    },
    {
      id: 5,
      senderId: 1,
      content: "Thank you for confirming the viewing time",
      timestamp: "10:40 AM",
      status: "delivered",
    },
  ],
  2: [
    {
      id: 1,
      senderId: 2,
      content: "Hi! I love the villa. Quick question - is the rent negotiable?",
      timestamp: "9:00 AM",
      status: "read",
    },
    {
      id: 2,
      senderId: "me",
      content: "Hello Fatima! Thank you for your interest. The listed rent is PKR 85,000 but I am open to discussing terms for long-term leases.",
      timestamp: "9:05 AM",
      status: "read",
    },
    {
      id: 3,
      senderId: 2,
      content: "Is the rent negotiable?",
      timestamp: "9:10 AM",
      status: "read",
    },
  ],
  3: [
    {
      id: 1,
      senderId: 3,
      content: "Hello, I saw your listing for the studio apartment in Model Town. I am very interested!",
      timestamp: "Yesterday",
      status: "read",
    },
    {
      id: 2,
      senderId: "me",
      content: "Hi Ahmed! Thank you for reaching out. The studio is still available. Would you like to schedule a viewing?",
      timestamp: "Yesterday",
      status: "read",
    },
    {
      id: 3,
      senderId: 3,
      content: "I would like to apply for the apartment",
      timestamp: "1 hour ago",
      status: "delivered",
    },
  ],
  4: [
    {
      id: 1,
      senderId: "me",
      content: "Hi Sara, this is a reminder that rent was due on April 5th.",
      timestamp: "Yesterday",
      status: "read",
    },
    {
      id: 2,
      senderId: 4,
      content: "Sorry for the late payment, transferring now",
      timestamp: "3 hours ago",
      status: "read",
    },
  ],
  5: [
    {
      id: 1,
      senderId: 5,
      content: "Welcome to MakaanX Landlord Portal! We are here to help you manage your properties.",
      timestamp: "2 days ago",
      status: "read",
    },
    {
      id: 2,
      senderId: 5,
      content: "Your property listing has been approved!",
      timestamp: "Yesterday",
      status: "read",
    },
  ],
  6: [
    {
      id: 1,
      senderId: 6,
      content: "Good evening! My lease is ending next month. Can we discuss the lease renewal?",
      timestamp: "Yesterday",
      status: "read",
    },
  ],
}

export default function LandlordMessagesPage() {
  const [conversations, setConversations] = useState(initialConversations)
  const [selectedConversation, setSelectedConversation] = useState(conversations[0])
  const [allMessages, setAllMessages] = useState<Record<number, Message[]>>(initialMessages)
  const [messageText, setMessageText] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [showMobileChat, setShowMobileChat] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showImagePreview, setShowImagePreview] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string; type: string } | null>(null)
  const [showProfileDialog, setShowProfileDialog] = useState(false)
  const [showPropertyDialog, setShowPropertyDialog] = useState(false)
  const [showBlockConfirm, setShowBlockConfirm] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)

  const currentMessages = allMessages[selectedConversation.id] || []

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [currentMessages, scrollToBottom])

  useEffect(() => {
    setConversations(prev => 
      prev.map(c => c.id === selectedConversation.id ? { ...c, unread: 0 } : c)
    )
  }, [selectedConversation.id])

  const filteredConversations = conversations.filter((conv) =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.property.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getCurrentTime = () => {
    const now = new Date()
    return now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
  }

  const handleEmojiSelect = (emoji: string) => {
    setMessageText(prev => prev + emoji)
    inputRef.current?.focus()
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB")
        return
      }
      const reader = new FileReader()
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string)
        setShowImagePreview(true)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File size should be less than 10MB")
        return
      }
      const fileSize = file.size < 1024 * 1024 
        ? `${(file.size / 1024).toFixed(1)} KB` 
        : `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      
      setSelectedFile({
        name: file.name,
        size: fileSize,
        type: file.type.split("/")[1]?.toUpperCase() || "FILE"
      })
      setShowImagePreview(true)
    }
  }

  const sendImageMessage = () => {
    if (!selectedImage) return

    const newMessage: Message = {
      id: Date.now(),
      senderId: "me",
      content: "Image",
      timestamp: getCurrentTime(),
      status: "sent",
      type: "image",
      imageUrl: selectedImage,
    }

    setAllMessages(prev => ({
      ...prev,
      [selectedConversation.id]: [...(prev[selectedConversation.id] || []), newMessage]
    }))

    setConversations(prev => 
      prev.map(c => c.id === selectedConversation.id 
        ? { ...c, lastMessage: "Sent an image", timestamp: "Just now" } 
        : c
      )
    )

    setSelectedImage(null)
    setShowImagePreview(false)
    toast.success("Image sent")
  }

  const sendFileMessage = () => {
    if (!selectedFile) return

    const newMessage: Message = {
      id: Date.now(),
      senderId: "me",
      content: selectedFile.name,
      timestamp: getCurrentTime(),
      status: "sent",
      type: "file",
      fileData: selectedFile,
    }

    setAllMessages(prev => ({
      ...prev,
      [selectedConversation.id]: [...(prev[selectedConversation.id] || []), newMessage]
    }))

    setConversations(prev => 
      prev.map(c => c.id === selectedConversation.id 
        ? { ...c, lastMessage: `Sent a file: ${selectedFile.name}`, timestamp: "Just now" } 
        : c
      )
    )

    setSelectedFile(null)
    setShowImagePreview(false)
    toast.success("File sent")
  }

  const handleSendMessage = () => {
    if (!messageText.trim()) return

    const newMessage: Message = {
      id: Date.now(),
      senderId: "me",
      content: messageText.trim(),
      timestamp: getCurrentTime(),
      status: "sent",
      type: "text",
    }

    setAllMessages(prev => ({
      ...prev,
      [selectedConversation.id]: [...(prev[selectedConversation.id] || []), newMessage]
    }))

    setConversations(prev => 
      prev.map(c => c.id === selectedConversation.id 
        ? { ...c, lastMessage: messageText.trim(), timestamp: "Just now" } 
        : c
      )
    )

    setMessageText("")
    toast.success("Message sent")

    // Simulate message delivery
    setTimeout(() => {
      setAllMessages(prev => ({
        ...prev,
        [selectedConversation.id]: prev[selectedConversation.id].map(m => 
          m.id === newMessage.id ? { ...m, status: "delivered" } : m
        )
      }))
    }, 1000)

    // Simulate typing and reply
    if (selectedConversation.role !== "support") {
      setTimeout(() => setIsTyping(true), 1500)

      setTimeout(() => {
        setIsTyping(false)
        
        const replies = [
          "Thank you for your message! I will get back to you shortly.",
          "Got it! Let me check and confirm.",
          "Sure, that works for me.",
          "Thanks for letting me know!",
          "I appreciate your quick response.",
        ]
        const randomReply = replies[Math.floor(Math.random() * replies.length)]

        const replyMessage: Message = {
          id: Date.now(),
          senderId: selectedConversation.id,
          content: randomReply,
          timestamp: getCurrentTime(),
          status: "read",
          type: "text",
        }

        setAllMessages(prev => ({
          ...prev,
          [selectedConversation.id]: [...(prev[selectedConversation.id] || []), replyMessage]
        }))

        setConversations(prev => 
          prev.map(c => c.id === selectedConversation.id 
            ? { ...c, lastMessage: randomReply, timestamp: "Just now" } 
            : c
          )
        )

        setAllMessages(prev => ({
          ...prev,
          [selectedConversation.id]: prev[selectedConversation.id].map(m => 
            m.senderId === "me" ? { ...m, status: "read" } : m
          )
        }))
      }, 3000)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const selectConversation = (conversation: Conversation) => {
    setSelectedConversation(conversation)
    setShowMobileChat(true)
  }

  return (
    <div className="fixed inset-0 top-16 lg:left-72 lg:right-0 bottom-0 flex bg-background">
      {/* Hidden file inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageUpload}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,.xls,.xlsx"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Left Panel - Conversation List */}
      <div
        className={cn(
          "w-full lg:w-80 xl:w-96 flex flex-col bg-card border-r border-border",
          showMobileChat ? "hidden lg:flex" : "flex"
        )}
      >
        {/* Search Header */}
        <div className="p-4 border-b border-border">
          <h2 className="text-xl font-bold mb-3">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search tenants or properties..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-muted/50 border-0"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.map((conversation) => (
            <button
              key={conversation.id}
              onClick={() => selectConversation(conversation)}
              className={cn(
                "w-full flex items-center gap-3 p-4 text-left transition-colors border-b border-border/50",
                selectedConversation.id === conversation.id
                  ? "bg-primary/5"
                  : "hover:bg-muted/50"
              )}
            >
              <div className="relative shrink-0">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={conversation.avatar} />
                  <AvatarFallback>{conversation.name[0]}</AvatarFallback>
                </Avatar>
                {conversation.online && (
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-card" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-sm text-foreground truncate">
                      {conversation.name}
                    </span>
                    {conversation.verified && (
                      <Shield className="h-3.5 w-3.5 text-primary shrink-0" />
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {conversation.timestamp}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                  <Building2 className="h-3 w-3" />
                  {conversation.property}
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground truncate pr-2">
                    {conversation.lastMessage}
                  </p>
                  {conversation.unread > 0 && (
                    <Badge className="h-5 min-w-[20px] px-1.5 text-[10px] bg-primary shrink-0">
                      {conversation.unread}
                    </Badge>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Panel - Chat Area */}
      <div
        className={cn(
          "flex-1 flex flex-col min-w-0 bg-background",
          !showMobileChat ? "hidden lg:flex" : "flex"
        )}
      >
        {/* Chat Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-border bg-card shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden shrink-0"
              onClick={() => setShowMobileChat(false)}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="relative shrink-0">
              <Avatar className="h-10 w-10">
                <AvatarImage src={selectedConversation.avatar} />
                <AvatarFallback>{selectedConversation.name[0]}</AvatarFallback>
              </Avatar>
              {selectedConversation.online && (
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-card" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-foreground truncate">
                  {selectedConversation.name}
                </h3>
                <Badge variant="outline" className="capitalize text-xs">
                  {selectedConversation.role}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {isTyping ? (
                  <span className="text-primary">typing...</span>
                ) : selectedConversation.online ? (
                  <span className="text-emerald-600">Active now</span>
                ) : (
                  "Offline"
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button variant="ghost" size="icon" onClick={() => toast.info("Voice call coming soon!")}>
              <Phone className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => toast.info("Video call coming soon!")}>
              <Video className="h-5 w-5" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setShowProfileDialog(true)}>
                  <User className="h-4 w-4 mr-2" />
                  View Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowPropertyDialog(true)}>
                  <Building2 className="h-4 w-4 mr-2" />
                  View Property
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive" onClick={() => setShowBlockConfirm(true)}>
                  Block Contact
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4 max-w-3xl mx-auto">
            {currentMessages.map((message) => {
              const isMe = message.senderId === "me"
              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("flex", isMe ? "justify-end" : "justify-start")}
                >
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl px-4 py-2.5",
                      isMe
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-muted rounded-bl-md"
                    )}
                  >
                    {message.type === "location" && message.locationData ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          <span className="text-sm font-medium">Location</span>
                        </div>
                        <p className="text-sm">{message.locationData.address}</p>
                        <Button
                          size="sm"
                          variant={isMe ? "secondary" : "outline"}
                          className="w-full mt-2"
                          onClick={() => toast.info("Opening maps...")}
                        >
                          Open in Maps
                        </Button>
                      </div>
                    ) : message.type === "image" && message.imageUrl ? (
                      <div className="space-y-2">
                        <img
                          src={message.imageUrl}
                          alt="Shared image"
                          className="rounded-lg max-w-[200px] cursor-pointer"
                          onClick={() => {
                            setSelectedImage(message.imageUrl!)
                            setShowImagePreview(true)
                          }}
                        />
                      </div>
                    ) : message.type === "file" && message.fileData ? (
                      <div className="flex items-center gap-3 p-2 bg-background/10 rounded-lg">
                        <File className="h-8 w-8" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{message.fileData.name}</p>
                          <p className="text-xs opacity-70">{message.fileData.size}</p>
                        </div>
                        <Button size="icon" variant="ghost" className="shrink-0">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <p className="text-sm leading-relaxed">{message.content}</p>
                    )}
                    <div
                      className={cn(
                        "flex items-center gap-1 mt-1",
                        isMe ? "justify-end" : "justify-start"
                      )}
                    >
                      <span className={cn("text-[10px]", isMe ? "opacity-70" : "text-muted-foreground")}>
                        {message.timestamp}
                      </span>
                      {isMe && (
                        message.status === "read" ? (
                          <CheckCheck className="h-3 w-3 text-blue-400" />
                        ) : message.status === "delivered" ? (
                          <CheckCheck className="h-3 w-3 opacity-70" />
                        ) : (
                          <Check className="h-3 w-3 opacity-70" />
                        )
                      )}
                    </div>
                  </div>
                </motion.div>
              )
            })}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Message Input */}
        <div className="p-4 border-t border-border bg-card shrink-0">
          <div className="flex items-center gap-2 max-w-3xl mx-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="shrink-0">
                  <Paperclip className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onClick={() => imageInputRef.current?.click()}>
                  <ImageIcon className="h-4 w-4 mr-2" />
                  Send Image
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                  <File className="h-4 w-4 mr-2" />
                  Send Document
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast.info("Location sharing coming soon!")}>
                  <MapPin className="h-4 w-4 mr-2" />
                  Share Location
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Popover open={showEmojiPicker} onOpenChange={setShowEmojiPicker}>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="shrink-0">
                  <Smile className="h-5 w-5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-72 p-2" align="start">
                <div className="space-y-2">
                  {Object.entries(emojiCategories).map(([category, emojis]) => (
                    <div key={category}>
                      <p className="text-xs text-muted-foreground capitalize mb-1">{category}</p>
                      <div className="flex flex-wrap gap-1">
                        {emojis.map((emoji) => (
                          <button
                            key={emoji}
                            onClick={() => handleEmojiSelect(emoji)}
                            className="p-1 hover:bg-muted rounded text-lg"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            <Input
              ref={inputRef}
              placeholder="Type a message..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1"
            />

            <Button
              size="icon"
              onClick={handleSendMessage}
              disabled={!messageText.trim()}
              className="shrink-0"
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Image/File Preview Dialog */}
      <Dialog open={showImagePreview} onOpenChange={setShowImagePreview}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{selectedFile ? "Send Document" : "Send Image"}</DialogTitle>
          </DialogHeader>
          {selectedImage && (
            <div className="space-y-4">
              <img src={selectedImage} alt="Preview" className="w-full rounded-lg" />
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => {
                  setSelectedImage(null)
                  setShowImagePreview(false)
                }}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={sendImageMessage}>
                  <Send className="h-4 w-4 mr-2" />
                  Send
                </Button>
              </div>
            </div>
          )}
          {selectedFile && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <File className="h-10 w-10 text-primary" />
                <div>
                  <p className="font-medium">{selectedFile.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedFile.size}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => {
                  setSelectedFile(null)
                  setShowImagePreview(false)
                }}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={sendFileMessage}>
                  <Send className="h-4 w-4 mr-2" />
                  Send
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* View Profile Dialog */}
      <Dialog open={showProfileDialog} onOpenChange={setShowProfileDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedConversation.role === "support" ? "Support" : "Tenant"} Profile</DialogTitle>
            <DialogDescription>Contact and lease information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={selectedConversation.avatar} />
                <AvatarFallback className="text-xl">{selectedConversation.name[0]}</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold text-lg">{selectedConversation.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="capitalize">{selectedConversation.role}</Badge>
                  {selectedConversation.verified && (
                    <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Verified</Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="space-y-3">
              {selectedConversation.email && (
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <span className="text-sm text-muted-foreground">Email</span>
                  <span className="font-medium text-sm">{selectedConversation.email}</span>
                </div>
              )}
              {selectedConversation.phone && (
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <span className="text-sm text-muted-foreground">Phone</span>
                  <span className="font-medium">{selectedConversation.phone}</span>
                </div>
              )}
              {selectedConversation.property !== "Support" && (
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <span className="text-sm text-muted-foreground">Property</span>
                  <span className="font-medium">{selectedConversation.property}</span>
                </div>
              )}
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">Status</span>
                <span className={cn("font-medium", selectedConversation.online ? "text-emerald-600" : "text-muted-foreground")}>
                  {selectedConversation.online ? "Online" : "Offline"}
                </span>
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowProfileDialog(false)}>
                Close
              </Button>
              <Button className="flex-1" onClick={() => {
                setShowProfileDialog(false)
                if (selectedConversation.role === "tenant" || selectedConversation.role === "applicant") {
                  window.location.href = `/landlord/tenants?view=${selectedConversation.id}`
                } else {
                  toast.success("This is MakaanX Support")
                }
              }}>
                Full Profile
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Property Dialog */}
      <Dialog open={showPropertyDialog} onOpenChange={setShowPropertyDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Property Details</DialogTitle>
            <DialogDescription>Property associated with this conversation</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedConversation.propertyImage ? (
              <div className="aspect-video rounded-lg overflow-hidden">
                <img 
                  src={selectedConversation.propertyImage} 
                  alt={selectedConversation.property}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                <Building2 className="h-12 w-12 text-muted-foreground" />
              </div>
            )}
            <div>
              <h3 className="font-semibold text-lg">{selectedConversation.property}</h3>
              <p className="text-sm text-muted-foreground">Rental Property</p>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">Tenant</span>
                <span className="font-medium">{selectedConversation.name}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">Status</span>
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Active Lease</Badge>
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowPropertyDialog(false)}>
                Close
              </Button>
              <Button className="flex-1" onClick={() => {
                setShowPropertyDialog(false)
                if (selectedConversation.propertyId) {
                  window.location.href = `/landlord/properties?view=${selectedConversation.propertyId}`
                } else {
                  toast.info("No property associated with this conversation")
                }
              }}>
                View Property
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Block Contact Confirmation */}
      <AlertDialog open={showBlockConfirm} onOpenChange={setShowBlockConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Block {selectedConversation.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will prevent {selectedConversation.name} from sending you messages. You can unblock them later from settings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                setConversations(prev => prev.filter(c => c.id !== selectedConversation.id))
                if (conversations.length > 1) {
                  const remaining = conversations.filter(c => c.id !== selectedConversation.id)
                  setSelectedConversation(remaining[0])
                }
                toast.success(`${selectedConversation.name} has been blocked`)
              }}
            >
              Block Contact
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
