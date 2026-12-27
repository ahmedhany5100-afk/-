import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __afaqDeferredPrompt?: BeforeInstallPromptEvent | null;
  }
}

function checkAlreadyInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  if (standalone) return true;
  try {
    return localStorage.getItem('afaq_pwa_installed') === '1';
  } catch {
    return false;
  }
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() =>
    typeof window !== 'undefined' ? window.__afaqDeferredPrompt || null : null
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(() => checkAlreadyInstalled());
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    setIsInstalled(checkAlreadyInstalled());

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    // Sync if beforeinstallprompt fired before mount
    if (window.__afaqDeferredPrompt) {
      setDeferredPrompt(window.__afaqDeferredPrompt);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const evt = e as BeforeInstallPromptEvent;
      window.__afaqDeferredPrompt = evt;
      setDeferredPrompt(evt);
    };

    const handleInstallReady = () => {
      if (window.__afaqDeferredPrompt) {
        setDeferredPrompt(window.__afaqDeferredPrompt);
      }
    };

    const handleAppInstalled = () => {
      window.__afaqDeferredPrompt = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
      try {
        localStorage.setItem('afaq_pwa_installed', '1');
      } catch {
        // ignore
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('afaq:install-ready', handleInstallReady);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('afaq:installed', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('afaq:install-ready', handleInstallReady);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('afaq:installed', handleAppInstalled);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    const promptEvt = deferredPrompt || window.__afaqDeferredPrompt;
    if (!promptEvt) return false;
    try {
      await promptEvt.prompt();
      const { outcome } = await promptEvt.userChoice;
      if (outcome === 'accepted') {
        window.__afaqDeferredPrompt = null;
        setDeferredPrompt(null);
        setIsInstalled(true);
        try {
          localStorage.setItem('afaq_pwa_installed', '1');
        } catch {
          // ignore
        }
        return true;
      }
    } catch {
      return false;
    }
    return false;
  };

  return {
    isInstallable: !!(deferredPrompt || (typeof window !== 'undefined' && window.__afaqDeferredPrompt)),
    isInstalled,
    isIOS,
    install,
  };
}
