// LocalStorage persistence for Rose.
// All data stays on device - no backend or cloud storage.
//
// COMPATIBILITY: the storage keys and record shapes below are what existing
// installs already have on their phones. Don't rename keys or fields; only add
// optional ones.

import { isValidISODate, todayISO } from "./dates"

export interface PeriodData {
  id: string
  startDate: string
  endDate?: string
  flowLevel: "light" | "medium" | "heavy"
  notes?: string
  symptoms: string[]
  mood?: string
}

export interface CycleData {
  id: string
  date: string
  type: "period" | "ovulation" | "fertile" | "normal"
  symptoms?: string[]
  mood?: string
  flowLevel?: "light" | "medium" | "heavy"
  notes?: string
}

export interface UserProfile {
  name: string
  lastPeriodStart: string
  averageCycleLength: number
  periodDuration: number
  createdAt: string
}

export interface AppSettings {
  remindersEnabled: boolean
  reminderTime?: string
  pinEnabled: boolean
  pin?: string
}

const STORAGE_KEYS = {
  PROFILE: "bloomdays_profile",
  PERIODS: "bloomdays_periods",
  CYCLES: "bloomdays_cycles",
  SETTINGS: "bloomdays_settings",
}

const DEFAULT_SETTINGS: AppSettings = { remindersEnabled: false, pinEnabled: false }

// ---------- change notifications (so every screen stays in sync) ----------

type Listener = () => void
const listeners = new Set<Listener>()

export function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function emit() {
  listeners.forEach((l) => l())
}

// ---------- safe read / write ----------

const isBrowser = () => typeof window !== "undefined" && typeof localStorage !== "undefined"

function read<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback
  try {
    const raw = localStorage.getItem(key)
    if (raw == null) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    // Corrupt value: don't crash the app, and don't overwrite it either
    // (so nothing is lost if it can be recovered later).
    return fallback
  }
}

function write(key: string, value: unknown) {
  if (!isBrowser()) return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.error("Rose: could not save data", e)
    throw e
  }
}

function sanitizePeriods(value: unknown): PeriodData[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((p) => p && typeof p === "object" && isValidISODate(p.startDate))
    .map((p) => ({
      ...p,
      id: String(p.id ?? `period_${p.startDate}`),
      flowLevel: p.flowLevel === "light" || p.flowLevel === "heavy" ? p.flowLevel : "medium",
      symptoms: Array.isArray(p.symptoms) ? p.symptoms : [],
      endDate: isValidISODate(p.endDate) && p.endDate >= p.startDate ? p.endDate : undefined,
    }))
}

function sanitizeCycles(value: unknown): CycleData[] {
  if (!Array.isArray(value)) return []
  return value.filter((c) => c && typeof c === "object" && isValidISODate(c.date))
}

function sanitizeProfile(value: unknown): UserProfile | null {
  if (!value || typeof value !== "object") return null
  const p = value as Partial<UserProfile>
  const cycle = Number(p.averageCycleLength)
  const duration = Number(p.periodDuration)
  return {
    name: typeof p.name === "string" ? p.name : "",
    lastPeriodStart: isValidISODate(p.lastPeriodStart) ? p.lastPeriodStart : todayISO(),
    averageCycleLength: Number.isFinite(cycle) && cycle >= 15 && cycle <= 60 ? Math.round(cycle) : 28,
    periodDuration: Number.isFinite(duration) && duration >= 1 && duration <= 15 ? Math.round(duration) : 5,
    createdAt: typeof p.createdAt === "string" ? p.createdAt : new Date().toISOString(),
  }
}

const byStartDesc = (a: PeriodData, b: PeriodData) => b.startDate.localeCompare(a.startDate)

