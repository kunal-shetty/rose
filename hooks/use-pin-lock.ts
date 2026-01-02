"use client"

import { useEffect, useState } from "react"
import { useSettings } from "./use-bloom-storage"

export function usePinLock() {
  const { settings } = useSettings()
  const [isLocked, setIsLocked] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    if (settings.pinEnabled) {
      setIsLocked(true)
      setIsLoaded(true)
    } else {
      setIsLocked(false)
      setIsLoaded(true)
    }
  }, [settings])

  const unlock = (enteredPin: string): boolean => {
    if (settings.pin && enteredPin === settings.pin) {
      setIsLocked(false)
      return true
    }
    return false
  }

  return { isLocked, isLoaded, unlock, pinEnabled: settings.pinEnabled }
}
