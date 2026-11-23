"use client"

import { useSyncExternalStore } from "react"
import {
  storage,
  subscribe,
  type AppSettings,
  type CycleData,
  type PeriodData,
  type UserProfile,
} from "@/lib/storage"

interface BloomSnapshot {
  isLoaded: boolean
  profile: UserProfile | null
  periods: PeriodData[]
  cycles: CycleData[]
  settings: AppSettings
}

const SERVER_SNAPSHOT: BloomSnapshot = {
  isLoaded: false,
  profile: null,
  periods: [],
  cycles: [],
  settings: { remindersEnabled: false, pinEnabled: false },
}

let cache: BloomSnapshot | null = null

function readSnapshot(): BloomSnapshot {
  return {
    isLoaded: true,
    profile: storage.getProfile(),
    periods: storage.getPeriods(),
    cycles: storage.getCycles(),
    settings: storage.getSettings(),
  }
}

function getSnapshot(): BloomSnapshot {
  if (!cache) cache = readSnapshot()
  return cache
}

function subscribeStore(onChange: () => void) {
  const handleChange = () => {
    cache = null
    onChange()
  }
  const unsubscribe = subscribe(handleChange)
  // another tab / the Android wrapper writing to storage
  const onStorage = () => handleChange()
  window.addEventListener("storage", onStorage)
  return () => {
    unsubscribe()
    window.removeEventListener("storage", onStorage)
  }
}

/** All app data, kept in sync across every component. */
export function useBloomData(): BloomSnapshot {
  return useSyncExternalStore(subscribeStore, getSnapshot, () => SERVER_SNAPSHOT)
}

export function useProfile() {
  const { profile, isLoaded } = useBloomData()
  return { profile, isLoaded, saveProfile: storage.saveProfile }
}

export function useSettings() {
  const { settings, isLoaded } = useBloomData()
  return { settings, isLoaded, saveSettings: storage.saveSettings }
}
