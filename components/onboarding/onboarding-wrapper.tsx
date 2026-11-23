"use client"

import { useState } from "react"
import { storage, type UserProfile } from "@/lib/storage"
import { todayISO } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { Petals } from "../shared/petals"
import { WelcomeStep } from "./welcome-step"
import { ProfileStep } from "./profile-step"
import { CycleStep } from "./cycle-step"
import { ConfirmStep } from "./confirm-step"

const STEPS = ["welcome", "profile", "cycle", "confirm"] as const
type OnboardingStep = (typeof STEPS)[number]

interface OnboardingWrapperProps {
  onComplete?: (profile: UserProfile) => void
}

export function OnboardingWrapper({ onComplete }: OnboardingWrapperProps) {
  const [currentStep, setCurrentStep] = useState<OnboardingStep>("welcome")
  const [formData, setFormData] = useState({
    name: "",
    lastPeriodStart: todayISO(),
    averageCycleLength: 28,
    periodDuration: 5,
  })

  const index = STEPS.indexOf(currentStep)
  const handleNext = () => setCurrentStep(STEPS[Math.min(index + 1, STEPS.length - 1)])
  const handlePrev = () => setCurrentStep(STEPS[Math.max(index - 1, 0)])

  const handleComplete = () => {
    const profile: UserProfile = {
      name: formData.name.trim() || "You",
      lastPeriodStart: formData.lastPeriodStart || todayISO(),
      averageCycleLength: formData.averageCycleLength,
      periodDuration: formData.periodDuration,
      createdAt: new Date().toISOString(),
    }
    storage.saveProfile(profile)
    onComplete?.(profile)
  }

  return (
    <main className="min-h-dvh flex items-center justify-center p-5">
      <Petals />
      <div className="w-full max-w-md space-y-6">
        {currentStep !== "welcome" && (
          <div className="flex justify-center gap-2" aria-label={`Step ${index} of ${STEPS.length - 1}`}>
            {STEPS.slice(1).map((s, i) => (
              <span
                key={s}
                className={cn(
                  "h-2 rounded-full transition-all duration-500",
                  i + 1 <= index ? "w-8 bg-primary" : "w-2 bg-primary/25",
                )}
              />
            ))}
          </div>
        )}
        <div key={currentStep} className="animate-in fade-in slide-in-from-right-6 duration-400">
          {currentStep === "welcome" && <WelcomeStep onNext={handleNext} />}
          {currentStep === "profile" && (
            <ProfileStep
              name={formData.name}
              onNameChange={(name) => setFormData({ ...formData, name })}
              onNext={handleNext}
              onPrev={handlePrev}
            />
          )}
          {currentStep === "cycle" && (
            <CycleStep
              lastPeriodStart={formData.lastPeriodStart}
              averageCycleLength={formData.averageCycleLength}
              periodDuration={formData.periodDuration}
              onLastPeriodChange={(date) => setFormData({ ...formData, lastPeriodStart: date })}
              onCycleLengthChange={(length) => setFormData({ ...formData, averageCycleLength: length })}
              onPeriodDurationChange={(duration) => setFormData({ ...formData, periodDuration: duration })}
              onNext={handleNext}
              onPrev={handlePrev}
            />
          )}
          {currentStep === "confirm" && (
            <ConfirmStep profile={formData} onComplete={handleComplete} onPrev={handlePrev} />
          )}
        </div>
      </div>
    </main>
  )
}
