import { useEffect } from 'react';
import { X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  title: string;
  description: string;
  emoji?: string;
}

interface ThemeToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export default function ThemeToast({ toast, onDismiss }: ThemeToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 3800);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[60] max-w-xs sm:max-w-sm animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <div className="glass flex items-start gap-3 rounded-2xl border border-primary/40 bg-background/90 px-4 py-3.5 shadow-2xl backdrop-blur-xl">
        {toast.emoji && (
          <span className="text-lg leading-none mt-0.5 shrink-0" aria-hidden="true">
            {toast.emoji}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-display text-xs font-bold text-foreground">
            {toast.title}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground leading-snug">
            {toast.description}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer shrink-0"
        >
          <X className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
