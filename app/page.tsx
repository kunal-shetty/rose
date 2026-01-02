"use client"

import { useState, useEffect } from "react"
import { useProfile } from "@/hooks/use-bloom-storage"
import { usePinLock } from "@/hooks/use-pin-lock"
import { OnboardingWrapper } from "@/components/onboarding/onboarding-wrapper"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { PinLockScreen } from "@/components/auth/pin-lock-screen"
import type { UserProfile } from "@/lib/storage"

export default function Home() {
  const { profile, isLoaded } = useProfile()
  const { isLocked, pinEnabled, unlock } = usePinLock()
  const [shouldShowOnboarding, setShouldShowOnboarding] = useState(!profile)
  const [showPinLock, setShowPinLock] = useState(false)

  useEffect(() => {
    if (isLoaded) {
      setShouldShowOnboarding(!profile)
      if (profile && pinEnabled && isLocked) {
        setShowPinLock(true)
      }
    }
  }, [isLoaded, profile, pinEnabled, isLocked])

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-4xl font-serif text-primary">BloomDays</div>
          <p className="text-muted-foreground">Loading your space...</p>
        </div>
      </div>
    )
  }

  if (shouldShowOnboarding) {
    return (
      <OnboardingWrapper
        onComplete={(newProfile: UserProfile) => {
          setShouldShowOnboarding(false)
        }}
      />
    )
  }

  if (showPinLock) {
    return (
      <PinLockScreen
        onUnlock={(enteredPin: string) => {
          if (unlock(enteredPin)) {
            setShowPinLock(false)
            return true
          }
          return false
        }}
      />
    )
  }

  return <DashboardLayout />
}
