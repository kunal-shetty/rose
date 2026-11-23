"use client"

import { useEffect, useRef, useState } from "react"
import { useTheme } from "next-themes"
import { Bell, ClipboardPaste, Copy, Download, Lock, Monitor, Moon, Sun, Upload } from "lucide-react"
import { toast } from "sonner"
import { useBloomData } from "@/hooks/use-bloom-storage"
import { storage, type UserProfile } from "@/lib/storage"
import { disableNativeReminder, enableNativeReminder, hasAndroidBridge } from "@/lib/android"
import { formatMedium, todayISO } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { BloomCard } from "../shared/bloom-card"
import { BloomButton } from "../shared/bloom-button"
import { DateField, fieldClass } from "../shared/date-field"
import { Stepper } from "../shared/stepper"
import { useConfirm } from "../shared/confirm-dialog"
import { PinPad } from "../auth/pin-pad"

export function SettingsView() {
  const { profile, settings } = useBloomData()
  const confirm = useConfirm()

  return (
    <div className="space-y-7">
      <header className="space-y-1">
        <h1 className="font-serif text-3xl font-semibold text-foreground">Settings ⚙️</h1>
        <p className="text-sm text-muted-foreground font-medium">Make Rose feel like yours</p>
      </header>

      {profile && <ProfileSection profile={profile} />}
      <AppearanceSection />
      <RemindersSection remindersEnabled={settings.remindersEnabled} reminderTime={settings.reminderTime} />
      <PinSection />
      <BackupSection />

      <BloomCard variant="secondary" className="flex gap-3">
        <span className="text-2xl">🔒</span>
        <div className="space-y-1">
          <p className="text-sm font-bold text-foreground">Your privacy matters</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            All your data is stored only on your device. Nothing is ever sent to a server. You have complete control.
          </p>
        </div>
      </BloomCard>

      <Section title="Danger zone" titleClass="text-destructive">
        <BloomCard className="space-y-2 border-destructive/25">
          <BloomButton
            variant="danger"
            className="w-full"
            onClick={async () => {
              const ok = await confirm({
                title: "Delete everything?",
                message:
                  "All your period logs, check-ins and settings will be permanently deleted from this device. Maybe save a backup first?",
                confirmText: "Delete all",
                destructive: true,
              })
              if (!ok) return
              disableNativeReminder()
              storage.clearAll()
            }}
          >
            Delete all data
          </BloomButton>
          <p className="text-xs text-muted-foreground text-center">This can't be undone.</p>
        </BloomCard>
      </Section>

      <p className="text-center text-xs font-semibold text-muted-foreground pb-2">Rose • Made with care for your wellness 🌸</p>
    </div>
  )
}

function Section({ title, titleClass, children }: { title: string; titleClass?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className={cn("font-serif text-xl font-semibold text-foreground", titleClass)}>{title}</h2>
      {children}
    </section>
  )
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-8 w-14 shrink-0 rounded-full transition-colors duration-300",
        checked ? "bg-primary" : "bg-muted ring-2 ring-inset ring-border",
      )}
    >
      <span
        className={cn(
          "absolute top-1 left-1 h-6 w-6 rounded-full bg-white shadow-md transition-transform duration-300 flex items-center justify-center text-xs",
          checked && "translate-x-6",
        )}
      >
        {checked ? "💗" : ""}
      </span>
    </button>
  )
}

// ---------------- Profile ----------------

function ProfileSection({ profile }: { profile: UserProfile }) {
  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState(profile)

  useEffect(() => {
    if (!editMode) setFormData(profile)
  }, [profile, editMode])

  const save = () => {
    storage.saveProfile({ ...profile, ...formData, name: formData.name.trim() || "You" })
    setEditMode(false)
    toast.success("Profile updated 💕")
  }

  return (
    <Section title="Your profile">
      {!editMode ? (
        <BloomCard className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Name", value: profile.name && profile.name !== "You" ? profile.name : "Anonymous", emoji: "💁‍♀️" },
              { label: "Last period", value: formatMedium(profile.lastPeriodStart), emoji: "🌷" },
              { label: "Cycle length", value: `${profile.averageCycleLength} days`, emoji: "🔄" },
              { label: "Period length", value: `${profile.periodDuration} days`, emoji: "🩸" },
            ].map((r) => (
              <div key={r.label} className="rounded-2xl bg-muted/60 px-3 py-2.5">
                <p className="text-[11px] font-bold text-muted-foreground">
                  {r.emoji} {r.label}
                </p>
                <p className="text-sm font-extrabold text-foreground truncate">{r.value}</p>
              </div>
            ))}
          </div>
          <BloomButton onClick={() => setEditMode(true)} variant="soft" size="sm" className="w-full">
            Edit profile
          </BloomButton>
        </BloomCard>
      ) : (
        <BloomCard className="space-y-5">
          <label className="block space-y-1.5">
            <span className="text-sm font-bold text-foreground">Name</span>
            <input
              type="text"
              maxLength={40}
              value={formData.name === "You" ? "" : formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Your name"
              className={fieldClass}
            />
          </label>

          <div className="space-y-1">
            <DateField
              id="settings-last-period"
              label="Last period start"
              value={formData.lastPeriodStart}
              max={todayISO()}
              onChange={(v) => setFormData({ ...formData, lastPeriodStart: v })}
            />
            <p className="text-xs text-muted-foreground px-1">Updates automatically whenever you log a period.</p>
          </div>

          <Stepper
            label="Usual cycle length"
            value={formData.averageCycleLength}
            min={20}
            max={45}
            onChange={(v) => setFormData({ ...formData, averageCycleLength: v })}
            hint="Once you've logged a few periods, Rose uses your real average instead."
          />
          <Stepper
            label="Period usually lasts"
            value={formData.periodDuration}
            min={2}
            max={10}
            onChange={(v) => setFormData({ ...formData, periodDuration: v })}
          />

          <div className="flex gap-2">
            <BloomButton onClick={() => setEditMode(false)} variant="outline" className="flex-1">
              Cancel
            </BloomButton>
            <BloomButton onClick={save} disabled={!formData.lastPeriodStart} className="flex-1">
              Save
            </BloomButton>
          </div>
        </BloomCard>
      )}
    </Section>
  )
}

