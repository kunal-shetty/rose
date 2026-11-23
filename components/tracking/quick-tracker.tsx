"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { storage, type CycleData } from "@/lib/storage"
import { MOODS, SYMPTOMS } from "@/lib/constants"
import { formatWeekday, todayISO } from "@/lib/dates"
import { BloomCard } from "../shared/bloom-card"
import { BloomButton } from "../shared/bloom-button"
import { Chip } from "../shared/chip"
import { fieldClass } from "../shared/date-field"
import { useHeartBurst } from "../shared/heart-burst"

interface QuickTrackerProps {
  date?: string
  onLogged?: () => void
  /** compact = no card / title (used inside the calendar) */
  embedded?: boolean
}

export function QuickTracker({ date, onLogged, embedded }: QuickTrackerProps) {
  const day = date ?? todayISO()
  const [selectedMood, setSelectedMood] = useState("")
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [notes, setNotes] = useState("")
  const [hasExisting, setHasExisting] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [showNotes, setShowNotes] = useState(false)
  const { celebrate, burst } = useHeartBurst()

  // Load (or reset to) the log for this day
  useEffect(() => {
    const existing = storage.getCycleForDate(day)
    setSelectedMood(existing?.mood || "")
    setSelectedSymptoms(existing?.symptoms || [])
    setNotes(existing?.notes || "")
    setShowNotes(!!existing?.notes)
    setHasExisting(!!existing)
    setDirty(false)
  }, [day])

  const isEmpty = !selectedMood && selectedSymptoms.length === 0 && !notes.trim()

  const handleSave = () => {
    if (isEmpty) {
      storage.deleteCycle(day)
      setHasExisting(false)
      setDirty(false)
      toast("Check-in cleared 🧹")
      onLogged?.()
      return
    }
    const cycle: CycleData = {
      id: `cycle_${day}`,
      date: day,
      type: "normal",
      mood: selectedMood || undefined,
      symptoms: selectedSymptoms,
      notes: notes.trim() || undefined,
    }
    storage.saveCycle(cycle)
    setHasExisting(true)
    setDirty(false)
    celebrate()
    toast.success(hasExisting ? "Check-in updated 💕" : "Check-in saved 💕")
    onLogged?.()
  }

  const toggleSymptom = (s: string) => {
    setSelectedSymptoms((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
    setDirty(true)
  }

  const content = (
    <div className="relative space-y-4">
      {burst}
      {!embedded && (
        <div className="flex justify-between items-start gap-3">
          <div>
            <h3 className="font-serif text-lg font-semibold text-foreground">How are you today?</h3>
            <p className="text-xs font-semibold text-muted-foreground">{formatWeekday(day)}</p>
          </div>
          {hasExisting && !dirty && (
            <span className="shrink-0 rounded-full bg-phase-follicular/20 px-2.5 py-1 text-xs font-bold text-phase-follicular-ink">
              ✓ Logged
            </span>
          )}
        </div>
      )}

      <div>
        <p className="text-xs font-bold text-muted-foreground mb-2">Mood</p>
        <div className="grid grid-cols-4 gap-2">
          {MOODS.map((mood) => (
            <Chip
              key={mood.name}
              selected={selectedMood === mood.name}
              onClick={() => {
                setSelectedMood(selectedMood === mood.name ? "" : mood.name)
                setDirty(true)
              }}
              className="flex flex-col items-center gap-0.5 px-1 py-2"
            >
              <span className="text-xl">{mood.emoji}</span>
              <span className="text-[10px]">{mood.name}</span>
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-bold text-muted-foreground mb-2">Anything bothering you?</p>
        <div className="flex flex-wrap gap-2">
          {SYMPTOMS.map((s) => (
            <Chip key={s} tone="secondary" selected={selectedSymptoms.includes(s)} onClick={() => toggleSymptom(s)}>
              {selectedSymptoms.includes(s) ? "✓ " : ""}
              {s}
            </Chip>
          ))}
        </div>
      </div>

      {showNotes ? (
        <textarea
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value)
            setDirty(true)
          }}
          placeholder="Dear diary… 📝"
          rows={2}
          className={`${fieldClass} resize-none text-sm`}
        />
      ) : (
        <button type="button" onClick={() => setShowNotes(true)} className="text-xs font-bold text-primary-ink hover:underline">
          + Add a note
        </button>
      )}

      {dirty && (
        <BloomButton
          onClick={handleSave}
          disabled={isEmpty && !hasExisting}
          variant={isEmpty ? "outline" : "primary"}
          className="w-full animate-in fade-in zoom-in-95 duration-200"
        >
          {isEmpty ? (hasExisting ? "Clear check-in" : "Nothing to save yet") : hasExisting ? "Update check-in" : "Save check-in"}
        </BloomButton>
      )}
    </div>
  )

  if (embedded) return content
  return <BloomCard className="w-full">{content}</BloomCard>
}
