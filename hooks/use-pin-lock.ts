"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useSettings } from "./use-bloom-storage"

/** Re-lock if the app was in the background longer than this. */
const RELOCK_AFTER_MS = 60 * 1000

export function usePinLock() {
  const { settings, isLoaded } = useSettings()
  const pinActive = isLoaded && settings.pinEnabled && !!settings.pin

  // Decided once when data first loads (so switching the PIN on mid-session doesn't
  // lock you out), then set again when the app returns from the background.
  const [needsUnlock, setNeedsUnlock] = useState<boolean | null>(null)
  if (isLoaded && needsUnlock === null) setNeedsUnlock(pinActive)

  const hiddenAt = useRef<number | null>(null)

  useEffect(() => {
    if (!pinActive) return
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt.current = Date.now()
      } else if (hiddenAt.current && Date.now() - hiddenAt.current > RELOCK_AFTER_MS) {
        setNeedsUnlock(true)
        hiddenAt.current = null
      }
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [pinActive])

  const unlock = useCallback(
    (enteredPin: string): boolean => {
      if (settings.pin && enteredPin === settings.pin) {
        setNeedsUnlock(false)
        return true
      }
      return false
    },
    [settings.pin],
  )

  return {
    isLoaded: isLoaded && needsUnlock !== null,
    pinEnabled: settings.pinEnabled,
    isLocked: pinActive && needsUnlock === true,
    unlock,
  }
}
