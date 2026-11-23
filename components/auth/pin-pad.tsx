"use client"

import { useEffect } from "react"
import { Delete } from "lucide-react"
import { cn } from "@/lib/utils"

interface PinPadProps {
  value: string
  onChange: (value: string) => void
  /** called once 4 digits are entered */
  onComplete?: (value: string) => void
  length?: number
  error?: boolean
  /** listen to the physical keyboard too */
  captureKeyboard?: boolean
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"]

export function PinPad({ value, onChange, onComplete, length = 4, error, captureKeyboard = true }: PinPadProps) {
  const press = (key: string) => {
    if (key === "del") return onChange(value.slice(0, -1))
    if (!/^\d$/.test(key) || value.length >= length) return
    const next = value + key
    onChange(next)
    if (next.length === length) onComplete?.(next)
  }

  useEffect(() => {
    if (!captureKeyboard) return
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (/^\d$/.test(e.key)) press(e.key)
      else if (e.key === "Backspace") press("del")
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  return (
    <div className="space-y-7">
      <div className={cn("flex justify-center gap-4", error && "animate-shake")} aria-live="polite">
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-4 w-4 rounded-full border-2 transition-all duration-200",
              error
                ? "border-destructive bg-destructive/70"
                : i < value.length
                  ? "border-primary bg-primary scale-110"
                  : "border-primary-ink/40 bg-transparent",
            )}
          />
        ))}
        <span className="sr-only">
          {value.length} of {length} digits entered
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-[17rem] mx-auto">
        {KEYS.map((key, i) =>
          key === "" ? (
            <span key={i} />
          ) : (
            <button
              key={i}
              type="button"
              onClick={() => press(key)}
              aria-label={key === "del" ? "Delete digit" : key}
              className={cn(
                "aspect-square rounded-full text-2xl font-bold transition-all duration-150 active:scale-90 flex items-center justify-center",
                key === "del"
                  ? "text-muted-foreground hover:bg-muted"
                  : "bg-card border-2 border-border text-foreground shadow-sm hover:border-primary/40 hover:bg-primary-soft/50 active:bg-primary active:text-primary-foreground",
              )}
            >
              {key === "del" ? <Delete className="h-6 w-6" /> : key}
            </button>
          ),
        )}
      </div>
    </div>
  )
}
