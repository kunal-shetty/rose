"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react"
import type React from "react"
import { BloomButton } from "./bloom-button"

interface ConfirmOptions {
  title: string
  message?: string
  emoji?: string
  confirmText?: string
  cancelText?: string
  destructive?: boolean
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>

const ConfirmContext = createContext<ConfirmFn | null>(null)

/** Cute replacement for window.confirm. */
export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext)
  if (!ctx) throw new Error("useConfirm must be used inside <ConfirmProvider>")
  return ctx
}

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null)
  const resolver = useRef<((value: boolean) => void) | null>(null)
  const confirmBtn = useRef<HTMLButtonElement>(null)

  const confirm = useCallback<ConfirmFn>((opts) => {
    setOptions(opts)
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve
    })
  }, [])

  const close = useCallback((value: boolean) => {
    resolver.current?.(value)
    resolver.current = null
    setOptions(null)
  }, [])

  useEffect(() => {
    if (!options) return
    confirmBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [options, close])

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {options && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-foreground/30 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => close(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            className="w-full max-w-sm rounded-[2rem] bg-card border border-border p-6 text-center space-y-4 shadow-glow animate-in slide-in-from-bottom-6 zoom-in-95 duration-300 mb-[env(safe-area-inset-bottom)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-5xl animate-float">{options.emoji ?? (options.destructive ? "🥺" : "🌸")}</div>
            <div className="space-y-1.5">
              <h2 id="confirm-title" className="font-serif text-xl font-semibold text-foreground">
                {options.title}
              </h2>
              {options.message && <p className="text-sm text-muted-foreground leading-relaxed">{options.message}</p>}
            </div>
            <div className="flex gap-2 pt-1">
              <BloomButton variant="outline" className="flex-1" onClick={() => close(false)}>
                {options.cancelText ?? "Cancel"}
              </BloomButton>
              <BloomButton
                ref={confirmBtn}
                variant={options.destructive ? "danger" : "primary"}
                className="flex-1"
                onClick={() => close(true)}
              >
                {options.confirmText ?? "Yes"}
              </BloomButton>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  )
}
