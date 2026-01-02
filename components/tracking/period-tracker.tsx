"use client"

import { useState } from "react"
import { storage, type PeriodData } from "@/lib/storage"
import { BloomButton } from "../shared/bloom-button"
import { BloomCard } from "../shared/bloom-card"

interface PeriodTrackerProps {
  onPeriodSaved?: () => void
}

const FLOW_LEVELS: Array<PeriodData["flowLevel"]> = ["light", "medium", "heavy"]
const SYMPTOMS = ["Cramps", "Headache", "Fatigue", "Bloating", "Mood swings", "Backache"]

export function PeriodTracker({ onPeriodSaved }: PeriodTrackerProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0])
  const [endDate, setEndDate] = useState("")
  const [flowLevel, setFlowLevel] = useState<PeriodData["flowLevel"]>("medium")
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [notes, setNotes] = useState("")

  const handleSave = () => {
    const period: PeriodData = {
      id: `period_${Date.now()}`,
      startDate,
      endDate: endDate || undefined,
      flowLevel,
      symptoms: selectedSymptoms,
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
    setNotes("")
  }

  if (!isExpanded) {
    return (
      <BloomButton onClick={() => setIsExpanded(true)} variant="accent" size="lg" className="w-full">
        Log Period
      </BloomButton>
    )
  }

  return (
    <BloomCard variant="accent" className="space-y-4">
      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium text-foreground block mb-1">Period start date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent/50"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-foreground block mb-1">Period end date (optional)</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent/50"
          />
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
                    ? "bg-accent text-accent-foreground shadow-md"
                    : "bg-background border border-border text-foreground hover:border-accent/50"
                }`}
              >
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground block mb-2">Symptoms (select any)</label>
          <div className="grid grid-cols-2 gap-2">
            {SYMPTOMS.map((symptom) => (
              <button
                key={symptom}
                onClick={() =>
                  setSelectedSymptoms((prev) =>
                    prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom],
                  )
                }
                className={`py-2 px-3 rounded-lg text-sm transition-all ${
                  selectedSymptoms.includes(symptom)
                    ? "bg-secondary text-secondary-foreground"
                    : "bg-background border border-border text-foreground hover:border-secondary/50"
                }`}
              >
                {symptom}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground block mb-1">Notes (optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="How are you feeling today?"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 resize-none"
            rows={3}
          />
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <BloomButton onClick={resetForm} variant="outline" className="flex-1">
          Cancel
        </BloomButton>
        <BloomButton onClick={handleSave} variant="accent" className="flex-1">
          Save
        </BloomButton>
      </div>
    </BloomCard>
  )
}
