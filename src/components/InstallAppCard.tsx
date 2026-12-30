import { useState } from "react";
import { Download, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";

export function InstallAppCard() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <section className="pt-8 border-t border-neutral-200">
        <div className="bg-white border border-neutral-200 rounded-lg p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-md bg-crimson-50 text-crimson-700 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-neutral-900">
                Install on Android & Mobile
              </h2>
              <p className="text-sm text-neutral-600 max-w-xl">
                Install Smart Paper Maker directly onto your phone home screen to open it full-screen like an app and access your saved drafts quickly.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClick}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-crimson-700 hover:bg-crimson-800 rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4" />
            Install App
          </button>
        </div>
      </section>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-neutral-950/60 flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="How to install Smart Paper Maker"
        >
          <div
            className="w-full max-w-md bg-white border border-neutral-200 rounded-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200">
              <h3 className="font-display text-base font-bold text-neutral-900">
                Install Smart Paper Maker
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="p-1 text-neutral-500 hover:text-neutral-900 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5 text-sm text-neutral-700 leading-relaxed">
              {isIOS ? (
                <div className="space-y-2">
                  <p className="font-semibold text-neutral-900">
                    On iPhone / iPad (Safari)
                  </p>
                  <ol className="list-decimal list-inside space-y-1.5">
                    <li>Tap the <strong>Share</strong> button in Safari.</li>
                    <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                    <li>Tap <strong>Add</strong> in the top corner.</li>
                  </ol>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <p className="font-semibold text-neutral-900">
                      On Android (Chrome)
                    </p>
                    <ol className="list-decimal list-inside space-y-1.5">
                      <li>Open this app link in Google Chrome.</li>
                      <li>Tap the three-dot menu in the top-right corner.</li>
                      <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                    </ol>
                  </div>

                  <div className="pt-4 border-t border-neutral-100 space-y-2">
                    <p className="font-semibold text-neutral-900">
                      On iPhone / iPad (Safari)
                    </p>
                    <ol className="list-decimal list-inside space-y-1.5">
                      <li>Tap the <strong>Share</strong> button in Safari.</li>
                      <li>Select <strong>Add to Home Screen</strong>.</li>
                    </ol>
                  </div>
                </>
              )}
            </div>

            <div className="px-5 py-3.5 bg-neutral-50 border-t border-neutral-200 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 text-sm font-semibold text-neutral-800 bg-white border border-neutral-300 hover:bg-neutral-100 rounded-md cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
