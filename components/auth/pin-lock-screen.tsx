"use client"

import { useState } from "react"
import { BloomCard } from "../shared/bloom-card"
import { BloomButton } from "../shared/bloom-button"

interface PinLockScreenProps {
  onUnlock: (pin: string) => boolean
}

export function PinLockScreen({ onUnlock }: PinLockScreenProps) {
  const [pin, setPin] = useState("")
  const [error, setError] = useState(false)

  const handleSubmit = () => {
    if (onUnlock(pin)) {
      setPin("")
      setError(false)
    } else {
      setError(true)
      setPin("")
      setTimeout(() => setError(false), 2000)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/10 flex items-center justify-center p-4">
      <BloomCard className="w-full max-w-sm space-y-6">
        <div className="space-y-2 text-center">
          <div className="text-4xl font-serif text-primary">BloomDays</div>
          <p className="text-muted-foreground">Enter your PIN to continue</p>
        </div>

        <div className="space-y-4">
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value.slice(0, 4))}
            placeholder="0000"
            maxLength={4}
            className={`w-full px-4 py-4 rounded-lg border-2 bg-background text-foreground text-center text-4xl tracking-widest focus:outline-none transition-colors ${
              error
                ? "border-destructive/50 focus:ring-2 focus:ring-destructive/50"
                : "border-border focus:ring-2 focus:ring-primary/50"
            }`}
          />
          {error && <p className="text-sm text-destructive text-center">Incorrect PIN. Please try again.</p>}
        </div>

        <BloomButton onClick={handleSubmit} disabled={pin.length < 4} className="w-full">
          Unlock
        </BloomButton>
      </BloomCard>
    </div>
  )
}
