"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"

interface ProfileData {
  firstName: string
  lastName: string
  email: string
  phone: string
  image: string
  subscription: "free" | "professional"
  propertiesCount: number
}

// Feature access control based on subscription
export const FREE_PLAN_LIMITS = {
  maxProperties: 2,
  features: [
    "basic_property_management",
    "manual_tenant_addition",
    "basic_payment_tracking",
    "basic_dashboard_stats",
    "email_support",
  ],
}

export const PRO_PLAN_FEATURES = [
  "unlimited_properties",
  "ai_property_health_score",
  "smart_rent_optimizer",
  "tenant_risk_prediction",
  "payment_forecast",
  "maintenance_predictor",
  "ai_assistant",
  "auto_monthly_report",
  "property_ranking",
  "lease_renewal_predictor",
  "advanced_analytics",
  "priority_support",
  "custom_lease_templates",
  "escrow_management",
]

interface ProfileContextType {
  profile: ProfileData
  updateProfile: (data: Partial<ProfileData>) => void
  upgradeToPro: () => void
  downgradeToFree: () => void
  isPro: boolean
  canAccessFeature: (feature: string) => boolean
  canAddMoreProperties: () => boolean
  showUpgradePrompt: boolean
  setShowUpgradePrompt: (show: boolean) => void
}

const defaultProfile: ProfileData = {
  firstName: "Ahmed",
  lastName: "Khan",
  email: "ahmed.khan@example.com",
  phone: "+92 321 9876543",
  image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200",
  subscription: "free",
  propertiesCount: 6, // Current properties count
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined)

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<ProfileData>(defaultProfile)
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false)

  const isPro = profile.subscription === "professional"

  const canAccessFeature = useCallback((feature: string) => {
    if (isPro) return true
    return FREE_PLAN_LIMITS.features.includes(feature)
  }, [isPro])

  const canAddMoreProperties = useCallback(() => {
    if (isPro) return true
    return profile.propertiesCount < FREE_PLAN_LIMITS.maxProperties
  }, [isPro, profile.propertiesCount])

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("makaanx-profile")
      if (stored) {
        try {
          const parsed = JSON.parse(stored)
          setProfile(prev => ({ ...prev, ...parsed }))
        } catch (e) {
          console.error("Failed to parse profile from localStorage")
        }
      }
      
      // Also check legacy subscription storage
      const subscription = localStorage.getItem("makaanx-subscription")
      if (subscription === "pro") {
        setProfile(prev => ({ ...prev, subscription: "professional" }))
      }
    }
  }, [])

  // Save to localStorage whenever profile changes
  const saveProfile = useCallback((data: ProfileData) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("makaanx-profile", JSON.stringify(data))
      // Also update legacy key for backwards compatibility
      localStorage.setItem("makaanx-subscription", data.subscription === "professional" ? "pro" : "free")
    }
  }, [])

  const updateProfile = useCallback((data: Partial<ProfileData>) => {
    setProfile(prev => {
      const updated = { ...prev, ...data }
      saveProfile(updated)
      return updated
    })
  }, [saveProfile])

  const upgradeToPro = useCallback(() => {
    setProfile(prev => {
      const updated = { ...prev, subscription: "professional" as const }
      saveProfile(updated)
      // Dispatch event for any other listeners
      window.dispatchEvent(new CustomEvent("subscription-changed", { detail: "pro" }))
      return updated
    })
  }, [saveProfile])

  const downgradeToFree = useCallback(() => {
    setProfile(prev => {
      const updated = { ...prev, subscription: "free" as const }
      saveProfile(updated)
      window.dispatchEvent(new CustomEvent("subscription-changed", { detail: "free" }))
      return updated
    })
  }, [saveProfile])

  return (
    <ProfileContext.Provider value={{ 
      profile, 
      updateProfile, 
      upgradeToPro, 
      downgradeToFree,
      isPro,
      canAccessFeature,
      canAddMoreProperties,
      showUpgradePrompt,
      setShowUpgradePrompt,
    }}>
      {children}
    </ProfileContext.Provider>
  )
}

export function useProfile() {
  const context = useContext(ProfileContext)
  if (!context) {
    throw new Error("useProfile must be used within a ProfileProvider")
  }
  return context
}
