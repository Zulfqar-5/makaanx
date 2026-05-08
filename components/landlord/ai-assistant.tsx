"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  MessageSquare,
  X,
  Send,
  Bot,
  User,
  Sparkles,
  Crown,
  Lock,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useProfile } from "@/lib/profile-context"
import { cn } from "@/lib/utils"

interface Message {
  id: number
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

const SAMPLE_RESPONSES: Record<string, string> = {
  "late": "Based on my analysis, **Sara Ahmed** from Penthouse in Johar Town has an overdue payment of **PKR 75,000**. The rent was due on Apr 5, 2026. I recommend sending a payment reminder.",
  "earn": "This month (April 2026), you've collected **PKR 300,200** so far. Your total expected revenue is **PKR 460,200**, with **PKR 85,000** still pending and **PKR 75,000** overdue.",
  "best": "Your **Luxury Villa in Bahria Town** is your top-performing property with:\n- 100% occupancy\n- PKR 85,000/month rent\n- Trust score: 88%\n- No late payments",
  "risk": "I've identified **2 tenants** with elevated risk:\n1. **Sara Ahmed** - High risk (overdue payment)\n2. **Mohammad Usman** - Medium risk (lease expiring in 15 days)",
  "maintenance": "There are **3 pending maintenance requests**:\n1. AC Not Working - Apartment 5B (High priority)\n2. Water Leakage - Villa 7 (Urgent)\n3. Door Lock Issue - Flat 3A (Medium)",
  "occupancy": "Your current portfolio occupancy is **94%**. This is 6% higher than the same period last year. Consider raising rent on high-demand properties.",
  "rent": "Based on market analysis, I suggest:\n- DHA Apt 5B: Increase by 8% (PKR 48,600)\n- Model Town Studio: Increase by 5% (PKR 26,250)\n- Johar Penthouse: Keep current rate",
  "default": "I'm your AI Property Assistant. I can help you with:\n- Payment tracking and reminders\n- Property performance insights\n- Tenant risk assessment\n- Maintenance monitoring\n- Rent optimization suggestions\n\nWhat would you like to know?",
}

function getAIResponse(message: string): string {
  const lowerMessage = message.toLowerCase()
  
  if (lowerMessage.includes("late") || lowerMessage.includes("overdue") || lowerMessage.includes("due")) {
    return SAMPLE_RESPONSES["late"]
  }
  if (lowerMessage.includes("earn") || lowerMessage.includes("revenue") || lowerMessage.includes("income") || lowerMessage.includes("money")) {
    return SAMPLE_RESPONSES["earn"]
  }
  if (lowerMessage.includes("best") || lowerMessage.includes("perform") || lowerMessage.includes("top")) {
    return SAMPLE_RESPONSES["best"]
  }
  if (lowerMessage.includes("risk") || lowerMessage.includes("problem") || lowerMessage.includes("issue")) {
    return SAMPLE_RESPONSES["risk"]
  }
  if (lowerMessage.includes("maintenance") || lowerMessage.includes("repair") || lowerMessage.includes("fix")) {
    return SAMPLE_RESPONSES["maintenance"]
  }
  if (lowerMessage.includes("occupancy") || lowerMessage.includes("vacant") || lowerMessage.includes("empty")) {
    return SAMPLE_RESPONSES["occupancy"]
  }
  if (lowerMessage.includes("rent") || lowerMessage.includes("price") || lowerMessage.includes("increase")) {
    return SAMPLE_RESPONSES["rent"]
  }
  
  return SAMPLE_RESPONSES["default"]
}

export function AIAssistant() {
  const { isPro, setShowUpgradePrompt } = useProfile()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "assistant",
      content: "Hello! I'm your AI Property Assistant. How can I help you today?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: input,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInput("")
    setIsTyping(true)

    // Simulate AI response delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000))

    const aiResponse: Message = {
      id: Date.now() + 1,
      role: "assistant",
      content: getAIResponse(input),
      timestamp: new Date(),
    }

    setIsTyping(false)
    setMessages(prev => [...prev, aiResponse])
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // Locked state for free users
  if (!isPro) {
    return (
      <>
        {/* Floating button */}
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-shadow"
          onClick={() => setShowUpgradePrompt(true)}
        >
          <div className="relative">
            <Bot className="h-6 w-6" />
            <div className="absolute -top-1 -right-1 p-0.5 rounded-full bg-white">
              <Lock className="h-3 w-3 text-amber-500" />
            </div>
          </div>
        </motion.button>
      </>
    )
  }

  return (
    <>
      {/* Floating button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-shadow"
            onClick={() => setIsOpen(true)}
          >
            <Bot className="h-6 w-6" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-500 items-center justify-center">
                <Sparkles className="h-2 w-2 text-white" />
              </span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-96 h-[500px] bg-background rounded-2xl shadow-2xl border flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-white/20">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold">AI Property Assistant</h3>
                  <p className="text-xs text-white/80">Powered by MakaanX AI</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-3",
                    message.role === "user" ? "flex-row-reverse" : ""
                  )}
                >
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className={cn(
                      message.role === "assistant" 
                        ? "bg-gradient-to-br from-amber-500 to-orange-500 text-white" 
                        : "bg-primary text-primary-foreground"
                    )}>
                      {message.role === "assistant" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                    </AvatarFallback>
                  </Avatar>
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl px-4 py-2 text-sm",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-muted rounded-bl-md"
                    )}
                  >
                    <div className="whitespace-pre-wrap" dangerouslySetInnerHTML={{
                      __html: message.content
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/\n/g, '<br/>')
                    }} />
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex gap-3">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="bg-gradient-to-br from-amber-500 to-orange-500 text-white">
                      <Bot className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Input
                  placeholder="Ask me anything..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1"
                />
                <Button 
                  size="icon" 
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground text-center mt-2">
                Try: &quot;Which tenant is late?&quot; or &quot;How much did I earn?&quot;
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
