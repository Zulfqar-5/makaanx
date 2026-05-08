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
} from "@/components/ui/dialog"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

// Emoji categories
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
  role: string
  verified: boolean
  property: string
}

const initialConversations: Conversation[] = [
  {
    id: 1,
    name: "Ahmed Khan",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100",
    lastMessage: "The apartment is available for viewing tomorrow",
    timestamp: "2 min",
    unread: 3,
    online: true,
    role: "landlord",
    verified: true,
    property: "Modern Apartment, DHA Phase 5",
  },
  {
    id: 2,
    name: "Fatima Sheikh",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
    lastMessage: "Thank you for the information!",
    timestamp: "15 min",
    unread: 0,
    online: true,
    role: "tenant",
    verified: true,
    property: "Looking for roommate",
  },
  {
    id: 3,
    name: "Usman Malik",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
    lastMessage: "When can we schedule the visit?",
    timestamp: "1 hour",
    unread: 1,
    online: false,
    role: "landlord",
    verified: true,
    property: "Villa in Bahria Town",
  },
  {
    id: 4,
    name: "Sara Ahmed",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
    lastMessage: "I have sent the documents",
    timestamp: "3 hours",
    unread: 0,
    online: false,
    role: "tenant",
    verified: false,
    property: "Roommate search",
  },
  {
    id: 5,
    name: "MakaanX Support",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100",
    lastMessage: "Your verification is complete!",
    timestamp: "Yesterday",
    unread: 0,
    online: true,
    role: "support",
    verified: true,
    property: "Support",
  },
  {
    id: 6,
    name: "Ali Hassan",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
    lastMessage: "Is the property still available?",
    timestamp: "Yesterday",
    unread: 0,
    online: false,
    role: "tenant",
    verified: true,
    property: "Apartment inquiry",
  },
]

const initialMessages: Record<number, Message[]> = {
  1: [
    {
      id: 1,
      senderId: 1,
      content: "Hello! I saw your listing for the apartment in DHA Phase 5. Is it still available?",
      timestamp: "10:30 AM",
      status: "read",
    },
    {
      id: 2,
      senderId: "me",
      content: "Yes, it is still available! Would you like to schedule a viewing?",
      timestamp: "10:32 AM",
      status: "read",
    },
    {
      id: 3,
      senderId: 1,
      content: "That would be great! What times work for you?",
      timestamp: "10:35 AM",
      status: "read",
    },
    {
      id: 4,
      senderId: "me",
      content: "I am available tomorrow between 2 PM and 6 PM. Would any time in that window work for you?",
      timestamp: "10:38 AM",
      status: "read",
    },
    {
      id: 5,
      senderId: 1,
      content: "Perfect! How about 3 PM? Also, could you share the exact location?",
      timestamp: "10:40 AM",
      status: "read",
    },
    {
      id: 6,
      senderId: "me",
      content: "3 PM works great! Here is the location:",
      timestamp: "10:42 AM",
      status: "read",
      type: "location",
      locationData: {
        address: "House 45, Street 12, Block J, DHA Phase 5, Lahore",
        coordinates: { lat: 31.4697, lng: 74.4065 },
      },
    },
    {
      id: 7,
      senderId: 1,
      content: "The apartment is available for viewing tomorrow",
      timestamp: "10:45 AM",
      status: "delivered",
    },
  ],
  2: [
    {
      id: 1,
      senderId: 2,
      content: "Hi! I saw your roommate post. I am interested!",
      timestamp: "9:00 AM",
      status: "read",
    },
    {
      id: 2,
      senderId: "me",
      content: "Great! What area are you looking in?",
      timestamp: "9:05 AM",
      status: "read",
    },
    {
      id: 3,
      senderId: 2,
      content: "Thank you for the information!",
      timestamp: "9:10 AM",
      status: "read",
    },
  ],
  3: [
    {
      id: 1,
      senderId: 3,
      content: "Hello, I have a villa available in Bahria Town.",
      timestamp: "Yesterday",
      status: "read",
    },
    {
      id: 2,
      senderId: "me",
      content: "What is the monthly rent?",
      timestamp: "Yesterday",
      status: "read",
    },
    {
      id: 3,
      senderId: 3,
      content: "When can we schedule the visit?",
      timestamp: "1 hour ago",
      status: "delivered",
    },
  ],
  4: [
    {
      id: 1,
      senderId: "me",
      content: "Hi Sara, please send me the required documents.",
      timestamp: "Yesterday",
      status: "read",
    },
    {
      id: 2,
      senderId: 4,
      content: "I have sent the documents",
      timestamp: "3 hours ago",
      status: "read",
    },
  ],
  5: [
    {
      id: 1,
      senderId: 5,
      content: "Welcome to MakaanX! We are here to help you find your perfect home.",
      timestamp: "2 days ago",
      status: "read",
    },
    {
      id: 2,
      senderId: 5,
      content: "Your verification is complete!",
      timestamp: "Yesterday",
      status: "read",
    },
  ],
  6: [
    {
      id: 1,
      senderId: 6,
      content: "Is the property still available?",
      timestamp: "Yesterday",
      status: "read",
    },
  ],
}

