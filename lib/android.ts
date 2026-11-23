// Bridge to the Rose Android wrapper app (exposed by the WebView as `window.Android`).
// Method names must stay exactly as the native side defines them.

interface AndroidBridge {
  enableReminder?: (time: string) => void
  disableReminder?: () => void
}

function getBridge(): AndroidBridge | null {
  if (typeof window === "undefined") return null
  return ((window as unknown as { Android?: AndroidBridge }).Android ?? null) as AndroidBridge | null
}

export function hasAndroidBridge(): boolean {
  return !!getBridge()
}

export function enableNativeReminder(time: string): boolean {
  const bridge = getBridge()
  if (!bridge?.enableReminder) return false
  try {
    bridge.enableReminder(time)
    return true
  } catch (e) {
    console.error("Rose: enableReminder failed", e)
    return false
  }
}

export function disableNativeReminder(): boolean {
  const bridge = getBridge()
  if (!bridge?.disableReminder) return false
  try {
    bridge.disableReminder()
    return true
  } catch (e) {
    console.error("Rose: disableReminder failed", e)
    return false
  }
}
