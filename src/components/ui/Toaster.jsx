import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useMatchesStore } from '../../store/matchesStore';

const typeStyles = {
  goal:     { bg: '#00ff8715', border: '#00ff87', icon: '⚽', glow: '#00ff87' },
  yellowCard:{ bg: '#f59e0b15', border: '#f59e0b', icon: '🟨', glow: '#f59e0b' },
  redCard:  { bg: '#ef444415', border: '#ef4444', icon: '🟥', glow: '#ef4444' },
  sub:      { bg: '#00d4ff15', border: '#00d4ff', icon: '🔄', glow: '#00d4ff' },
  info:     { bg: '#7b2fff15', border: '#7b2fff', icon: '📢', glow: '#7b2fff' },
};

function Toast({ toast }) {
  const removeToast = useMatchesStore(s => s.removeToast);
  const style = typeStyles[toast.type] || typeStyles.info;

  useEffect(() => {
    const t = setTimeout(() => removeToast(toast.id), 4000);
    return () => clearTimeout(t);
  }, [toast.id, removeToast]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 80, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 80, scale: 0.9 }}
      className="flex items-start gap-3 px-4 py-3 rounded-xl max-w-xs w-full cursor-pointer"
      style={{
        background: style.bg,
        border: `1px solid ${style.border}50`,
        boxShadow: `0 0 16px ${style.glow}20`,
        backdropFilter: 'blur(16px)',
      }}
      onClick={() => removeToast(toast.id)}
    >
      <span className="text-xl flex-shrink-0">{style.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="text-white text-sm font-barlow font-semibold leading-snug">{toast.title}</div>
        {toast.body && <div className="text-gray-400 text-xs mt-0.5">{toast.body}</div>}
      </div>
      <button onClick={(e) => { e.stopPropagation(); removeToast(toast.id); }} className="text-gray-600 hover:text-white">
        <X size={13} />
      </button>
    </motion.div>
  );
}

export default function Toaster() {
  const toasts = useMatchesStore(s => s.toasts);
  return (
    <div className="fixed top-4 right-4 z-[200] flex flex-col gap-2 items-end pointer-events-none">
      <AnimatePresence>
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto">
            <Toast toast={t} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
