"use client"

import { useState } from "react"
import { ChevronDown, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { useBloomData } from "@/hooks/use-bloom-storage"
import { storage, type PeriodData } from "@/lib/storage"
import { FLOW_LEVELS, MOOD_EMOJI, MOODS, SYMPTOMS } from "@/lib/constants"
import { sortPeriodsDesc } from "@/lib/cycle"
import { diffDays, formatMedium, todayISO } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { BloomCard } from "../shared/bloom-card"
import { BloomButton } from "../shared/bloom-button"
import { Chip } from "../shared/chip"
import { DateField, fieldClass } from "../shared/date-field"
import { useConfirm } from "../shared/confirm-dialog"

const FLOW_CHIP: Record<PeriodData["flowLevel"], string> = {
  light: "bg-phase-period/10 text-phase-period-ink",
  medium: "bg-phase-period/20 text-phase-period-ink",
  heavy: "bg-phase-period/35 text-phase-period-ink",
}

export function TrackingView() {
  const { periods: rawPeriods } = useBloomData()
  const periods = sortPeriodsDesc(rawPeriods)
  const confirm = useConfirm()
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<Partial<PeriodData>>({})

  const handleDelete = async (period: PeriodData) => {
    const ok = await confirm({
      title: "Delete this period?",
      message: `The log from ${formatMedium(period.startDate)} will be removed. This can't be undone.`,
      confirmText: "Delete",
      destructive: true,
    })
    if (!ok) return
    storage.deletePeriod(period.id)
    setExpandedId(null)
    toast("Period log deleted 🗑️")
  }

  const handleEdit = (period: PeriodData) => {
    setEditingId(period.id)
    setEditForm({ ...period })
    setExpandedId(period.id)
  }

  const editInvalid = !editForm.startDate || (!!editForm.endDate && editForm.endDate < editForm.startDate)

  const handleSaveEdit = () => {
    if (!editingId || editInvalid) return
    storage.savePeriod({
      ...(editForm as PeriodData),
      endDate: editForm.endDate || undefined,
      notes: editForm.notes?.trim() || undefined,
      symptoms: editForm.symptoms ?? [],
    })
    setEditingId(null)
    setEditForm({})
    toast.success("Changes saved 💕")
  }

  const toggleSymptom = (symptom: string) => {
    const current = editForm.symptoms || []
    setEditForm({
      ...editForm,
      symptoms: current.includes(symptom) ? current.filter((s) => s !== symptom) : [...current, symptom],
    })
  }

  const getDuration = (period: PeriodData) => {
    if (!period.endDate) return null
    const days = diffDays(period.startDate, period.endDate) + 1
    return `${days} day${days !== 1 ? "s" : ""}`
  }

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="font-serif text-3xl font-semibold text-foreground">History 📖</h1>
        <p className="text-sm text-muted-foreground font-medium">
          {periods.length} period{periods.length !== 1 ? "s" : ""} logged
        </p>
      </header>

      {periods.length === 0 ? (
        <BloomCard variant="soft" className="text-center py-12 space-y-2">
          <p className="text-5xl animate-float">🌱</p>
          <p className="font-serif text-lg font-semibold text-foreground">Nothing here yet</p>
          <p className="text-sm text-muted-foreground">Tap “Log a period” on Home and it'll show up here.</p>
        </BloomCard>
      ) : (
        <div className="space-y-3">
          {periods.map((period, i) => {
            const open = expandedId === period.id
            const editing = editingId === period.id
            return (
              <BloomCard
                key={period.id}
                className="animate-in fade-in slide-in-from-bottom-2 duration-300 fill-mode-both"
                style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
              >
                <button
                  type="button"
                  className="flex w-full items-center gap-3 text-left"
                  aria-expanded={open}
                  onClick={() => {
                    if (editing) return
                    setExpandedId(open ? null : period.id)
                  }}
                >
                  <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-phase-period/15 text-phase-period-ink">
                    <span className="text-[10px] font-extrabold uppercase leading-none">
                      {formatMedium(period.startDate).split(" ")[0]}
                    </span>
                    <span className="font-serif text-lg font-semibold leading-none">{period.startDate.slice(8).replace(/^0/, "")}</span>
                  </span>
                  <span className="flex-1 min-w-0 space-y-1">
                    <span className="block font-bold text-foreground">{formatMedium(period.startDate)}</span>
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", FLOW_CHIP[period.flowLevel])}>
                        {FLOW_LEVELS.find((f) => f.id === period.flowLevel)?.label}
                      </span>
                      {getDuration(period) ? (
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
                          {getDuration(period)}
                        </span>
                      ) : (
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
                          no end date
                        </span>
                      )}
                      {period.mood && (
                        <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-bold text-primary-ink">
                          {MOOD_EMOJI[period.mood]} {period.mood}
                        </span>
                      )}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn("h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300", open && "rotate-180")}
                  />
                </button>

                {open && (
                  <div className="mt-4 border-t border-border pt-4 animate-in fade-in duration-200">
                    {editing ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <DateField
                            id={`edit-start-${period.id}`}
                            label="Started"
                            value={editForm.startDate || ""}
                            max={todayISO()}
                            onChange={(v) => setEditForm({ ...editForm, startDate: v })}
                          />
                          <DateField
                            id={`edit-end-${period.id}`}
                            label="Ended"
                            value={editForm.endDate || ""}
                            min={editForm.startDate}
                            max={todayISO()}
                            onChange={(v) => setEditForm({ ...editForm, endDate: v })}
                          />
                        </div>
                        {editInvalid && editForm.startDate && (
                          <p className="text-xs font-bold text-destructive -mt-2">The end date can't be before the start 🙈</p>
                        )}

                        <div>
                          <p className="text-sm font-bold text-foreground mb-2">Flow</p>
                          <div className="grid grid-cols-3 gap-2">
                            {FLOW_LEVELS.map((l) => (
                              <Chip key={l.id} selected={editForm.flowLevel === l.id} onClick={() => setEditForm({ ...editForm, flowLevel: l.id })}>
                                {l.label}
                              </Chip>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-sm font-bold text-foreground mb-2">Mood</p>
                          <div className="grid grid-cols-4 gap-2">
                            {MOODS.map((m) => (
                              <Chip
                                key={m.name}
                                selected={editForm.mood === m.name}
                                onClick={() => setEditForm({ ...editForm, mood: editForm.mood === m.name ? undefined : m.name })}
                                className="flex flex-col items-center gap-0.5 px-1 py-2"
                              >
                                <span className="text-lg">{m.emoji}</span>
                                <span className="text-[10px]">{m.name}</span>
                              </Chip>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-sm font-bold text-foreground mb-2">Symptoms</p>
                          <div className="flex flex-wrap gap-2">
                            {SYMPTOMS.map((s) => (
                              <Chip key={s} tone="secondary" selected={(editForm.symptoms || []).includes(s)} onClick={() => toggleSymptom(s)}>
                                {(editForm.symptoms || []).includes(s) ? "✓ " : ""}
                                {s}
                              </Chip>
                            ))}
                          </div>
                        </div>

                        <label className="block space-y-1.5">
                          <span className="text-sm font-bold text-foreground">Notes</span>
                          <textarea
                            value={editForm.notes || ""}
                            onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                            rows={2}
                            className={`${fieldClass} resize-none text-sm`}
                          />
                        </label>

                        <div className="flex gap-2">
                          <BloomButton
                            onClick={() => {
                              setEditingId(null)
                              setEditForm({})
                            }}
                            variant="outline"
                            size="sm"
                            className="flex-1"
                          >
                            Cancel
                          </BloomButton>
                          <BloomButton onClick={handleSaveEdit} disabled={editInvalid} size="sm" className="flex-1">
                            Save changes
                          </BloomButton>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {period.endDate && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground font-semibold">Ended</span>
                            <span className="font-bold text-foreground">{formatMedium(period.endDate)}</span>
                          </div>
                        )}

                        {period.symptoms.length > 0 && (
                          <div>
                            <p className="text-xs font-bold text-muted-foreground mb-1.5">Symptoms</p>
                            <div className="flex flex-wrap gap-1.5">
                              {period.symptoms.map((s) => (
                                <span key={s} className="rounded-full bg-secondary/20 px-2.5 py-1 text-xs font-bold text-foreground">
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {period.notes && (
                          <div className="rounded-2xl bg-muted/60 px-3 py-2">
                            <p className="text-xs font-bold text-muted-foreground mb-0.5">Notes 📝</p>
                            <p className="text-sm text-foreground whitespace-pre-wrap">{period.notes}</p>
                          </div>
                        )}

                        <div className="flex gap-2 pt-1">
                          <BloomButton onClick={() => handleEdit(period)} variant="soft" size="sm" className="flex-1">
                            <Pencil className="h-4 w-4" /> Edit
                          </BloomButton>
                          <BloomButton onClick={() => handleDelete(period)} variant="danger" size="sm" className="flex-1">
                            <Trash2 className="h-4 w-4" /> Delete
                          </BloomButton>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </BloomCard>
            )
          })}
        </div>
      )}
    </div>
  )
}
