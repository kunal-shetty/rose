"use client"

import { useState } from "react"
import { toast } from "sonner"
import { storage, type PeriodData } from "@/lib/storage"
import { FLOW_LEVELS, MOODS, SYMPTOMS } from "@/lib/constants"
import { findNearbyPeriod } from "@/lib/cycle"
import { formatMedium, todayISO } from "@/lib/dates"
import { useBloomData } from "@/hooks/use-bloom-storage"
import { BloomButton } from "../shared/bloom-button"
import { BloomCard } from "../shared/bloom-card"
import { Chip } from "../shared/chip"
import { DateField, fieldClass } from "../shared/date-field"
import { useConfirm } from "../shared/confirm-dialog"
import { useHeartBurst } from "../shared/heart-burst"

interface PeriodTrackerProps {
  onPeriodSaved?: () => void
  /** pre-fill the start date (e.g. from the calendar) */
  initialStartDate?: string
  /** start expanded */
  defaultOpen?: boolean
  onCancel?: () => void
}

export function PeriodTracker({ onPeriodSaved, initialStartDate, defaultOpen, onCancel }: PeriodTrackerProps) {
  const { periods, profile } = useBloomData()
  const confirm = useConfirm()
  const { celebrate, burst } = useHeartBurst()
  const [isExpanded, setIsExpanded] = useState(!!defaultOpen)
  const [startDate, setStartDate] = useState(initialStartDate ?? todayISO())
  const [endDate, setEndDate] = useState("")
  const [flowLevel, setFlowLevel] = useState<PeriodData["flowLevel"]>("medium")
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [selectedMood, setSelectedMood] = useState("")
  const [notes, setNotes] = useState("")

  const today = todayISO()
  const endInvalid = !!endDate && endDate < startDate

  const resetForm = () => {
    setIsExpanded(false)
    setStartDate(initialStartDate ?? todayISO())
    setEndDate("")
    setFlowLevel("medium")
    setSelectedSymptoms([])
    setSelectedMood("")
    setNotes("")
  }

  const handleCancel = () => {
    resetForm()
    onCancel?.()
  }

  const handleSave = async () => {
    if (!startDate || endInvalid) return
    const nearby = findNearbyPeriod(periods, startDate, profile?.periodDuration ?? 5)
    if (nearby) {
      const ok = await confirm({
        title: "Already logged?",
        message: `You have a period starting ${formatMedium(nearby.startDate)}. Save this as a separate period anyway? (You can edit the existing one in History.)`,
        confirmText: "Save anyway",
        emoji: "🤔",
      })
      if (!ok) return
    }
    const period: PeriodData = {
      id: `period_${Date.now()}`,
      startDate,
      endDate: endDate || undefined,
      flowLevel,
      symptoms: selectedSymptoms,
      mood: selectedMood || undefined,
      notes: notes.trim() || undefined,
    }
    storage.savePeriod(period)
    celebrate()
    toast.success("Period logged 🌷", { description: "Rose updated your predictions." })
    resetForm()
    onPeriodSaved?.()
  }

  const toggleSymptom = (symptom: string) =>
    setSelectedSymptoms((prev) => (prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]))

  if (!isExpanded) {
    return (
      <div className="relative">
        {burst}
        <BloomButton onClick={() => setIsExpanded(true)} variant="accent" size="lg" className="w-full">
          🌷 Log a period
        </BloomButton>
      </div>
    )
  }

  return (
    <BloomCard variant="soft" className="relative space-y-5 animate-in fade-in zoom-in-95 duration-300">
      {burst}
      <h3 className="font-serif text-lg font-semibold text-foreground">Log your period 🌷</h3>

      <div className="grid grid-cols-2 gap-3">
        <DateField
          id="period-start"
          label="Started"
          value={startDate}
          max={today}
          onChange={(v) => {
            setStartDate(v)
            if (endDate && v > endDate) setEndDate("")
          }}
        />
        <DateField
          id="period-end"
          label={
            <>
              Ended <span className="font-semibold text-muted-foreground">(optional)</span>
            </>
          }
          value={endDate}
          min={startDate}
          max={today}
          onChange={setEndDate}
        />
      </div>
      {!endDate && (
        <p className="-mt-2 text-xs text-muted-foreground">
          Still going? Leave “Ended” empty and tap “My period ended” on Home when it's over.
        </p>
      )}

      <div>
        <p className="text-sm font-bold text-foreground mb-2">Flow</p>
        <div className="grid grid-cols-3 gap-2">
          {FLOW_LEVELS.map((level) => (
            <Chip
              key={level.id}
              selected={flowLevel === level.id}
              onClick={() => setFlowLevel(level.id)}
              className="flex flex-col items-center gap-0.5 py-2.5"
            >
              <span className="tracking-tighter">{"🩸".repeat(level.drops)}</span>
              {level.label}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-bold text-foreground mb-2">How are you feeling?</p>
        <div className="grid grid-cols-4 gap-2">
          {MOODS.map((mood) => (
            <Chip
              key={mood.name}
              selected={selectedMood === mood.name}
              onClick={() => setSelectedMood(selectedMood === mood.name ? "" : mood.name)}
              className="flex flex-col items-center gap-0.5 px-1 py-2"
            >
              <span className="text-xl">{mood.emoji}</span>
              <span className="text-[10px]">{mood.name}</span>
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-bold text-foreground mb-2">Symptoms</p>
        <div className="flex flex-wrap gap-2">
          {SYMPTOMS.map((symptom) => (
            <Chip
              key={symptom}
              tone="secondary"
              selected={selectedSymptoms.includes(symptom)}
              onClick={() => toggleSymptom(symptom)}
            >
              {selectedSymptoms.includes(symptom) ? "✓ " : ""}
              {symptom}
            </Chip>
          ))}
        </div>
      </div>

      <label className="block space-y-1.5">
        <span className="text-sm font-bold text-foreground">
          Notes <span className="font-semibold text-muted-foreground">(optional)</span>
        </span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anything you want to remember…"
          className={`${fieldClass} resize-none text-sm`}
          rows={2}
        />
      </label>

      <div className="flex gap-2">
        <BloomButton onClick={handleCancel} variant="outline" className="flex-1">
          Cancel
        </BloomButton>
        <BloomButton onClick={handleSave} disabled={!startDate || endInvalid} className="flex-1">
          Save period
        </BloomButton>
      </div>
    </BloomCard>
  )
}
