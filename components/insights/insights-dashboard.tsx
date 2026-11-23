"use client"

import { useMemo } from "react"
import { useBloomData } from "@/hooks/use-bloom-storage"
import { getCycleContext, getCycleLengths, sortPeriodsDesc } from "@/lib/cycle"
import { MOOD_EMOJI } from "@/lib/constants"
import { diffDays, formatLong, formatShort } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { BloomCard } from "../shared/bloom-card"

type Regularity = "very regular" | "regular" | "a little irregular" | "irregular" | "learning"

const REGULARITY: Record<Regularity, { emoji: string; chip: string; text: string }> = {
  "very regular": { emoji: "🎯", chip: "bg-phase-follicular/20 text-phase-follicular-ink", text: "Your cycles are super consistent." },
  regular: { emoji: "👍", chip: "bg-phase-follicular/15 text-phase-follicular-ink", text: "Your cycles vary by just a few days." },
  "a little irregular": { emoji: "🌊", chip: "bg-phase-fertile/20 text-phase-fertile-ink", text: "Some variation — very common, especially with stress or travel." },
  irregular: { emoji: "🌀", chip: "bg-phase-period/15 text-phase-period-ink", text: "Your cycles vary quite a bit. If that's new for you, it's worth mentioning to a doctor." },
  learning: { emoji: "🌱", chip: "bg-muted text-muted-foreground", text: "Log 3+ periods and Rose will tell you how regular you are." },
}

