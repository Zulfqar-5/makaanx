"use client"

import { Crown, Lock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useProfile } from "@/lib/profile-context"
import { cn } from "@/lib/utils"

interface LockedFeatureCardProps {
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  children: React.ReactNode
  featureKey: string
  className?: string
}

export function LockedFeatureCard({
  title,
  description,
  icon: Icon,
  children,
  featureKey,
  className,
}: LockedFeatureCardProps) {
  const { isPro, setShowUpgradePrompt } = useProfile()

  if (isPro) {
    return (
      <Card className={cn("relative overflow-hidden", className)}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20">
                <Icon className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  {title}
                  <span className="text-xs bg-gradient-to-r from-amber-500 to-orange-500 text-white px-2 py-0.5 rounded-full font-normal">
                    AI Powered
                  </span>
                </CardTitle>
                <CardDescription className="text-xs">{description}</CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    )
  }

  // Locked state for free users
  return (
    <Card className={cn("relative overflow-hidden group", className)}>
      {/* Blurred content */}
      <div className="blur-sm pointer-events-none select-none">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-muted">
              <Icon className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <CardTitle className="text-base">{title}</CardTitle>
              <CardDescription className="text-xs">{description}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </div>

      {/* Lock overlay */}
      <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 p-4">
        <div className="p-3 rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30">
          <Crown className="h-6 w-6 text-amber-500" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground mt-1">Pro Feature</p>
        </div>
        <Button
          size="sm"
          className="mt-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white gap-2"
          onClick={() => setShowUpgradePrompt(true)}
        >
          <Lock className="h-3 w-3" />
          Upgrade to Unlock
        </Button>
      </div>
    </Card>
  )
}
