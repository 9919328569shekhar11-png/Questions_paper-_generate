import { AppTab } from "../types";

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onGeneratePaper: () => void;
  selectedCount: number;
}

const NAV_ITEMS: Array<{ id: AppTab; label: string }> = [
  { id: "home", label: "Home" },
  { id: "upload", label: "Upload Photos" },
  { id: "questions", label: "Questions" },
  { id: "paper", label: "Paper Preview" },
];

export function Header({
  activeTab,
  onSelectTab,
  onGeneratePaper,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 bg-white border-b border-neutral-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab("home")}
          className="font-display text-lg font-bold tracking-tight text-crimson-700 whitespace-nowrap shrink-0 cursor-pointer hover:text-crimson-800 transition-colors"
        >
          Smart Paper Maker
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? "text-crimson-700 font-semibold"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-0.5 bg-crimson-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <button
          type="button"
          onClick={onGeneratePaper}
          className="px-4 py-2 text-sm font-semibold text-white bg-crimson-700 hover:bg-crimson-800 rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          Generate Paper
        </button>
      </div>

      {/* Mobile single-line scrollable navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-neutral-100 bg-white overflow-x-auto"
      >
        <div className="flex items-center justify-between min-w-max px-4 gap-5">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`py-2.5 text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  isActive
                    ? "border-crimson-700 text-crimson-700 font-semibold"
                    : "border-transparent text-neutral-600 font-medium"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
