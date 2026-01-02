"use client"

import { useState } from "react"
import { storage, type CycleData } from "@/lib/storage"
import { BloomCard } from "../shared/bloom-card"

const MOODS = [
  { name: "Great", emoji: "😄" },
  { name: "Good", emoji: "🙂" },
  { name: "Okay", emoji: "😐" },
  { name: "Tired", emoji: "😴" },
  { name: "Stressed", emoji: "😰" },
]

interface QuickTrackerProps {
  date?: string
  onMoodLogged?: () => void
}

export function QuickTracker({ date = new Date().toISOString().split("T")[0], onMoodLogged }: QuickTrackerProps) {
  const [selectedMood, setSelectedMood] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleMoodClick = async (mood: string) => {
    if (selectedMood === mood) {
      setSelectedMood(null)
    } else {
      setIsLoading(true)
      setSelectedMood(mood)

      const cycle: CycleData = {
        id: `cycle_${date}_${Date.now()}`,
        date,
        type: "normal",
        mood: mood,
      }

      storage.saveCycle(cycle)
      onMoodLogged?.()
      setIsLoading(false)
    }
  }

  return (
    <BloomCard className="space-y-4 w-full">
      <div>
        <h3 className="text-sm sm:text-base font-semibold text-foreground mb-3">How are you feeling?</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {MOODS.map((mood) => (
            <button
              key={mood.name}
              onClick={() => handleMoodClick(mood.name)}
              disabled={isLoading}
              className={`px-3 py-3 rounded-lg text-sm font-medium transition-all transform hover:scale-105 active:scale-95 flex flex-col items-center gap-1 ${
                selectedMood === mood.name
                  ? "bg-primary text-primary-foreground shadow-lg ring-2 ring-primary ring-offset-2"
                  : "bg-background border-2 border-border text-foreground hover:border-primary/50"
              } disabled:opacity-50`}
            >
              <span className="text-lg sm:text-xl">{mood.emoji}</span>
              <span className="text-xs">{mood.name}</span>
            </button>
          ))}
        </div>
      </div>
    </BloomCard>
  )
}
