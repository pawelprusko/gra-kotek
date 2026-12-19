import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function PWAInstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  if (isInstalled) return null;

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
    }
  };

  if (deferredPrompt) {
    return (
      <button
        type="button"
        onClick={handleInstall}
        className="min-h-[42px] px-3 rounded-xl bg-white/90 border border-[#E3E0D6] hover:bg-white text-[#263038] text-sm font-extrabold flex items-center gap-1.5 whitespace-nowrap active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A8C82]"
      >
        <Download className="w-4 h-4 text-[#2A8C82]" />
        <span>Zainstaluj</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[42px] px-3 rounded-xl bg-white/90 border border-[#E3E0D6] hover:bg-white text-[#263038] text-sm font-extrabold flex items-center gap-1.5 whitespace-nowrap active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A8C82]"
        >
          <Download className="w-4 h-4 text-[#2A8C82]" />
          <span>Na ekran</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#263038]/35 backdrop-blur-[2px]"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs bg-white rounded-3xl border-2 border-[#E3E0D6] p-5 shadow-xl animate-modal-spring"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display font-extrabold text-xl text-[#263038]">
                  Dodaj na ekran
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Zamknij"
                  className="w-10 h-10 rounded-xl bg-[#F4F2EC] flex items-center justify-center text-[#3D4A54] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-base font-semibold text-[#3D4A54] leading-[1.4]">
                1. Dotknij <Share className="inline w-4 h-4 text-[#2A8C82] mx-0.5" /> <strong>Udostępnij</strong> w Safari.
                <br />
                2. Wybierz <strong>Dodaj do ekranu</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full h-12 rounded-2xl bg-[#2A8C82] hover:bg-[#22736B] text-white font-display font-extrabold text-lg cursor-pointer"
              >
                Rozumiem
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
