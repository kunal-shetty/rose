"use client"

import { useState } from "react"
import { storage, type PeriodData } from "@/lib/storage"
import { BloomButton } from "../shared/bloom-button"
import { BloomCard } from "../shared/bloom-card"

interface PeriodTrackerProps {
  onPeriodSaved?: () => void
}

const FLOW_LEVELS: Array<PeriodData["flowLevel"]> = ["light", "medium", "heavy"]
const SYMPTOMS = ["Cramps", "Headache", "Fatigue", "Bloating", "Mood swings", "Backache", "Acne", "Tender breasts"]
const MOODS = [
  { name: "Happy", emoji: "😊" },
  { name: "Calm", emoji: "😌" },
  { name: "Tired", emoji: "😴" },
  { name: "Irritable", emoji: "😤" },
  { name: "Sad", emoji: "😢" },
  { name: "Anxious", emoji: "😰" },
]

export function PeriodTracker({ onPeriodSaved }: PeriodTrackerProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0])
  const [endDate, setEndDate] = useState("")
  const [flowLevel, setFlowLevel] = useState<PeriodData["flowLevel"]>("medium")
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [selectedMood, setSelectedMood] = useState<string>("")
  const [notes, setNotes] = useState("")

  const handleSave = () => {
    const period: PeriodData = {
      id: `period_${Date.now()}`,
      startDate,
      endDate: endDate || undefined,
      flowLevel,
      symptoms: selectedSymptoms,
      mood: selectedMood || undefined,
      notes: notes || undefined,
    }
    storage.savePeriod(period)
    resetForm()
    onPeriodSaved?.()
  }

  const resetForm = () => {
    setIsExpanded(false)
    setStartDate(new Date().toISOString().split("T")[0])
    setEndDate("")
    setFlowLevel("medium")
    setSelectedSymptoms([])
    setSelectedMood("")
    setNotes("")
  }

  const toggleSymptom = (symptom: string) =>
    setSelectedSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    )

  if (!isExpanded) {
    return (
      <BloomButton onClick={() => setIsExpanded(true)} variant="accent" size="lg" className="w-full">
        + Log Period
      </BloomButton>
    )
  }

  return (
    <BloomCard variant="accent" className="space-y-4">
      <h3 className="font-serif text-lg text-foreground">Log your period</h3>

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">Start date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">End date <span className="text-muted-foreground font-normal">(optional)</span></label>
            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground block mb-2">Flow level</label>
          <div className="flex gap-2">
            {FLOW_LEVELS.map((level) => (
              <button
                key={level}
                onClick={() => setFlowLevel(level)}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                  flowLevel === level
                    ? "bg-accent text-accent-foreground shadow-md ring-2 ring-accent/40"
                    : "bg-background border border-border text-foreground hover:border-accent/50"
                }`}
              >
                {level === "light" ? "🩸" : level === "medium" ? "🩸🩸" : "🩸🩸🩸"}{" "}
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground block mb-2">How are you feeling?</label>
          <div className="grid grid-cols-3 gap-2">
            {MOODS.map((mood) => (
              <button
                key={mood.name}
                onClick={() => setSelectedMood(selectedMood === mood.name ? "" : mood.name)}
                className={`py-2 px-2 rounded-lg text-xs font-medium transition-all flex flex-col items-center gap-1 ${
                  selectedMood === mood.name
                    ? "bg-primary text-primary-foreground shadow-md ring-2 ring-primary/40"
                    : "bg-background border border-border text-foreground hover:border-primary/40"
                }`}
              >
                <span className="text-lg">{mood.emoji}</span>
                {mood.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground block mb-2">Symptoms</label>
          <div className="grid grid-cols-2 gap-2">
            {SYMPTOMS.map((symptom) => (
              <button
                key={symptom}
                onClick={() => toggleSymptom(symptom)}
                className={`py-2 px-3 rounded-lg text-xs transition-all text-left ${
                  selectedSymptoms.includes(symptom)
                    ? "bg-secondary text-secondary-foreground ring-2 ring-secondary/40"
                    : "bg-background border border-border text-foreground hover:border-secondary/50"
                }`}
              >
                {selectedSymptoms.includes(symptom) ? "✓ " : ""}{symptom}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground block mb-1">Notes <span className="text-muted-foreground font-normal">(optional)</span></label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="How are you feeling today?"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 resize-none text-sm"
            rows={2}
          />
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <BloomButton onClick={resetForm} variant="outline" className="flex-1">
          Cancel
        </BloomButton>
        <BloomButton onClick={handleSave} variant="accent" className="flex-1">
          Save Period
        </BloomButton>
      </div>
    </BloomCard>
  )
}
