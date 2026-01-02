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
      title: "Stay Hydrated",
      description: "Drink plenty of water to reduce bloating and support your body during your cycle.",
      icon: "💧",
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Light Exercise",
      description: "Gentle walks or yoga can help ease cramps and improve your mood naturally.",
      icon: "🧘",
      color: "bg-green-100 text-green-700",
    },
    {
      title: "Nutrition Tips",
      description: "Iron-rich foods like spinach and beans can help combat fatigue during your period.",
      icon: "🥗",
      color: "bg-orange-100 text-orange-700",
    },
    {
      title: "Sleep Well",
      description: "Aim for 7-9 hours of quality sleep to help your body recover and manage hormones.",
      icon: "😴",
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Manage Stress",
      description: "Practice meditation or breathing exercises to reduce stress and anxiety.",
      icon: "🧠",
      color: "bg-pink-100 text-pink-700",
    },
    {
      title: "Self-Care",
      description: "Take time to relax and do things that make you feel good and comfortable.",
      icon: "🛁",
      color: "bg-rose-100 text-rose-700",
    },
  ]

  return (
    <div className="space-y-3 w-full">
      <h2 className="text-lg sm:text-xl font-serif text-foreground">Wellness suggestions</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
