import { motion, AnimatePresence } from 'framer-motion';
import { X, Bell, Check } from 'lucide-react';
import { useMatchesStore } from '../../store/matchesStore';

const typeStyle = {
  goal:     { icon: '⚽', color: '#00ff87' },
  match:    { icon: '🔔', color: '#00d4ff' },
  analysis: { icon: '📊', color: '#7b2fff' },
  transfer: { icon: '💰', color: '#f59e0b' },
  rating:   { icon: '📈', color: '#00ff87' },
};

export default function NotificationPanel() {
  const open = useMatchesStore(s => s.notificationPanelOpen);
  const setOpen = useMatchesStore(s => s.setNotificationPanelOpen);
  const notifications = useMatchesStore(s => s.notifications);
  const markAllRead = useMatchesStore(s => s.markAllRead);
  const dismiss = useMatchesStore(s => s.dismissNotification);
  const unread = notifications.filter(n => !n.read).length;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150]"
            onClick={() => setOpen(false)}
          />
          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, x: 320 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 320 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-80 z-[160] flex flex-col"
            style={{ background: 'rgba(8,8,14,0.98)', borderLeft: '1px solid rgba(0,255,135,0.1)', backdropFilter: 'blur(24px)' }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
              <Bell size={18} className="text-neon-green" />
              <span className="font-bebas text-xl tracking-wider text-white">Notifications</span>
              {unread > 0 && (
                <span className="ml-1 px-2 py-0.5 rounded-full text-xs font-mono bg-neon-green text-dark-900">{unread}</span>
              )}
              <div className="ml-auto flex gap-2">
                {unread > 0 && (
                  <button onClick={markAllRead} className="text-xs text-gray-500 hover:text-neon-green transition-colors flex items-center gap-1">
                    <Check size={12} /> All read
                  </button>
                )}
                <button onClick={() => setOpen(false)} className="text-gray-600 hover:text-white">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {notifications.length === 0 && (
                <div className="py-16 text-center text-gray-600">
                  <Bell size={32} className="mx-auto mb-3 opacity-30" />
                  <div className="text-sm">No notifications</div>
                </div>
              )}
              {notifications.map(n => {
                const ts = typeStyle[n.type] || typeStyle.match;
                return (
                  <motion.div
                    key={n.id}
                    layout
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 p-3 rounded-xl cursor-pointer transition-colors ${n.read ? 'opacity-60' : ''}`}
                    style={{ background: n.read ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.06)', border: `1px solid ${n.read ? 'transparent' : ts.color + '25'}` }}
                  >
                    <span className="text-xl flex-shrink-0">{ts.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-white font-barlow leading-snug">{n.text}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{n.time}</div>
                    </div>
                    <button onClick={() => dismiss(n.id)} className="text-gray-700 hover:text-gray-400 flex-shrink-0">
                      <X size={12} />
                    </button>
                  </motion.div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-white/10">
              <div className="text-xs text-gray-600 text-center">
                Alerts for your favourite teams · <span className="text-neon-green cursor-pointer" onClick={() => useMatchesStore.getState().setSearchOverlayOpen(false)}>Manage in My Hub</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
