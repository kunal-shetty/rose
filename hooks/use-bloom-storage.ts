"use client"

import { useEffect, useState } from "react"
import { storage, type UserProfile, type AppSettings } from "@/lib/storage"

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const loaded = storage.getProfile()
    setProfile(loaded)
    setIsLoaded(true)
  }, [])

  const saveProfile = (newProfile: UserProfile) => {
    storage.saveProfile(newProfile)
    setProfile(newProfile)
  }

  return { profile, saveProfile, isLoaded }
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>({ remindersEnabled: false, pinEnabled: false })
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const loaded = storage.getSettings()
    setSettings(loaded)
    setIsLoaded(true)
  }, [])

  const saveSettings = (newSettings: AppSettings) => {
    storage.saveSettings(newSettings)
    setSettings(newSettings)
  }

  return { settings, saveSettings, isLoaded }
}
