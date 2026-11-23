"use client"

import { useCallback, useState } from "react"

const HEARTS = ["💖", "💕", "🌸", "💗", "✨", "💞"]

interface Burst {
  id: number
  hearts: Array<{ glyph: string; drift: number; spin: number; delay: number }>
}

/**
 * Little hearts floating up from a spot — call `celebrate()` after a save.
 * Render `{burst}` inside a `relative` container.
 */
export function useHeartBurst() {
  const [bursts, setBursts] = useState<Burst[]>([])

  const celebrate = useCallback(() => {
    const id = Date.now() + Math.random()
    const hearts = Array.from({ length: 6 }, (_, i) => ({
      glyph: HEARTS[i % HEARTS.length],
      drift: (Math.random() - 0.5) * 140,
      spin: (Math.random() - 0.5) * 60,
      delay: Math.random() * 0.15,
    }))
    setBursts((b) => [...b, { id, hearts }])
    setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1400)
  }, [])

  const burst = (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-6 h-0 z-20">
      {bursts.map((b) =>
        b.hearts.map((h, i) => (
          <span
            key={`${b.id}-${i}`}
            className="absolute left-1/2 text-xl animate-heart-rise opacity-0"
            style={
              {
                animationDelay: `${h.delay}s`,
                "--drift": `${h.drift}px`,
                "--spin": `${h.spin}deg`,
              } as React.CSSProperties
            }
          >
            {h.glyph}
          </span>
        )),
      )}
    </div>
  )

  return { celebrate, burst }
}
