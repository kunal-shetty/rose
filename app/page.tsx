"use client"

import { useProfile } from "@/hooks/use-bloom-storage"
import { usePinLock } from "@/hooks/use-pin-lock"
import { OnboardingWrapper } from "@/components/onboarding/onboarding-wrapper"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { PinLockScreen } from "@/components/auth/pin-lock-screen"
import { ConfirmProvider } from "@/components/shared/confirm-dialog"

export default function Home() {
  const { profile, isLoaded } = useProfile()
  const { isLocked, isLoaded: lockLoaded, unlock } = usePinLock()

  if (!isLoaded || !lockLoaded) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="text-5xl animate-float">🌹</div>
          <p className="text-muted-foreground font-semibold">Blooming…</p>
        </div>
      </div>
    )
  }

  return (
    <ConfirmProvider>
      {!profile ? (
        // profile appears in the shared store once saved, which switches to the dashboard
        <OnboardingWrapper />
      ) : isLocked ? (
        <PinLockScreen onUnlock={unlock} />
      ) : (
        <DashboardLayout />
      )}
    </ConfirmProvider>
  )
}
