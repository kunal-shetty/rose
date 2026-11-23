"use client"

import { useMemo } from "react"
import { toast } from "sonner"
import { useBloomData } from "@/hooks/use-bloom-storage"
import { getCycleContext } from "@/lib/cycle"
import { addDays, formatShort } from "@/lib/dates"
import { PHASES } from "@/lib/constants"
import { storage } from "@/lib/storage"
import { cn } from "@/lib/utils"
import { BloomCard } from "../shared/bloom-card"
import { BloomButton } from "../shared/bloom-button"

const R = 84
const CIRC = 2 * Math.PI * R

/** The big cycle ring at the top of Home. */
export function CycleStats() {
  const { profile, periods } = useBloomData()
  const ctx = useMemo(() => (profile ? getCycleContext(profile, periods) : null), [profile, periods])
  if (!profile || !ctx) return null

  const phase = PHASES[ctx.phase]
  const progress = Math.min(ctx.dayInCycle / ctx.cycleLength, 1)

  // show upcoming dates rather than ones that already passed
  const upcoming = (date: string) => (date < ctx.today ? addDays(date, ctx.cycleLength) : date)
  const ovulation = upcoming(ctx.ovulationDate)
  const fertileStart = ctx.fertileEnd < ctx.today ? addDays(ctx.fertileStart, ctx.cycleLength) : ctx.fertileStart
  const fertileEnd = ctx.fertileEnd < ctx.today ? addDays(ctx.fertileEnd, ctx.cycleLength) : ctx.fertileEnd

  let headline: string
  let sub: string
  if (ctx.periodDay) {
    headline = `Period day ${ctx.periodDay}`
    sub = phase.blurb
  } else if (ctx.isLate) {
    headline = `${ctx.daysLate} day${ctx.daysLate === 1 ? "" : "s"} late`
    sub = "Cycles vary a little and that's okay. Log it when it arrives 💗"
  } else if (ctx.daysUntilNext === 0) {
    headline = "Period expected today"
    sub = "Keep your cosy kit handy 🎒"
  } else {
    headline = `${ctx.daysUntilNext} day${ctx.daysUntilNext === 1 ? "" : "s"} to go`
    sub = phase.blurb
  }

  const endPeriod = () => {
    if (!ctx.ongoingPeriod) return
    storage.savePeriod({ ...ctx.ongoingPeriod, endDate: ctx.today })
    toast.success("Period marked as ended 🌷", { description: "Hope you feel lighter today!" })
  }

  return (
    <BloomCard variant="glass" className="relative overflow-hidden p-5 sm:p-6">
      <div className="flex flex-col items-center text-center gap-4">
        {/* ring */}
        <div className="relative h-52 w-52">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 200 200" aria-hidden>
            <defs>
              <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={phase.ring} />
                <stop offset="100%" stopColor="var(--primary)" />
              </linearGradient>
            </defs>
            <circle cx="100" cy="100" r={R} fill="none" stroke="var(--muted)" strokeWidth="14" />
            <circle
              cx="100"
              cy="100"
              r={R}
              fill="none"
              stroke="url(#ringGradient)"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={CIRC * (1 - progress)}
              style={{ transition: "stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl animate-float" aria-hidden>
              {phase.emoji}
            </span>
            <span className="font-serif text-4xl font-semibold text-foreground leading-none mt-1">
              Day {ctx.dayInCycle}
            </span>
            <span className="text-xs font-semibold text-muted-foreground mt-1">of a {ctx.cycleLength}-day cycle</span>
          </div>
        </div>

        <div className="space-y-2">
          <span className={cn("inline-block rounded-full px-3 py-1 text-xs font-extrabold", phase.chip)}>
            {phase.emoji} {phase.label} phase
          </span>
          <h2 className="font-serif text-2xl font-semibold text-foreground">{headline}</h2>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed">{sub}</p>
        </div>

        {ctx.ongoingPeriod && (
          <BloomButton variant="soft" size="sm" onClick={endPeriod}>
            🌤️ My period ended today
          </BloomButton>
        )}

        <div className="grid w-full grid-cols-3 gap-2 pt-1">
          <MiniStat label="Next period" value={formatShort(ctx.nextPeriod)} dot="bg-phase-period" />
          <MiniStat label="Ovulation" value={formatShort(ovulation)} dot="bg-phase-ovulation" />
          <MiniStat
            label="Fertile"
            value={`${formatShort(fertileStart)} – ${
              fertileStart.slice(0, 7) === fertileEnd.slice(0, 7) ? Number(fertileEnd.slice(8)) : formatShort(fertileEnd)
            }`}
            dot="bg-phase-fertile"
          />
        </div>

        {ctx.isProjected && (
          <p className="text-xs text-muted-foreground bg-muted/60 rounded-2xl px-3 py-2">
            It's been a while since your last log, so these are estimates. Log your latest period to sharpen them 🎯
          </p>
        )}
      </div>
    </BloomCard>
  )
}

function MiniStat({ label, value, dot }: { label: string; value: string; dot: string }) {
  return (
    <div className="rounded-2xl bg-muted/60 px-2 py-2.5">
      <div className="flex items-center justify-center gap-1.5">
        <span className={cn("h-2 w-2 rounded-full", dot)} />
        <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{label}</span>
      </div>
      <p className="mt-0.5 text-sm font-extrabold text-foreground">{value}</p>
    </div>
  )
}
