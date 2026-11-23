"use client"

import { useTheme } from "next-themes"
import { Toaster } from "sonner"

export function AppToaster() {
  const { resolvedTheme } = useTheme()
  return (
    <Toaster
      position="top-center"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      offset={16}
      toastOptions={{
        duration: 2200,
        classNames: {
          toast:
            "!rounded-full !border-2 !border-primary/20 !bg-card !text-foreground !font-sans !font-bold !shadow-glow !px-5 !py-3",
          description: "!text-muted-foreground !font-medium",
        },
      }}
    />
  )
}
