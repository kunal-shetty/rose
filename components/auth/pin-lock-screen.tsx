"use client"

import { useState } from "react"
import { Petals } from "../shared/petals"
import { PinPad } from "./pin-pad"

interface PinLockScreenProps {
  onUnlock: (pin: string) => boolean
}

export function PinLockScreen({ onUnlock }: PinLockScreenProps) {
  const [pin, setPin] = useState("")
  const [error, setError] = useState(false)
  const [wrong, setWrong] = useState(false)
  const [attempts, setAttempts] = useState(0)

  const handleComplete = (value: string) => {
    if (onUnlock(value)) return
    setError(true)
    setWrong(true)
    setAttempts((a) => a + 1)
    setTimeout(() => {
      setPin("")
      setError(false)
    }, 500)
  }

  return (
    <main className="min-h-dvh flex flex-col items-center justify-center px-6 py-10">
      <Petals count={6} />
      <div className="w-full max-w-sm space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="text-center space-y-3">
          <div className="text-6xl animate-float">🌹</div>
          <h1 className="font-serif text-4xl font-semibold text-foreground">Rose</h1>
          <p className="text-muted-foreground font-medium">
            {wrong ? "Oops, that's not it — try again 💭" : "Welcome back! Enter your PIN"}
          </p>
        </div>

        <PinPad
          value={pin}
          onChange={(v) => {
            if (v.length > pin.length) setWrong(false)
            setPin(v)
          }}
          onComplete={handleComplete}
          error={error}
        />

        {attempts >= 3 && (
          <p className="text-center text-xs text-muted-foreground leading-relaxed">
            Forgot your PIN? It's stored only on this device, so it can't be reset remotely. Clearing the app's data
            in Android settings removes the PIN — and your logs too.
          </p>
        )}
      </div>
    </main>
  )
}
