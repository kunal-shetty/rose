"use client"

import { useState, useEffect } from "react"
import { useProfile, useSettings } from "@/hooks/use-bloom-storage"
import { storage, type UserProfile } from "@/lib/storage"
import { BloomCard } from "../shared/bloom-card"
import { BloomButton } from "../shared/bloom-button"

export function SettingsView() {
  const { profile, saveProfile } = useProfile()
  const { settings, saveSettings } = useSettings()

  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState({
    name: profile?.name || "",
    lastPeriodStart: profile?.lastPeriodStart || "",
    averageCycleLength: profile?.averageCycleLength || 28,
    periodDuration: profile?.periodDuration || 5,
  })
  const [reminderTime, setReminderTime] = useState(settings.reminderTime || "09:00")
  const [remindersEnabled, setRemindersEnabled] = useState(settings.remindersEnabled)
  const [showReminderForm, setShowReminderForm] = useState(settings.remindersEnabled)
  const [pinEnabled, setPinEnabled] = useState(settings.pinEnabled)
  const [pin, setPin] = useState("")
  const [showPinForm, setShowPinForm] = useState(false)

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name,
        lastPeriodStart: profile.lastPeriodStart,
        averageCycleLength: profile.averageCycleLength,
        periodDuration: profile.periodDuration,
      })
    }
  }, [profile])

  const handleSaveProfile = () => {
    if (!profile) return
    const updated: UserProfile = {
      ...profile,
      name: formData.name,
      lastPeriodStart: formData.lastPeriodStart,
      averageCycleLength: formData.averageCycleLength,
      periodDuration: formData.periodDuration,
    }
    saveProfile(updated)
    setEditMode(false)
  }

  const toggleReminders = () => {
    const next = !remindersEnabled
    setRemindersEnabled(next)
    setShowReminderForm(next)
    saveSettings({ ...settings, remindersEnabled: next, reminderTime })
    if ((window as any).Android && !next) (window as any).Android.disableReminder()
  }

  const handleSaveReminders = () => {
    saveSettings({ ...settings, remindersEnabled: true, reminderTime })
    setRemindersEnabled(true)
    setShowReminderForm(false)
    if ((window as any).Android) (window as any).Android.enableReminder(reminderTime)
  }

  const handleSavePin = () => {
    if (pin.length >= 4) {
      saveSettings({ ...settings, pinEnabled: true, pin })
      setShowPinForm(false)
      setPinEnabled(true)
      setPin("")
    }
  }

  const handleDisablePin = () => {
    if (!window.confirm("Disable PIN lock?")) return
    saveSettings({ ...settings, pinEnabled: false, pin: undefined })
    setPinEnabled(false)
  }

  const handleClearAllData = () => {
    if (window.confirm("Are you sure? This will delete ALL your data permanently and cannot be undone.")) {
      storage.clearAll()
      window.location.reload()
    }
  }

  return (
    <div className="space-y-6 p-4 md:p-6 pb-24 max-w-2xl mx-auto">
      <div className="space-y-1">
        <h1 className="text-3xl font-serif text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your profile and preferences</p>
      </div>

      {/* Profile */}
      <div className="space-y-3">
        <h2 className="text-lg font-serif text-foreground">Your profile</h2>

        {!editMode ? (
          <BloomCard className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-muted-foreground">Name</p>
                <p className="text-foreground font-medium">{profile?.name || "Anonymous"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Last period start</p>
                <p className="text-foreground font-medium">
                  {profile?.lastPeriodStart
                    ? new Date(profile.lastPeriodStart + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                    : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Cycle length</p>
                <p className="text-foreground font-medium">{profile?.averageCycleLength} days</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Period duration</p>
                <p className="text-foreground font-medium">{profile?.periodDuration} days</p>
              </div>
            </div>
            <BloomButton onClick={() => setEditMode(true)} variant="secondary" size="sm" className="w-full">
              Edit Profile
            </BloomButton>
          </BloomCard>
        ) : (
          <BloomCard className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground block mb-1">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Your name"
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground block mb-1">Last period start date</label>
              <input
                type="date"
                value={formData.lastPeriodStart}
                onChange={(e) => setFormData({ ...formData, lastPeriodStart: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground block mb-2">
                Average cycle length: <span className="text-primary font-semibold">{formData.averageCycleLength} days</span>
              </label>
              <input
                type="range" min="20" max="40"
                value={formData.averageCycleLength}
                onChange={(e) => setFormData({ ...formData, averageCycleLength: Number(e.target.value) })}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>20</span><span>40</span>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground block mb-2">
                Period duration: <span className="text-secondary font-semibold">{formData.periodDuration} days</span>
              </label>
              <input
                type="range" min="2" max="10"
                value={formData.periodDuration}
                onChange={(e) => setFormData({ ...formData, periodDuration: Number(e.target.value) })}
                className="w-full accent-secondary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>2</span><span>10</span>
              </div>
            </div>

            <div className="flex gap-2">
              <BloomButton onClick={() => setEditMode(false)} variant="outline" className="flex-1">Cancel</BloomButton>
              <BloomButton onClick={handleSaveProfile} className="flex-1">Save</BloomButton>
            </div>
          </BloomCard>
        )}
      </div>

      {/* Reminders */}
      <div className="space-y-3">
        <h2 className="text-lg font-serif text-foreground">Reminders</h2>
        <BloomCard className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Period reminders</p>
              <p className="text-xs text-muted-foreground">Get notified when your period is near</p>
            </div>
            <button
              onClick={toggleReminders}
              className={`relative w-12 h-6 rounded-full transition-colors ${remindersEnabled ? "bg-primary" : "bg-muted"}`}
            >
              <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform shadow ${remindersEnabled ? "translate-x-6" : ""}`} />
            </button>
          </div>

          {showReminderForm && (
            <>
              <div className="h-px bg-border" />
              <div>
                <label className="text-sm font-medium text-foreground block mb-2">Reminder time</label>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <BloomButton onClick={handleSaveReminders} size="sm" className="w-full">
                Save Reminder Time
              </BloomButton>
            </>
          )}
        </BloomCard>
      </div>

      {/* PIN Lock */}
      <div className="space-y-3">
        <h2 className="text-lg font-serif text-foreground">Privacy & Security</h2>
        <BloomCard className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">App PIN lock</p>
              <p className="text-xs text-muted-foreground">Protect your data with a 4-digit PIN</p>
            </div>
            {pinEnabled ? (
              <button onClick={handleDisablePin} className="text-sm font-medium text-destructive hover:text-destructive/80">
                Disable
              </button>
            ) : (
              <button onClick={() => setShowPinForm(true)} className="text-sm font-medium text-primary hover:text-primary/80">
                Enable
              </button>
            )}
          </div>

          {showPinForm && !pinEnabled && (
            <>
              <div className="h-px bg-border" />
              <div>
                <label className="text-sm font-medium text-foreground block mb-2">Set a 4-digit PIN</label>
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  maxLength={4}
                  placeholder="••••"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-center text-2xl tracking-widest"
                />
              </div>
              <div className="flex gap-2">
                <BloomButton onClick={() => { setShowPinForm(false); setPin("") }} variant="outline" className="flex-1">
                  Cancel
                </BloomButton>
                <BloomButton onClick={handleSavePin} disabled={pin.length < 4} className="flex-1">
                  Save PIN
                </BloomButton>
              </div>
            </>
          )}
        </BloomCard>
      </div>

      {/* Privacy notice */}
      <BloomCard variant="accent" className="space-y-2">
        <p className="text-sm font-semibold text-foreground">🔒 Your privacy matters</p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          All your data is stored only on your device. Nothing is ever sent to a server. You have complete control.
        </p>
      </BloomCard>

      {/* Danger Zone */}
      <div className="space-y-3">
        <h2 className="text-lg font-serif text-destructive">Danger zone</h2>
        <BloomCard className="border border-destructive/20 bg-destructive/5">
          <BloomButton
            onClick={handleClearAllData}
            variant="outline"
            className="w-full text-destructive hover:text-destructive/80 border-destructive/30"
          >
            Delete All Data
          </BloomButton>
          <p className="text-xs text-muted-foreground mt-2">
            This permanently deletes all your period logs and settings.
          </p>
        </BloomCard>
      </div>

      <div className="text-center text-xs text-muted-foreground pb-4">
        Bloom • Made with care for your wellness 🌸
      </div>
    </div>
  )
}