export function InsightsDashboard() {
  const { profile, periods, cycles } = useBloomData()

  const insights = useMemo(() => {
    if (!profile || periods.length === 0) return null
    const sorted = sortPeriodsDesc(periods)
    const lengths = getCycleLengths(periods)
    const ctx = getCycleContext(profile, periods)

    const durations = sorted.filter((p) => p.endDate).map((p) => diffDays(p.startDate, p.endDate!) + 1)
    const avg = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length)
    const averageCycleLength = lengths.length ? avg(lengths) : profile.averageCycleLength
    const averagePeriodDuration = durations.length ? avg(durations) : profile.periodDuration

    let regularity: Regularity = "learning"
    if (lengths.length >= 2) {
      const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length
      const sd = Math.sqrt(lengths.reduce((s, l) => s + (l - mean) ** 2, 0) / lengths.length)
      regularity = sd <= 1.5 ? "very regular" : sd <= 3 ? "regular" : sd <= 5 ? "a little irregular" : "irregular"
    }

    // symptoms & moods from both period logs and daily check-ins
    const symptomCounts: Record<string, number> = {}
    const moodCounts: Record<string, number> = {}
    for (const p of sorted) {
      p.symptoms.forEach((s) => (symptomCounts[s] = (symptomCounts[s] || 0) + 1))
      if (p.mood) moodCounts[p.mood] = (moodCounts[p.mood] || 0) + 1
    }
    for (const c of cycles) {
      c.symptoms?.forEach((s) => (symptomCounts[s] = (symptomCounts[s] || 0) + 1))
      if (c.mood) moodCounts[c.mood] = (moodCounts[c.mood] || 0) + 1
    }
    const top = (rec: Record<string, number>, n: number) =>
      Object.entries(rec)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, n)

    // recent cycles, oldest → newest, with their start dates
    const recentCycles: Array<{ start: string; length: number }> = []
    for (let i = Math.min(sorted.length - 1, 6); i >= 1; i--) {
      const length = diffDays(sorted[i].startDate, sorted[i - 1].startDate)
      if (length >= 20 && length <= 45) recentCycles.push({ start: sorted[i].startDate, length })
    }

    return {
      ctx,
      averageCycleLength,
      averagePeriodDuration,
      regularity,
      shortest: lengths.length ? Math.min(...lengths) : null,
      longest: lengths.length ? Math.max(...lengths) : null,
      symptoms: top(symptomCounts, 5),
      moods: top(moodCounts, 4),
      total: sorted.length,
      checkins: cycles.length,
      recentCycles,
    }
  }, [profile, periods, cycles])

  if (!insights) {
    return (
      <BloomCard variant="soft" className="text-center py-10 space-y-3">
        <p className="text-5xl animate-float">🔮</p>
        <p className="font-serif text-lg font-semibold text-foreground">Your insights are still sprouting</p>
        <p className="text-sm text-muted-foreground max-w-xs mx-auto">
          Log your first period and Rose will start spotting your patterns and trends.
        </p>
      </BloomCard>
    )
  }

  const reg = REGULARITY[insights.regularity]
  const maxCycle = Math.max(...insights.recentCycles.map((c) => c.length), 1)
  const maxSymptom = Math.max(...insights.symptoms.map((s) => s.count), 1)

  return (
    <div className="space-y-4">
      {/* headline */}
      <BloomCard variant="soft" className="flex items-center gap-4">
        <span className="text-4xl animate-float">🌷</span>
        <div>
          <p className="text-xs font-bold text-muted-foreground">Next period expected</p>
          <p className="font-serif text-2xl font-semibold text-foreground">{formatLong(insights.ctx.nextPeriod)}</p>
          <p className="text-xs text-muted-foreground">
            Based on {insights.total} logged period{insights.total !== 1 ? "s" : ""}
          </p>
        </div>
      </BloomCard>

      {/* stat tiles */}
      <div className="grid grid-cols-2 gap-3">
        <StatTile value={insights.averageCycleLength} unit="days" label="Average cycle" emoji="🔄" />
        <StatTile value={insights.averagePeriodDuration} unit="days" label="Average period" emoji="🩸" />
        <StatTile value={insights.shortest ?? "—"} unit={insights.shortest ? "days" : ""} label="Shortest cycle" emoji="🐇" />
        <StatTile value={insights.longest ?? "—"} unit={insights.longest ? "days" : ""} label="Longest cycle" emoji="🐢" />
      </div>

      {/* regularity */}
      <BloomCard className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-serif text-lg font-semibold">Cycle regularity</h3>
          <span className={cn("rounded-full px-3 py-1 text-xs font-extrabold capitalize", reg.chip)}>
            {reg.emoji} {insights.regularity === "learning" ? "Still learning" : insights.regularity}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">{reg.text}</p>
      </BloomCard>

      {/* recent cycle lengths — single series, one hue, direct labels */}
      {insights.recentCycles.length > 0 && (
        <BloomCard className="space-y-3">
          <h3 className="font-serif text-lg font-semibold">Recent cycle lengths</h3>
          <ul className="space-y-2.5">
            {insights.recentCycles.map((c) => (
              <li
                key={c.start}
                className="grid grid-cols-[3.5rem_1fr_3.5rem] items-center gap-3"
                title={`Cycle starting ${formatShort(c.start)}: ${c.length} days`}
              >
                <span className="text-xs font-bold text-muted-foreground">{formatShort(c.start)}</span>
                <span className="h-3 rounded-full bg-muted overflow-hidden">
                  <span
                    className="block h-full rounded-full bg-primary transition-[width] duration-700"
                    style={{ width: `${(c.length / maxCycle) * 100}%` }}
                  />
                </span>
                <span className="text-xs font-extrabold text-foreground text-right">{c.length} days</span>
              </li>
            ))}
          </ul>
        </BloomCard>
      )}

      {insights.symptoms.length > 0 && (
        <BloomCard className="space-y-3">
          <h3 className="font-serif text-lg font-semibold">Most common symptoms</h3>
          <ul className="space-y-2.5">
            {insights.symptoms.map(({ name, count }) => (
              <li
                key={name}
                className="grid grid-cols-[7rem_1fr_2rem] items-center gap-3"
                title={`${name}: logged ${count} time${count !== 1 ? "s" : ""}`}
              >
                <span className="text-sm font-semibold text-foreground truncate">{name}</span>
                <span className="h-3 rounded-full bg-muted overflow-hidden">
                  <span
                    className="block h-full rounded-full bg-secondary transition-[width] duration-700"
                    style={{ width: `${(count / maxSymptom) * 100}%` }}
                  />
                </span>
                <span className="text-xs font-extrabold text-foreground text-right">{count}×</span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-muted-foreground">From period logs and daily check-ins</p>
        </BloomCard>
      )}

      {insights.moods.length > 0 && (
        <BloomCard className="space-y-3">
          <h3 className="font-serif text-lg font-semibold">Mood vibes</h3>
          <div className="grid grid-cols-2 gap-2">
            {insights.moods.map(({ name, count }) => (
              <div key={name} className="flex items-center gap-2 rounded-2xl bg-muted/60 px-3 py-2.5">
                <span className="text-2xl">{MOOD_EMOJI[name] || "•"}</span>
                <span className="text-sm font-bold text-foreground">{name}</span>
                <span className="ml-auto text-xs font-bold text-muted-foreground">{count}×</span>
              </div>
            ))}
          </div>
        </BloomCard>
      )}

      <p className="text-center text-[11px] text-muted-foreground px-6">
        Rose's predictions are estimates, not medical advice — and shouldn't be used as contraception 💗
      </p>
    </div>
  )
}

function StatTile({ value, unit, label, emoji }: { value: number | string; unit: string; label: string; emoji: string }) {
  return (
    <BloomCard className="p-4">
      <span className="text-xl">{emoji}</span>
      <p className="mt-1 font-serif text-3xl font-semibold text-foreground leading-none">
        {value}
        {unit && <span className="ml-1 font-sans text-xs font-bold text-muted-foreground">{unit}</span>}
      </p>
      <p className="mt-1 text-xs font-bold text-muted-foreground">{label}</p>
    </BloomCard>
  )
}
