"use client"

import { BloomCard } from "../shared/bloom-card"

interface WellnessTip {
  title: string
  description: string
  icon: string
  color: string
}

export function WellnessTips() {
  const tips: WellnessTip[] = [
  {
    title: "Water, Please",
    description: "Your body is basically a dramatic houseplant right now. Water it and it will complain less.",
    icon: "🧃",
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "Move a Little",
    description: "No marathons today. A slow walk or lazy stretch counts and your cramps will respect that.",
    icon: "🚶‍♀️",
    color: "bg-green-100 text-green-700",
  },
  {
    title: "Feed the Beast",
    description: "Iron-rich food = more energy. Yes, eating properly is technically self-care and not just surviving.",
    icon: "🍲",
    color: "bg-orange-100 text-orange-700",
  },
  {
    title: "Sleep Like It’s Your Job",
    description: "Your only task right now is to sleep, rest, and ignore anyone who says ‘just wake up early.’",
    icon: "🛌",
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "Overthinking Break",
    description: "Deep breaths in, dramatic thoughts out. The world is not ending. Probably.",
    icon: "💭",
color: "bg-white/60 text-pink-800"
  },
  
]


  return (
    <div className="space-y-3 w-full">
      <h2 className="text-lg sm:text-xl font-serif text-foreground">Wellness suggestions</h2>
      <div className="grid grid-cols-2 sm:grid-cols-2 gap-3">
        {tips.map((tip, idx) => (
          <BloomCard key={idx} variant="secondary" className="hover:shadow-md transition-shadow">
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <span className={`text-2xl ${tip.color} px-2 py-1 rounded-lg`}>{tip.icon}</span>
              </div>
              <h3 className="font-semibold text-sm sm:text-base text-foreground">{tip.title}</h3>
              <p className="text-xs sm:text-sm text-muted-foreground line-clamp-3">{tip.description}</p>
            </div>
          </BloomCard>
        ))}
      </div>
    </div>
  )
}
