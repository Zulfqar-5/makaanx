"use client"

import { useState } from "react"
import {
  Bell,
  AlertTriangle,
  TrendingUp,
  Clock,
  Calendar,
  DollarSign,
  Wrench,
  Crown,
  Lock,
  X,
  Check,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useProfile } from "@/lib/profile-context"
import { cn } from "@/lib/utils"

interface Notification {
  id: number
  type: "warning" | "info" | "success" | "ai"
  title: string
  message: string
  time: string
  read: boolean
  aiPowered?: boolean
}

const initialNotifications: Notification[] = [
  {
    id: 1,
    type: "warning",
    title: "Payment Overdue",
    message: "Rent from Sara Ahmed is overdue by 7 days",
    time: "2h ago",
    read: false,
    aiPowered: true,
  },
  {
    id: 2,
    type: "ai",
    title: "Market Rent Increased",
    message: "DHA area rent rates increased by 6%",
    time: "5h ago",
    read: false,
    aiPowered: true,
  },
  {
    id: 3,
    type: "warning",
    title: "Occupancy Alert",
    message: "Portfolio occupancy dropped below 95%",
    time: "1d ago",
    read: false,
    aiPowered: true,
  },
  {
    id: 4,
    type: "info",
    title: "Lease Expiring Soon",
    message: "Mohammad Usman's lease expires in 15 days",
    time: "1d ago",
    read: true,
  },
  {
    id: 5,
    type: "success",
    title: "Payment Received",
    message: "PKR 45,000 received from Ali Hassan",
    time: "2d ago",
    read: true,
  },
  {
    id: 6,
    type: "info",
    title: "Maintenance Request",
    message: "New request: AC Not Working - Apt 5B",
    time: "3d ago",
    read: true,
  },
]

export function SmartNotifications() {
  const { isPro, setShowUpgradePrompt } = useProfile()
  const [notifications, setNotifications] = useState(initialNotifications)
  const [isOpen, setIsOpen] = useState(false)

  const unreadCount = notifications.filter(n => !n.read).length
  const aiNotifications = notifications.filter(n => n.aiPowered && !n.read)

  const markAsRead = (id: number) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    )
  }

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  const dismissNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const getIcon = (type: string) => {
    switch (type) {
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-amber-500" />
      case "success":
        return <Check className="h-4 w-4 text-emerald-500" />
      case "ai":
        return <TrendingUp className="h-4 w-4 text-blue-500" />
      default:
        return <Bell className="h-4 w-4 text-muted-foreground" />
    }
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
              <span className="relative flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-medium text-white">
                {unreadCount}
              </span>
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-0">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={markAllAsRead}
              >
                Mark all as read
              </Button>
            )}
          </div>
          
          {/* AI Alerts Banner */}
          {isPro && aiNotifications.length > 0 && (
            <div className="mt-3 p-2 rounded-lg bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20">
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-amber-500" />
                <span className="text-sm text-amber-600 font-medium">
                  {aiNotifications.length} AI-powered alerts
                </span>
              </div>
            </div>
          )}
          
          {!isPro && (
            <div className="mt-3 p-3 rounded-lg bg-muted/50 border border-dashed">
              <div className="flex items-center gap-2 mb-2">
                <Lock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Smart AI Alerts</span>
              </div>
              <p className="text-xs text-muted-foreground mb-2">
                Upgrade to Pro for AI-powered alerts about market changes, risk predictions, and more.
              </p>
              <Button
                size="sm"
                className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
                onClick={() => {
                  setIsOpen(false)
                  setShowUpgradePrompt(true)
                }}
              >
                Upgrade to Pro
              </Button>
            </div>
          )}
        </div>

        <div className="max-h-96 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No notifications</p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => {
                const isLocked = notification.aiPowered && !isPro
                
                return (
                  <div
                    key={notification.id}
                    className={cn(
                      "p-4 hover:bg-muted/50 transition-colors relative group",
                      !notification.read && "bg-muted/30",
                      isLocked && "blur-[2px] pointer-events-none select-none"
                    )}
                    onClick={() => !isLocked && markAsRead(notification.id)}
                  >
                    <div className="flex gap-3">
                      <div className="shrink-0 mt-0.5">
                        {getIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className={cn(
                            "text-sm font-medium truncate",
                            notification.read && "text-muted-foreground"
                          )}>
                            {notification.title}
                          </p>
                          {notification.aiPowered && isPro && (
                            <Badge className="bg-amber-500/10 text-amber-600 text-[10px] px-1.5 py-0">
                              AI
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          {notification.message}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {notification.time}
                        </p>
                      </div>
                      {!isLocked && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            dismissNotification(notification.id)
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-muted rounded transition-all"
                        >
                          <X className="h-3 w-3 text-muted-foreground" />
                        </button>
                      )}
                    </div>
                    
                    {isLocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                        <div className="text-center">
                          <Lock className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                          <span className="text-xs text-muted-foreground">Pro Feature</span>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