// ---------------- Appearance ----------------

function AppearanceSection() {
  const { theme, setTheme } = useTheme()
  const options = [
    { id: "light", label: "Light", Icon: Sun },
    { id: "dark", label: "Dark", Icon: Moon },
    { id: "system", label: "Auto", Icon: Monitor },
  ]
  return (
    <Section title="Appearance">
      <BloomCard className="p-2">
        <div className="grid grid-cols-3 gap-1" role="radiogroup" aria-label="Theme">
          {options.map(({ id, label, Icon }) => {
            const active = (theme ?? "light") === id
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTheme(id)}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold transition-all duration-200 active:scale-95",
                  active ? "bg-primary text-primary-foreground shadow-glow" : "text-muted-foreground hover:bg-muted",
                )}
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            )
          })}
        </div>
      </BloomCard>
    </Section>
  )
}

// ---------------- Reminders ----------------

function RemindersSection({ remindersEnabled, reminderTime }: { remindersEnabled: boolean; reminderTime?: string }) {
  const savedTime = reminderTime || "09:00"
  const [time, setTime] = useState(savedTime)
  const [bridge, setBridge] = useState(true)

  useEffect(() => setBridge(hasAndroidBridge()), [])
  useEffect(() => setTime(savedTime), [savedTime])

  const toggle = (next: boolean) => {
    const current = storage.getSettings()
    storage.saveSettings({ ...current, remindersEnabled: next, reminderTime: time })
    if (next) {
      enableNativeReminder(time)
      toast.success("Reminders on 🔔", { description: `We'll nudge you at ${time}.` })
    } else {
      disableNativeReminder()
      toast("Reminders off 🔕")
    }
  }

  const saveTime = () => {
    const current = storage.getSettings()
    storage.saveSettings({ ...current, remindersEnabled: true, reminderTime: time })
    enableNativeReminder(time)
    toast.success("Reminder time saved ⏰")
  }

  return (
    <Section title="Reminders">
      <BloomCard className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent/30 text-foreground">
            <Bell className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <p className="font-bold text-foreground">Period reminders</p>
            <p className="text-xs text-muted-foreground">Get notified when your period is near</p>
          </div>
          <Switch checked={remindersEnabled} onChange={toggle} label="Period reminders" />
        </div>

        {remindersEnabled && (
          <div className="space-y-3 border-t border-border pt-4 animate-in fade-in duration-200">
            <label className="block space-y-1.5">
              <span className="text-sm font-bold text-foreground">Reminder time</span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={fieldClass} />
            </label>
            {time !== savedTime && (
              <BloomButton onClick={saveTime} size="sm" className="w-full">
                Save reminder time
              </BloomButton>
            )}
          </div>
        )}

        {!bridge && (
          <p className="text-xs text-muted-foreground rounded-2xl bg-muted/60 px-3 py-2">
            📱 Notifications are delivered by the Rose Android app.
          </p>
        )}
      </BloomCard>
    </Section>
  )
}

// ---------------- PIN ----------------

