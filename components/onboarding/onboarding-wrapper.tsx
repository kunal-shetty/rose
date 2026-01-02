"use client"

import { useState } from "react"
import { storage, type UserProfile } from "@/lib/storage"
import { WelcomeStep } from "./welcome-step"
import { ProfileStep } from "./profile-step"
import { CycleStep } from "./cycle-step"
import { ConfirmStep } from "./confirm-step"

type OnboardingStep = "welcome" | "profile" | "cycle" | "confirm"

interface OnboardingWrapperProps {
  onComplete: (profile: UserProfile) => void
}

export function OnboardingWrapper({ onComplete }: OnboardingWrapperProps) {
  const [currentStep, setCurrentStep] = useState<OnboardingStep>("welcome")
  const [formData, setFormData] = useState({
    name: "",
    lastPeriodStart: new Date().toISOString().split("T")[0],
    averageCycleLength: 28,
    periodDuration: 5,
  })

  const handleNext = () => {
    const steps: OnboardingStep[] = ["welcome", "profile", "cycle", "confirm"]
    const currentIndex = steps.indexOf(currentStep)
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1])
    }
  }

  const handlePrev = () => {
    const steps: OnboardingStep[] = ["welcome", "profile", "cycle", "confirm"]
    const currentIndex = steps.indexOf(currentStep)
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1])
    }
  }

  const handleComplete = () => {
    const profile: UserProfile = {
      name: formData.name || "You",
      lastPeriodStart: formData.lastPeriodStart,
      averageCycleLength: formData.averageCycleLength,
      periodDuration: formData.periodDuration,
      createdAt: new Date().toISOString(),
    }
    storage.saveProfile(profile)
    onComplete(profile)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/10 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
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
  )
}
