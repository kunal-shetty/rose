"use client"

import { useState, useEffect } from "react"
import { storage, type PeriodData } from "@/lib/storage"
import { BloomCard } from "../shared/bloom-card"
import { BloomButton } from "../shared/bloom-button"

export function TrackingView() {
  const [periods, setPeriods] = useState<PeriodData[]>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    const allPeriods = storage
      .getPeriods()
      .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
    setPeriods(allPeriods)
  }, [])

  const handleDelete = (id: string) => {
    storage.deletePeriod(id)
    setPeriods((prev) => prev.filter((p) => p.id !== id))
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-serif text-foreground">Period History</h1>
        <p className="text-muted-foreground">View and manage all your period logs</p>
      </div>

      {periods.length === 0 ? (
        <BloomCard className="text-center py-8">
          <p className="text-muted-foreground mb-4">No periods logged yet. Start tracking to see your history here.</p>
        </BloomCard>
      ) : (
        <div className="space-y-2">
          {periods.map((period) => (
            <BloomCard key={period.id} className="space-y-3">
              <div className="flex justify-between items-start">
                <div className="space-y-1 flex-1">
                  <p className="font-serif text-lg text-foreground">{formatDate(period.startDate)}</p>
                  {period.endDate && (
                    <p className="text-sm text-muted-foreground">
                      Ended: {formatDate(period.endDate)} (
                      {Math.ceil(
                        (new Date(period.endDate).getTime() - new Date(period.startDate).getTime()) /
                          (24 * 60 * 60 * 1000),
                      )}{" "}
                      days)
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setExpandedId(expandedId === period.id ? null : period.id)}
                  className="text-primary hover:text-primary/80 text-lg"
                >
                  {expandedId === period.id ? "−" : "+"}
                </button>
              </div>

              {expandedId === period.id && (
                <div className="space-y-3 pt-3 border-t border-border">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Flow:</span>
                    <span
                      className={`text-sm font-semibold px-3 py-1 rounded-full ${
                        period.flowLevel === "light"
                          ? "bg-primary/20 text-primary"
                          : period.flowLevel === "medium"
                            ? "bg-secondary/20 text-secondary"
                            : "bg-destructive/20 text-destructive"
                      }`}
                    >
                      {period.flowLevel.charAt(0).toUpperCase() + period.flowLevel.slice(1)}
                    </span>
                  </div>

                  {period.symptoms && period.symptoms.length > 0 && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Symptoms:</p>
                      <div className="flex flex-wrap gap-2">
                        {period.symptoms.map((symptom) => (
                          <span key={symptom} className="text-xs bg-muted text-foreground px-2 py-1 rounded-full">
                            {symptom}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {period.notes && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Notes:</p>
                      <p className="text-sm text-foreground">{period.notes}</p>
                    </div>
                  )}

                  <div className="pt-3 border-t border-border">
                    <BloomButton
                      onClick={() => handleDelete(period.id)}
                      variant="outline"
                      size="sm"
                      className="w-full text-destructive hover:text-destructive/80"
                    >
                      Delete
                    </BloomButton>
                  </div>
                </div>
              )}
            </BloomCard>
          ))}
        </div>
      )}
    </div>
  )
}
