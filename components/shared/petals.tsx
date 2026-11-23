"use client"

import { useEffect, useState } from "react"

interface Petal {
  left: number
  delay: number
  duration: number
  size: number
  drift: number
  glyph: string
}

const GLYPHS = ["🌸", "🌷", "✿", "❀", "💮"]

/** Soft falling petals behind the content. Purely decorative. */
export function Petals({ count = 8 }: { count?: number }) {
  // generated after mount so server and client markup match
  const [petals, setPetals] = useState<Petal[]>([])

  useEffect(() => {
    setPetals(
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: -Math.random() * 20,
        duration: 16 + Math.random() * 14,
        size: 10 + Math.random() * 10,
        drift: (Math.random() - 0.5) * 120,
        glyph: GLYPHS[i % GLYPHS.length],
      })),
    )
  }, [count])

  return (
    <div aria-hidden className="petals pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute top-1/3 -right-24 h-72 w-72 rounded-full bg-secondary/15 blur-3xl" />
      <div className="absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-accent/15 blur-3xl" />
      {petals.map((p, i) => (
        <span
          key={i}
          className="absolute top-0 animate-petal opacity-0 text-primary-ink/40 select-none"
          style={
            {
              left: `${p.left}%`,
              fontSize: p.size,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              "--drift": `${p.drift}px`,
            } as React.CSSProperties
          }
        >
          {p.glyph}
        </span>
      ))}
    </div>
  )
}
