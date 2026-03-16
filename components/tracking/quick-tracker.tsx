"use client"

import { useState, useEffect } from "react"
import { storage, type CycleData } from "@/lib/storage"
import { BloomCard } from "../shared/bloom-card"

const MOODS = [
  { name: "Happy", emoji: "😊" },
  { name: "Calm", emoji: "😌" },
  { name: "Good", emoji: "🙂" },
  { name: "Tired", emoji: "😴" },
  { name: "Irritable", emoji: "😤" },
  { name: "Sad", emoji: "😢" },
  { name: "Anxious", emoji: "😰" },
  { name: "Energized", emoji: "⚡" },
]

const QUICK_SYMPTOMS = ["Cramps", "Headache", "Bloating", "Fatigue", "Backache", "Tender breasts"]

interface QuickTrackerProps {
  date?: string
  onLogged?: () => void
}

export function QuickTracker({ date = new Date().toISOString().split("T")[0], onLogged }: QuickTrackerProps) {
  const [selectedMood, setSelectedMood] = useState<string>("")
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [notes, setNotes] = useState("")
  const [saved, setSaved] = useState(false)
  const [showNotes, setShowNotes] = useState(false)

  // Load today's existing log
  useEffect(() => {
    const existing = storage.getCycleForDate(date)
    if (existing) {
      setSelectedMood(existing.mood || "")
      setSelectedSymptoms(existing.symptoms || [])
      setNotes(existing.notes || "")
      setSaved(true)
    }
  }, [date])

  const handleSave = () => {
    const cycle: CycleData = {
      id: `cycle_${date}`,
      date,
      type: "normal",
      mood: selectedMood || undefined,
      symptoms: selectedSymptoms,
      notes: notes || undefined,
    }
    storage.saveCycle(cycle)
    setSaved(true)
    onLogged?.()
  }

  const toggleSymptom = (s: string) =>
    setSelectedSymptoms((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    )

  const todayLabel = new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "long", month: "short", day: "numeric",
  })

  return (
    <BloomCard className="space-y-4 w-full">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Daily check-in</h3>
          <p className="text-xs text-muted-foreground">{todayLabel}</p>
        </div>
        {saved && (
          <span className="text-xs text-primary bg-primary/10 px-2 py-1 rounded-full">✓ Logged</span>
        )}
      </div>

      <div>
        <p className="text-xs font-medium text-muted-foreground mb-2">How are you feeling?</p>
        <div className="grid grid-cols-4 gap-2">
          {MOODS.map((mood) => (
            <button
              key={mood.name}
              onClick={() => { setSelectedMood(selectedMood === mood.name ? "" : mood.name); setSaved(false) }}
              className={`px-2 py-2 rounded-lg text-xs font-medium transition-all flex flex-col items-center gap-0.5 ${
                selectedMood === mood.name
                  ? "bg-primary text-primary-foreground shadow-md ring-2 ring-primary/40"
                  : "bg-muted/50 border border-border text-foreground hover:border-primary/40"
              }`}
            >
              <span className="text-base">{mood.emoji}</span>
              <span className="text-[10px]">{mood.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2 items-center">
        <button
          onClick={() => setShowNotes(!showNotes)}
          className="text-xs text-primary hover:underline"
        >
          {showNotes ? "Hide notes" : "+ Add note"}
        </button>
      </div>

      {showNotes && (
        <textarea
          value={notes}
          onChange={(e) => { setNotes(e.target.value); setSaved(false) }}
          placeholder="How's your day?"
          className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none text-sm"
          rows={2}
        />
      )}

      {(selectedMood || selectedSymptoms.length > 0 || notes) && !saved && (
        <button
          onClick={handleSave}
          className="w-full py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Save Check-in
        </button>
      )}
    </BloomCard>
  )
}
