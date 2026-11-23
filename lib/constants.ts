import type { PeriodData } from "./storage"

export const MOODS = [
  { name: "Happy", emoji: "😊" },
  { name: "Calm", emoji: "😌" },
  { name: "Good", emoji: "🙂" },
  { name: "Tired", emoji: "😴" },
  { name: "Irritable", emoji: "😤" },
  { name: "Sad", emoji: "😢" },
  { name: "Anxious", emoji: "😰" },
  { name: "Energized", emoji: "⚡" },
] as const

export const MOOD_EMOJI: Record<string, string> = Object.fromEntries(MOODS.map((m) => [m.name, m.emoji]))

export const SYMPTOMS = [
  "Cramps",
  "Headache",
  "Fatigue",
  "Bloating",
  "Mood swings",
  "Backache",
  "Acne",
  "Tender breasts",
] as const

export const FLOW_LEVELS: Array<{ id: PeriodData["flowLevel"]; label: string; drops: number }> = [
  { id: "light", label: "Light", drops: 1 },
  { id: "medium", label: "Medium", drops: 2 },
  { id: "heavy", label: "Heavy", drops: 3 },
]

export type Phase = "period" | "follicular" | "fertile" | "ovulation" | "luteal"

export const PHASES: Record<
  Phase,
  {
    label: string
    emoji: string
    blurb: string
    /** chip / badge style */
    chip: string
    /** stroke colour for the cycle ring */
    ring: string
    /** calendar cell tint for predicted days */
    cell: string
    /** solid dot used in legends */
    dot: string
  }
> = {
  period: {
    label: "Period",
    emoji: "🌷",
    blurb: "Be extra gentle with yourself today — rest is productive too.",
    chip: "bg-phase-period/15 text-phase-period-ink",
    ring: "var(--phase-period)",
    cell: "bg-phase-period/15 text-phase-period-ink",
    dot: "bg-phase-period",
  },
  follicular: {
    label: "Follicular",
    emoji: "🌱",
    blurb: "Energy is on the rise. A lovely time to start fresh things.",
    chip: "bg-phase-follicular/20 text-phase-follicular-ink",
    ring: "var(--phase-follicular)",
    cell: "bg-phase-follicular/12 text-foreground",
    dot: "bg-phase-follicular",
  },
  fertile: {
    label: "Fertile window",
    emoji: "🌸",
    blurb: "Fertile window — higher chance of pregnancy these days.",
    chip: "bg-phase-fertile/25 text-phase-fertile-ink",
    ring: "var(--phase-fertile)",
    cell: "bg-phase-fertile/20 text-phase-fertile-ink",
    dot: "bg-phase-fertile",
  },
  ovulation: {
    label: "Ovulation",
    emoji: "✨",
    blurb: "Ovulation day — peak fertility, and you might feel extra glowy.",
    chip: "bg-phase-ovulation/25 text-phase-ovulation-ink",
    ring: "var(--phase-ovulation)",
    cell: "bg-phase-ovulation/30 text-phase-ovulation-ink",
    dot: "bg-phase-ovulation",
  },
  luteal: {
    label: "Luteal",
    emoji: "🌙",
    blurb: "Winding down. Cosy evenings and snacks are highly encouraged.",
    chip: "bg-phase-luteal/20 text-phase-luteal-ink",
    ring: "var(--phase-luteal)",
    cell: "bg-phase-luteal/10 text-foreground",
    dot: "bg-phase-luteal",
  },
}

export interface WellnessTip {
  title: string
  description: string
  icon: string
  phases: Phase[] | "any"
}

export const TIPS: WellnessTip[] = [
  {
    title: "Stay Hydrated",
    description: "Your body is basically a dramatic houseplant right now. Water it and it will complain less.",
    icon: "🧃",
    phases: ["period", "luteal"],
  },
  {
    title: "Move a Little",
    description: "No marathons today. A slow walk or lazy stretch counts — and your cramps will respect that.",
    icon: "🚶‍♀️",
    phases: ["period"],
  },
  {
    title: "Iron-Rich Foods",
    description: "Iron-rich food = more energy. Yes, eating properly is technically self-care and not just surviving.",
    icon: "🍲",
    phases: ["period"],
  },
  {
    title: "Prioritise Sleep",
    description: "Your only task right now is to sleep, rest, and ignore anyone who says 'just wake up early.'",
    icon: "🛌",
    phases: ["period", "luteal"],
  },
  {
    title: "Breathe Deep",
    description: "Deep breaths in, dramatic thoughts out. The world is not ending. Probably.",
    icon: "💭",
    phases: "any",
  },
  {
    title: "Try Something New",
    description: "Rising energy and focus make this a great time to start that thing you keep postponing.",
    icon: "🌱",
    phases: ["follicular"],
  },
  {
    title: "Fertile Window",
    description: "Your energy tends to peak now. Great time to tackle big projects or try something new.",
    icon: "🌸",
    phases: ["fertile"],
  },
  {
    title: "Ovulation Boost",
    description: "You may feel more social and confident today. Lean into it — it's real, not imaginary.",
    icon: "✨",
    phases: ["ovulation", "fertile"],
  },
  {
    title: "Luteal Self-Care",
    description: "Mood dips are normal in the second half of your cycle. Reduce stress and be kind to yourself.",
    icon: "🫶",
    phases: ["luteal"],
  },
  {
    title: "Get Moving",
    description: "Your body is ready for a workout that makes you sweat. Dance in your room — it counts.",
    icon: "💃",
    phases: ["follicular", "ovulation"],
  },
]

export const AFFIRMATIONS = [
  "You're doing better than you think 💕",
  "Your body is wise and wonderful 🌸",
  "Rest is not a reward — it's a right ☁️",
  "Soft days are still good days 🌷",
  "Be the friend to yourself you are to others 🫶",
  "Little steps still move you forward 🐾",
  "You deserve all the cosy things today 🧸",
  "Listen to your body — it's on your side ✨",
]
