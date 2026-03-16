"use client"

import { useState, useEffect } from "react"
import { storage, type PeriodData } from "@/lib/storage"
import { BloomCard } from "../shared/bloom-card"
import { BloomButton } from "../shared/bloom-button"

const FLOW_LEVELS: Array<PeriodData["flowLevel"]> = ["light", "medium", "heavy"]
const SYMPTOMS = ["Cramps", "Headache", "Fatigue", "Bloating", "Mood swings", "Backache", "Acne", "Tender breasts"]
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

export function TrackingView() {
  const [periods, setPeriods] = useState<PeriodData[]>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<Partial<PeriodData>>({})

  useEffect(() => {
    reload()
  }, [])

  const reload = () => {
    const allPeriods = storage
      .getPeriods()
      .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
    setPeriods(allPeriods)
  }

  const handleDelete = (id: string) => {
    if (!window.confirm("Delete this period log? This can't be undone.")) return
    storage.deletePeriod(id)
    reload()
  }

  const handleEdit = (period: PeriodData) => {
    setEditingId(period.id)
    setEditForm({ ...period })
    setExpandedId(period.id)
  }

  const handleSaveEdit = () => {
    if (!editingId || !editForm) return
    storage.savePeriod({ ...editForm } as PeriodData)
    setEditingId(null)
    setEditForm({})
    reload()
  }

  const toggleSymptom = (symptom: string) => {
    const current = editForm.symptoms || []
    setEditForm({
      ...editForm,
      symptoms: current.includes(symptom) ? current.filter((s) => s !== symptom) : [...current, symptom],
    })
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T00:00:00")
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  const getDuration = (period: PeriodData) => {
    if (!period.endDate) return null
    const days =
      Math.round(
        (new Date(period.endDate).getTime() - new Date(period.startDate).getTime()) /
          (24 * 60 * 60 * 1000)
      ) + 1
    return `${days} day${days !== 1 ? "s" : ""}`
  }

  return (
    <div className="space-y-6 p-4 md:p-6 pb-24 max-w-2xl mx-auto">
      <div className="space-y-1">
        <h1 className="text-3xl font-serif text-foreground">Period History</h1>
        <p className="text-sm text-muted-foreground">
          {periods.length} period{periods.length !== 1 ? "s" : ""} logged
        </p>
      </div>

      {periods.length === 0 ? (
        <BloomCard className="text-center py-12">
          <p className="text-4xl mb-3">📅</p>
          <p className="text-muted-foreground">No periods logged yet.</p>
          <p className="text-sm text-muted-foreground mt-1">Go to Home to log your first period.</p>
        </BloomCard>
      ) : (
        <div className="space-y-3">
          {periods.map((period) => (
            <BloomCard key={period.id} className="space-y-0">
              {/* Summary row */}
              <div
                className="flex justify-between items-center cursor-pointer"
                onClick={() => {
                  if (editingId === period.id) return
                  setExpandedId(expandedId === period.id ? null : period.id)
                }}
              >
                <div className="space-y-0.5 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-serif text-base text-foreground">{formatDate(period.startDate)}</p>
                    {getDuration(period) && (
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                        {getDuration(period)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      period.flowLevel === "light" ? "bg-yellow-100 text-yellow-700" :
                      period.flowLevel === "medium" ? "bg-orange-100 text-orange-700" :
                      "bg-red-100 text-red-700"
                    }`}>
                      {period.flowLevel.charAt(0).toUpperCase() + period.flowLevel.slice(1)}
                    </span>
                    {period.mood && (
                      <span className="text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                        {MOODS.find(m => m.name === period.mood)?.emoji} {period.mood}
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-muted-foreground text-lg pl-3">
                  {expandedId === period.id ? "−" : "+"}
                </span>
              </div>

              {expandedId === period.id && (
                <div className="pt-3 mt-3 border-t border-border space-y-3">
                  {editingId === period.id ? (
                    /* Edit mode */
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-xs font-medium text-muted-foreground block mb-1">Start</label>
                          <input
                            type="date"
                            value={editForm.startDate || ""}
                            onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })}
                            className="w-full px-2 py-1.5 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-muted-foreground block mb-1">End</label>
                          <input
                            type="date"
                            value={editForm.endDate || ""}
                            min={editForm.startDate}
                            onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })}
                            className="w-full px-2 py-1.5 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-medium text-muted-foreground block mb-1">Flow level</label>
                        <div className="flex gap-2">
                          {FLOW_LEVELS.map((l) => (
                            <button key={l} onClick={() => setEditForm({ ...editForm, flowLevel: l })}
                              className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                editForm.flowLevel === l
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted border border-border text-foreground"
                              }`}
                            >
                              {l.charAt(0).toUpperCase() + l.slice(1)}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-medium text-muted-foreground block mb-1">Mood</label>
                        <div className="grid grid-cols-4 gap-1">
                          {MOODS.map((m) => (
                            <button key={m.name}
                              onClick={() => setEditForm({ ...editForm, mood: editForm.mood === m.name ? undefined : m.name })}
                              className={`py-1 rounded-lg text-xs flex flex-col items-center gap-0.5 ${
                                editForm.mood === m.name
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted border border-border"
                              }`}
                            >
                              <span>{m.emoji}</span>
                              <span className="text-[9px]">{m.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-medium text-muted-foreground block mb-1">Symptoms</label>
                        <div className="grid grid-cols-2 gap-1">
                          {SYMPTOMS.map((s) => (
                            <button key={s} onClick={() => toggleSymptom(s)}
                              className={`py-1.5 px-2 rounded-lg text-xs transition-all text-left ${
                                (editForm.symptoms || []).includes(s)
                                  ? "bg-secondary text-secondary-foreground"
                                  : "bg-muted border border-border text-foreground"
                              }`}
                            >
                              {(editForm.symptoms || []).includes(s) ? "✓ " : ""}{s}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-medium text-muted-foreground block mb-1">Notes</label>
                        <textarea
                          value={editForm.notes || ""}
                          onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                          rows={2}
                          className="w-full px-2 py-1.5 rounded-lg border border-border bg-background text-foreground text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/40"
                        />
                      </div>

                      <div className="flex gap-2">
                        <BloomButton
                          onClick={() => { setEditingId(null); setEditForm({}) }}
                          variant="outline" size="sm" className="flex-1"
                        >
                          Cancel
                        </BloomButton>
                        <BloomButton onClick={handleSaveEdit} size="sm" className="flex-1">
                          Save
                        </BloomButton>
                      </div>
                    </div>
                  ) : (
                    /* View mode */
                    <div className="space-y-2">
                      {period.endDate && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Ended</span>
                          <span className="text-foreground">{formatDate(period.endDate)}</span>
                        </div>
                      )}

                      {period.symptoms && period.symptoms.length > 0 && (
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Symptoms</p>
                          <div className="flex flex-wrap gap-1">
                            {period.symptoms.map((s) => (
                              <span key={s} className="text-xs bg-muted text-foreground px-2 py-0.5 rounded-full">{s}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {period.notes && (
                        <div>
                          <p className="text-xs text-muted-foreground mb-0.5">Notes</p>
                          <p className="text-sm text-foreground">{period.notes}</p>
                        </div>
                      )}

                      <div className="flex gap-2 pt-2">
                        <BloomButton
                          onClick={() => handleEdit(period)}
                          variant="secondary" size="sm" className="flex-1"
                        >
                          Edit
                        </BloomButton>
                        <BloomButton
                          onClick={() => handleDelete(period.id)}
                          variant="outline" size="sm"
                          className="flex-1 text-destructive hover:text-destructive/80"
                        >
                          Delete
                        </BloomButton>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </BloomCard>
          ))}
        </div>
      )}
    </div>
  )
}
