import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../../store/appStore';

export default function EasterEgg() {
  const { easterEggCount, resetEasterEgg } = useAppStore();
  const triggered = easterEggCount >= 10;

  useEffect(() => {
    if (triggered) {
      const t = setTimeout(resetEasterEgg, 4000);
      return () => clearTimeout(t);
    }
  }, [triggered, resetEasterEgg]);

  return (
    <AnimatePresence>
      {triggered && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          className="fixed inset-0 z-[999] flex items-center justify-center pointer-events-none"
        >
          <div className="text-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: 3, ease: 'linear' }}
              className="text-8xl mb-4"
            >
              ⚽
            </motion.div>
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-6 mx-4"
              style={{ border: '2px solid #00ff87', boxShadow: '0 0 60px rgba(0,255,135,0.5)' }}
            >
              <p className="text-3xl font-bebas gradient-text mb-2" style={{ fontFamily: 'Bebas Neue, cursive' }}>
                EASTER EGG UNLOCKED 🎉
              </p>
              <p className="text-gray-300 font-mono text-sm" style={{ fontFamily: 'DM Mono, monospace' }}>
                bro really clicked the ball 10 times fr fr 💀
              </p>
              <p className="text-[#00ff87] font-mono text-xs mt-2" style={{ fontFamily: 'DM Mono, monospace' }}>
                you&apos;re built different ngl
              </p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