export default function MessagesPage() {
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
    conv.name.toLowerCase().includes(searchQuery.toLowerCase())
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

        // Mark all messages as read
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
    <div className="fixed inset-0 top-16 lg:left-[280px] lg:right-0 bottom-16 lg:bottom-0 flex bg-background">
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
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search name"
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
              {/* Avatar */}
              <div className="relative shrink-0">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={conversation.avatar} />
                  <AvatarFallback>{conversation.name[0]}</AvatarFallback>
                </Avatar>
                {conversation.online && (
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-card" />
                )}
              </div>

              {/* Content */}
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
              <h3 className="font-semibold text-foreground truncate">
                {selectedConversation.name}
              </h3>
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
                  <Info className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => toast.info("Profile view coming soon!")}>
                  <Info className="h-4 w-4 mr-2" />
                  View Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast.success("Marked as important!")}>
                  <Star className="h-4 w-4 mr-2" />
                  Mark as Important
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive" onClick={() => toast.error("User blocked")}>
                  <X className="h-4 w-4 mr-2" />
                  Block User
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-3xl mx-auto space-y-4">
            {/* Date Separator */}
            <div className="flex items-center justify-center py-2">
              <span className="px-3 py-1 rounded-full bg-muted text-xs text-muted-foreground">
                Today
              </span>
            </div>

            {currentMessages.map((message) => {
              const isMe = message.senderId === "me"
              return (
                <div
                  key={message.id}
                  className={cn("flex gap-3", isMe ? "justify-end" : "justify-start")}
                >
                  {/* Avatar for received messages */}
                  {!isMe && (
                    <Avatar className="h-8 w-8 shrink-0 mt-auto">
                      <AvatarImage src={selectedConversation.avatar} />
                      <AvatarFallback>{selectedConversation.name[0]}</AvatarFallback>
                    </Avatar>
                  )}

                  <div className={cn("max-w-[70%] flex flex-col", isMe ? "items-end" : "items-start")}>
                    {/* Message Bubble */}
                    <div
                      className={cn(
                        "rounded-2xl px-4 py-2.5",
                        isMe
                          ? "bg-primary text-primary-foreground rounded-br-sm"
                          : "bg-muted text-foreground rounded-bl-sm"
                      )}
                    >
                      {message.type === "location" ? (
                        <div className="space-y-2">
                          <p className="text-sm">{message.content}</p>
                          <div className={cn("p-3 rounded-lg", isMe ? "bg-primary-foreground/10" : "bg-background")}>
                            <div className="flex items-start gap-2">
                              <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                              <div>
                                <p className="text-sm font-medium">Location Shared</p>
                                <p className="text-xs opacity-70">{message.locationData?.address}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : message.type === "image" ? (
                        <div className="space-y-2">
                          <img 
                            src={message.imageUrl} 
                            alt="Shared" 
                            className="max-w-[250px] rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => {
                              setSelectedImage(message.imageUrl || null)
                              setShowImagePreview(true)
                            }}
                          />
                        </div>
                      ) : message.type === "file" ? (
                        <div className={cn("flex items-center gap-3 p-2 rounded-lg", isMe ? "bg-primary-foreground/10" : "bg-background")}>
                          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                            <File className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{message.fileData?.name}</p>
                            <p className="text-xs opacity-70">{message.fileData?.size} - {message.fileData?.type}</p>
                          </div>
                          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => toast.success("Download started")}>
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <p className="text-sm leading-relaxed">{message.content}</p>
                      )}
                    </div>

                    {/* Timestamp & Status */}
                    <div className={cn("flex items-center gap-1 mt-1 px-1", isMe ? "flex-row-reverse" : "")}>
                      <span className="text-[10px] text-muted-foreground">{message.timestamp}</span>
                      {isMe && (
                        <>
                          {message.status === "read" ? (
                            <CheckCheck className="h-3 w-3 text-blue-500" />
                          ) : message.status === "delivered" ? (
                            <CheckCheck className="h-3 w-3 text-muted-foreground" />
                          ) : (
                            <Check className="h-3 w-3 text-muted-foreground" />
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Placeholder for alignment */}
                  {isMe && <div className="w-8 shrink-0" />}
                </div>
              )
            })}

            {/* Typing indicator */}
            <AnimatePresence>
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex gap-3 items-end"
                >
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarImage src={selectedConversation.avatar} />
                    <AvatarFallback>{selectedConversation.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-3">
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Message Input */}
        <div className="p-4 border-t border-border bg-card shrink-0">
          <div className="max-w-3xl mx-auto flex items-center gap-3">
            {/* Action Buttons */}
            <div className="flex items-center gap-1 shrink-0">
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-9 w-9 text-muted-foreground hover:text-foreground"
                onClick={() => fileInputRef.current?.click()}
              >
                <Paperclip className="h-5 w-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-9 w-9 text-muted-foreground hover:text-foreground"
                onClick={() => imageInputRef.current?.click()}
              >
                <ImageIcon className="h-5 w-5" />
              </Button>
              <Popover open={showEmojiPicker} onOpenChange={setShowEmojiPicker}>
                <PopoverTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-9 w-9 text-muted-foreground hover:text-foreground"
                  >
                    <Smile className="h-5 w-5" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-72 p-2" align="start">
                  <div className="space-y-3">
                    {Object.entries(emojiCategories).map(([category, emojis]) => (
                      <div key={category}>
                        <p className="text-xs text-muted-foreground capitalize mb-1.5">{category}</p>
                        <div className="flex flex-wrap gap-1">
                          {emojis.map((emoji, idx) => (
                            <button
                              key={idx}
                              onClick={() => {
                                handleEmojiSelect(emoji)
                                setShowEmojiPicker(false)
                              }}
                              className="text-xl hover:bg-muted p-1 rounded transition-colors"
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
            </div>

            {/* Input Field */}
            <div className="flex-1">
              <Input
                ref={inputRef}
                placeholder="Type message..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={handleKeyDown}
                className="bg-muted/50 border-0 focus-visible:ring-1"
              />
            </div>

            {/* Send Button */}
            <Button 
              size="icon" 
              onClick={handleSendMessage} 
              disabled={!messageText.trim()}
              className="bg-primary hover:bg-primary/90 h-10 w-10 shrink-0"
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Image/File Preview Dialog */}
      <Dialog open={showImagePreview} onOpenChange={setShowImagePreview}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedFile ? "Send File" : "Send Image"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedImage && !selectedFile && (
              <img src={selectedImage} alt="Preview" className="w-full rounded-lg max-h-[300px] object-contain" />
            )}
            {selectedFile && (
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                  <File className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{selectedFile.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedFile.size} - {selectedFile.type}</p>
                </div>
              </div>
            )}
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => {
                setShowImagePreview(false)
                setSelectedImage(null)
                setSelectedFile(null)
              }}>
                Cancel
              </Button>
              <Button onClick={selectedFile ? sendFileMessage : sendImageMessage}>
                <Send className="h-4 w-4 mr-2" />
                Send
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
