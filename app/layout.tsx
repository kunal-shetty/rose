import type React from "react"
import type { Metadata, Viewport } from "next"
import { Fraunces, Nunito } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { AppToaster } from "@/components/shared/app-toaster"
import "./globals.css"

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap" })
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["SOFT", "WONK", "opsz"],
})

export const metadata: Metadata = {
  title: "Rose",
  description: "A warm, personal period tracker designed with love",
  icons: {
    icon: [
      { url: "/icon-light-32x32.png", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark-32x32.png", media: "(prefers-color-scheme: dark)" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fff8ea" },
    { media: "(prefers-color-scheme: dark)", color: "#1d1420" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${nunito.variable} ${fraunces.variable}`}>
      <body className="font-sans antialiased">
        {/* Light by default so existing users see no surprise change; dark & system are opt-in in Settings. */}
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          {children}
          <AppToaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
