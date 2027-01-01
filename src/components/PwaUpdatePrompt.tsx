import { useEffect } from 'react';
import { RefreshCw, CheckCircle2, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';

export function PwaUpdatePrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      if (registration) {
        // Check for SW updates hourly when app stays open.
        window.setInterval(() => {
          void registration.update();
        }, 60 * 60 * 1000);
      }
    },
  });

  useEffect(() => {
    if (!offlineReady || needRefresh) return;
    const id = window.setTimeout(() => setOfflineReady(false), 4500);
    return () => window.clearTimeout(id);
  }, [offlineReady, needRefresh, setOfflineReady]);

  if (!offlineReady && !needRefresh) return null;

  return (
    <div role="status" aria-live="polite" className="pwa-toast">
      {needRefresh ? (
        <>
          <RefreshCw size={16} color="#d5b874" aria-hidden="true" />
          <span>New version of Wird is ready.</span>
          <button
            type="button"
            className="btn btn-primary"
            style={{
              minHeight: '2rem',
              padding: '0 0.7rem',
              backgroundColor: '#d6eed9',
              color: '#0f2c1f',
              fontSize: '0.78rem',
            }}
            onClick={() => void updateServiceWorker(true)}
          >
            Reload
          </button>
        </>
      ) : (
        <>
          <CheckCircle2 size={16} color="#63c78a" aria-hidden="true" />
          <span>Wird is ready for offline use.</span>
        </>
      )}
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => {
          setOfflineReady(false);
          setNeedRefresh(false);
        }}
        style={{
          border: 'none',
          background: 'transparent',
          color: 'rgba(247, 245, 239, 0.75)',
          padding: '0.15rem',
          display: 'inline-flex',
        }}
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