export const storage = {
  // Profile
  getProfile: (): UserProfile | null => sanitizeProfile(read(STORAGE_KEYS.PROFILE, null)),

  saveProfile: (profile: UserProfile): void => {
    write(STORAGE_KEYS.PROFILE, profile)
    emit()
  },

  // Periods
  getPeriods: (): PeriodData[] => sanitizePeriods(read(STORAGE_KEYS.PERIODS, [])),

  savePeriod: (period: PeriodData): void => {
    if (!isBrowser()) return
    const periods = storage.getPeriods()
    const index = periods.findIndex((p) => p.id === period.id)
    const previous = index >= 0 ? periods[index] : undefined
    if (index >= 0) periods[index] = period
    else periods.push(period)
    write(STORAGE_KEYS.PERIODS, periods)

    // Keep profile.lastPeriodStart pointing at the latest known period start.
    const profile = storage.getProfile()
    if (profile) {
      const latest = [...periods].sort(byStartDesc)[0]
      if (latest && latest.startDate > profile.lastPeriodStart) {
        write(STORAGE_KEYS.PROFILE, { ...profile, lastPeriodStart: latest.startDate })
      } else if (previous && previous.startDate === profile.lastPeriodStart && latest) {
        // The period that defined lastPeriodStart was edited (e.g. moved earlier).
        write(STORAGE_KEYS.PROFILE, { ...profile, lastPeriodStart: latest.startDate })
      }
    }
    emit()
  },

  deletePeriod: (id: string): void => {
    if (!isBrowser()) return
    const periods = storage.getPeriods().filter((p) => p.id !== id)
    write(STORAGE_KEYS.PERIODS, periods)

    // Re-sync profile's lastPeriodStart after deletion
    const profile = storage.getProfile()
    if (profile && periods.length > 0) {
      const latest = [...periods].sort(byStartDesc)[0]
      write(STORAGE_KEYS.PROFILE, { ...profile, lastPeriodStart: latest.startDate })
    }
    emit()
  },

  // Cycles (daily logs)
  getCycles: (): CycleData[] => sanitizeCycles(read(STORAGE_KEYS.CYCLES, [])),

  getCycleForDate: (date: string): CycleData | null => {
    return storage.getCycles().find((c) => c.date === date) || null
  },

  saveCycle: (cycle: CycleData): void => {
    if (!isBrowser()) return
    const cycles = storage.getCycles()
    const index = cycles.findIndex((c) => c.date === cycle.date)
    if (index >= 0) cycles[index] = { ...cycles[index], ...cycle }
    else cycles.push(cycle)
    write(STORAGE_KEYS.CYCLES, cycles)
    emit()
  },

  deleteCycle: (date: string): void => {
    if (!isBrowser()) return
    write(
      STORAGE_KEYS.CYCLES,
      storage.getCycles().filter((c) => c.date !== date),
    )
    emit()
  },

  // Settings
  getSettings: (): AppSettings => {
    const s = read<Partial<AppSettings>>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS)
    return { ...DEFAULT_SETTINGS, ...(typeof s === "object" ? s : {}) }
  },

  saveSettings: (settings: AppSettings): void => {
    write(STORAGE_KEYS.SETTINGS, settings)
    emit()
  },

  // Clear all data
  clearAll: (): void => {
    if (!isBrowser()) return
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key))
    emit()
  },

  // ---------- backup ----------

  exportData: (): string => {
    const { pin: _pin, pinEnabled: _pinEnabled, ...safeSettings } = storage.getSettings()
    return JSON.stringify(
      {
        app: "rose",
        version: 1,
        exportedAt: new Date().toISOString(),
        profile: storage.getProfile(),
        periods: storage.getPeriods(),
        cycles: storage.getCycles(),
        settings: safeSettings,
      },
      null,
      2,
    )
  },

  /** Replaces profile, periods and daily logs with the backup. PIN settings are left as they are. */
  importData: (json: string): { periods: number; cycles: number } => {
    let data: any
    try {
      data = JSON.parse(json)
    } catch {
      throw new Error("That doesn't look like a Rose backup.")
    }
    if (!data || typeof data !== "object" || (!data.profile && !Array.isArray(data.periods))) {
      throw new Error("That doesn't look like a Rose backup.")
    }
    const profile = sanitizeProfile(data.profile)
    const periods = sanitizePeriods(data.periods)
    const cycles = sanitizeCycles(data.cycles)

    if (profile) write(STORAGE_KEYS.PROFILE, profile)
    write(STORAGE_KEYS.PERIODS, periods)
    write(STORAGE_KEYS.CYCLES, cycles)

    const current = storage.getSettings()
    const imported = data.settings && typeof data.settings === "object" ? data.settings : {}
    write(STORAGE_KEYS.SETTINGS, {
      ...current,
      remindersEnabled: typeof imported.remindersEnabled === "boolean" ? imported.remindersEnabled : current.remindersEnabled,
      reminderTime: typeof imported.reminderTime === "string" ? imported.reminderTime : current.reminderTime,
      // never import PIN fields — that could lock someone out
      pinEnabled: current.pinEnabled,
      pin: current.pin,
    })
    emit()
    return { periods: periods.length, cycles: cycles.length }
  },
}
