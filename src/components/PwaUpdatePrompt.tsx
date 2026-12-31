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

  if (!offlineReady && !needRefresh) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        insetInlineEnd: '1rem',
        bottom: 'calc(5.25rem + env(safe-area-inset-bottom))',
        zIndex: 80,
        display: 'flex',
        alignItems: 'center',
        gap: '0.65rem',
        padding: '0.7rem 0.95rem',
        borderRadius: '0.95rem',
        background: 'var(--bg-hero)',
        color: '#f7f5ef',
        border: '1px solid rgba(213, 184, 116, 0.4)',
        boxShadow: '0 12px 28px rgba(0, 0, 0, 0.28)',
        fontSize: '0.85rem',
        maxWidth: 'calc(100vw - 2rem)',
      }}
    >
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