function PinSection() {
  const { settings } = useBloomData()
  const confirm = useConfirm()
  const [mode, setMode] = useState<"idle" | "enter" | "confirm">("idle")
  const [first, setFirst] = useState("")
  const [value, setValue] = useState("")
  const [error, setError] = useState(false)
  const pinOn = settings.pinEnabled && !!settings.pin

  const reset = () => {
    setMode("idle")
    setFirst("")
    setValue("")
    setError(false)
  }

  const onComplete = (pin: string) => {
    if (mode === "enter") {
      setFirst(pin)
      setTimeout(() => {
        setValue("")
        setMode("confirm")
      }, 200)
      return
    }
    if (pin !== first) {
      setError(true)
      setTimeout(() => {
        setError(false)
        setValue("")
        setFirst("")
        setMode("enter")
      }, 600)
      toast.error("PINs didn't match — let's try again")
      return
    }
    storage.saveSettings({ ...storage.getSettings(), pinEnabled: true, pin })
    toast.success(pinOn ? "PIN changed 🔐" : "PIN lock on 🔐")
    reset()
  }

  const disable = async () => {
    const ok = await confirm({
      title: "Turn off PIN lock?",
      message: "Anyone with your phone will be able to open Rose.",
      confirmText: "Turn off",
      emoji: "🔓",
    })
    if (!ok) return
    storage.saveSettings({ ...storage.getSettings(), pinEnabled: false, pin: undefined })
    toast("PIN lock off 🔓")
  }

  return (
    <Section title="Privacy & security">
      <BloomCard className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-secondary/30 text-foreground">
            <Lock className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <p className="font-bold text-foreground">App PIN lock</p>
            <p className="text-xs text-muted-foreground">{pinOn ? "On — Rose asks for your PIN" : "Protect Rose with a 4-digit PIN"}</p>
          </div>
          {mode === "idle" && (
            <Switch checked={pinOn} onChange={(next) => (next ? setMode("enter") : disable())} label="App PIN lock" />
          )}
        </div>

        {mode === "idle" && pinOn && (
          <BloomButton variant="soft" size="sm" className="w-full" onClick={() => setMode("enter")}>
            Change PIN
          </BloomButton>
        )}

        {mode !== "idle" && (
          <div className="space-y-5 border-t border-border pt-4 animate-in fade-in duration-200">
            <p className="text-center text-sm font-bold text-foreground">
              {mode === "enter" ? (pinOn ? "Choose a new PIN" : "Choose a 4-digit PIN") : "Type it once more 💭"}
            </p>
            <PinPad value={value} onChange={setValue} onComplete={onComplete} error={error} />
            <BloomButton variant="ghost" size="sm" className="w-full" onClick={reset}>
              Cancel
            </BloomButton>
          </div>
        )}
      </BloomCard>
    </Section>
  )
}

// ---------------- Backup ----------------

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through */
  }
  // fallback for WebViews without the async clipboard API
  const ta = document.createElement("textarea")
  ta.value = text
  ta.setAttribute("readonly", "")
  ta.style.position = "fixed"
  ta.style.opacity = "0"
  document.body.appendChild(ta)
  ta.select()
  let ok = false
  try {
    ok = document.execCommand("copy")
  } catch {
    ok = false
  }
  document.body.removeChild(ta)
  return ok
}

function BackupSection() {
  const confirm = useConfirm()
  const [showRestore, setShowRestore] = useState(false)
  const [pasted, setPasted] = useState("")
  const fileInput = useRef<HTMLInputElement>(null)

  const copy = async () => {
    const ok = await copyText(storage.exportData())
    if (ok) toast.success("Backup copied 📋", { description: "Paste it somewhere safe, like a note or email to yourself." })
    else toast.error("Couldn't copy — try the download button instead")
  }

  const download = () => {
    const blob = new Blob([storage.exportData()], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `rose-backup-${todayISO()}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const restore = async (json: string) => {
    const ok = await confirm({
      title: "Restore this backup?",
      message: "Your current logs on this device will be replaced by the ones in the backup. Your PIN stays the same.",
      confirmText: "Restore",
      emoji: "📦",
    })
    if (!ok) return
    try {
      const result = storage.importData(json)
      toast.success("Backup restored 🎉", {
        description: `${result.periods} periods and ${result.cycles} check-ins are back.`,
      })
      setPasted("")
      setShowRestore(false)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't restore that backup")
    }
  }

  return (
    <Section title="Backup">
      <BloomCard className="space-y-3">
        <p className="text-xs text-muted-foreground">
          Your data only lives on this phone. Save a backup now and then so you never lose your history 💾
        </p>
        <div className="grid grid-cols-2 gap-2">
          <BloomButton variant="soft" size="sm" onClick={copy}>
            <Copy className="h-4 w-4" /> Copy backup
          </BloomButton>
          <BloomButton variant="soft" size="sm" onClick={download}>
            <Download className="h-4 w-4" /> Download
          </BloomButton>
        </div>
        <BloomButton variant="outline" size="sm" className="w-full" onClick={() => setShowRestore((s) => !s)}>
          <Upload className="h-4 w-4" /> Restore from backup
        </BloomButton>

        {showRestore && (
          <div className="space-y-2 border-t border-border pt-3 animate-in fade-in duration-200">
            <textarea
              value={pasted}
              onChange={(e) => setPasted(e.target.value)}
              placeholder="Paste your backup text here…"
              rows={3}
              className={`${fieldClass} resize-none text-xs font-mono`}
            />
            <div className="grid grid-cols-2 gap-2">
              <BloomButton size="sm" disabled={!pasted.trim()} onClick={() => restore(pasted)}>
                <ClipboardPaste className="h-4 w-4" /> Restore
              </BloomButton>
              <BloomButton variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
                Choose file
              </BloomButton>
            </div>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json,text/plain"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                e.target.value = ""
                if (file) restore(await file.text())
              }}
            />
          </div>
        )}
      </BloomCard>
    </Section>
  )
}
