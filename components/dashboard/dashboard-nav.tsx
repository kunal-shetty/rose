"use client"

interface DashboardNavProps {
  currentTab: string
  onTabChange: (tab: string) => void
}

export function DashboardNav({ currentTab, onTabChange }: DashboardNavProps) {
  const tabs = [
    { id: "home", label: "Home" },
    { id: "tracking", label: "History" },
    { id: "settings", label: "Settings" },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-xl">
      <div className="max-w-2xl mx-auto flex justify-around">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex-1 py-3 sm:py-4 px-2 text-center transition-all active:scale-95 ${
              currentTab === tab.id
                ? "text-primary border-t-4 border-primary font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <span className="text-xs sm:text-sm font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}
