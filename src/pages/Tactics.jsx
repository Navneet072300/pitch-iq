import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, Shuffle, Save } from 'lucide-react';
import { formations } from '../data/formations';
// players removed
import { useAppStore } from '../store/appStore';

const formationList = Object.keys(formations);

const counterTactics = {
  '4-3-3': {
    against: '4-3-3',
    recommend: '4-2-3-1',
    tips: [
      'Use a double pivot to win the midfield battle fr fr',
      'Wide AM draws their fullbacks, creating space centrally',
      'Press triggers: when they play back to CB, SEND IT',
      'Striker presses high — split their CBs all match',
    ],
    verdict: 'Control the 6-space and their wide threats get cooked ngl 🔥',
  },
  '4-4-2': {
    against: '4-4-2',
    recommend: '4-3-3',
    tips: [
      'Triangle midfield outnumbers their 2 — literally free real estate',
      'Wide forwards exploit the gaps between their lines',
      'High press suffocates their flat shape immediately',
      'Press their fullbacks — they\'re isolated with no overloads',
    ],
    verdict: 'Overload their midfield and it\'s done. Their shape is ancient lmao 💀',
  },
  '3-5-2': {
    against: '3-5-2',
    recommend: '4-3-3',
    tips: [
      'Attack their WBs — they\'re defending the whole flank alone',
      'Quick transitions catch their 3 CBs static',
      'False 9 pulls a CB, creates chaos in their backline',
      'Press the 3 CBs high — force long balls they hate',
    ],
    verdict: 'Target their wingbacks and it unravels. Trust the process bestie ⚡',
  },
  '4-2-3-1': {
    against: '4-2-3-1',
    recommend: '3-5-2',
    tips: [
      'WBs create 3v2 overloads on the flanks every time',
      'Double pivot vs their double pivot — own the center',
      'Their AM gets pressed by your CM — no time on ball',
      'Back 3 is solid vs their lone ST — game over defensively',
    ],
    verdict: 'WBs will be their worst nightmare. Built different shape fr 🔥',
  },
};

const posColors = { ST: '#ef4444', LW: '#ef4444', RW: '#ef4444', CAM: '#f59e0b', CM: '#f59e0b', CDM: '#f59e0b', AM: '#f59e0b', DM: '#f59e0b', CB: '#3b82f6', LB: '#3b82f6', RB: '#3b82f6', LWB: '#3b82f6', RWB: '#3b82f6', GK: '#8b5cf6', RM: '#ef4444', LM: '#ef4444' };

export default function Tactics() {
  const { selectedFormation, setFormation } = useAppStore();
  const [opponentFormation, setOpponentFormation] = useState('4-4-2');
  const [showCounter, setShowCounter] = useState(false);
  const [savedTactic, setSavedTactic] = useState(false);
  const [assignedPlayers, setAssignedPlayers] = useState({});
  const [dragging, setDragging] = useState(null);

  const formation = formations[selectedFormation];
  const tactic = counterTactics[opponentFormation] || counterTactics['4-4-2'];

  const getAssignedPlayer = (posId) => {
    if (assignedPlayers[posId]) {
      return players.find(p => p.id === assignedPlayers[posId]);
    }
    const pos = formation.positions.find(p => p.id === posId);
    const posLabel = pos?.label;
    const match = players.find(p => {
      if (posLabel === 'GK') return p.position === 'GK';
      if (['CB', 'LB', 'RB', 'LWB', 'RWB'].includes(posLabel)) return ['CB', 'LB', 'RB'].includes(p.position);
      if (['CM', 'CDM', 'CAM', 'DM', 'AM'].includes(posLabel)) return ['CM', 'CDM', 'CAM'].includes(p.position);
      if (['ST'].includes(posLabel)) return p.position === 'ST';
      if (['LW', 'RW', 'LM', 'RM'].includes(posLabel)) return ['LW', 'RW'].includes(p.position);
      return false;
    });
    return match;
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-1 h-6 rounded-full" style={{ background: 'linear-gradient(180deg, #00d4ff, #7b2fff)' }} />
          <h1 className="text-4xl font-bebas neon-text-cyan" style={{ fontFamily: 'Bebas Neue, cursive' }}>TACTICAL BOARD</h1>
        </div>
        <p className="text-gray-500 text-sm font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
          set your shape, counter their tactics, win the chess match
        </p>
      </div>

      {/* Formation selector */}
      <div className="glass-card p-5" style={{ border: '1px solid rgba(0,212,255,0.2)' }}>
        <h3 className="text-sm font-bebas text-gray-400 mb-3 tracking-wider" style={{ fontFamily: 'Bebas Neue, cursive' }}>YOUR FORMATION</h3>
        <div className="flex gap-3 flex-wrap">
          {formationList.map(f => (
            <motion.button
              key={f}
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => setFormation(f)}
              className="px-5 py-2.5 rounded-xl font-bebas text-lg transition-all"
              style={{
                fontFamily: 'Bebas Neue, cursive',
                background: selectedFormation === f ? 'linear-gradient(135deg, #00d4ff, #7b2fff)' : 'rgba(255,255,255,0.04)',
                color: selectedFormation === f ? '#0a0a0f' : '#9ca3af',
                border: `1px solid ${selectedFormation === f ? 'transparent' : 'rgba(255,255,255,0.08)'}`,
                boxShadow: selectedFormation === f ? '0 0 20px rgba(0,212,255,0.4)' : 'none',
              }}
            >
              {f}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Pitch */}
      <div className="glass-card overflow-hidden" style={{ border: '1px solid rgba(0,255,135,0.15)' }}>
        <div className="relative" style={{ paddingTop: '62%', background: 'linear-gradient(180deg, #0a1a0f 0%, #061208 100%)' }}>
          {/* Pitch markings */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 62" preserveAspectRatio="none">
            <rect x="2" y="2" width="96" height="58" fill="none" stroke="rgba(0,255,135,0.2)" strokeWidth="0.5" />
            <line x1="50" y1="2" x2="50" y2="60" stroke="rgba(0,255,135,0.15)" strokeWidth="0.4" />
            <circle cx="50" cy="31" r="10" fill="none" stroke="rgba(0,255,135,0.15)" strokeWidth="0.4" />
            <circle cx="50" cy="31" r="1" fill="rgba(0,255,135,0.3)" />
            <rect x="30" y="2" width="40" height="14" fill="none" stroke="rgba(0,255,135,0.15)" strokeWidth="0.4" />
            <rect x="30" y="46" width="40" height="14" fill="none" stroke="rgba(0,255,135,0.15)" strokeWidth="0.4" />
            <rect x="40" y="2" width="20" height="6" fill="none" stroke="rgba(0,255,135,0.1)" strokeWidth="0.3" />
            <rect x="40" y="54" width="20" height="6" fill="none" stroke="rgba(0,255,135,0.1)" strokeWidth="0.3" />
          </svg>

          {/* Players on pitch */}
          {formation.positions.map((pos) => {
            const player = getAssignedPlayer(pos.id);
            const posColor = posColors[pos.label] || '#6b7280';
            return (
              <motion.div
                key={pos.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20, delay: Math.random() * 0.3 }}
                className="absolute flex flex-col items-center"
                style={{
                  left: `${pos.x}%`,
                  top: `${pos.y}%`,
                  transform: 'translate(-50%, -50%)',
                  zIndex: 10,
                }}
              >
                <div className="relative">
                  <div
                    className="w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-xs font-bold cursor-pointer transition-all"
                    style={{
                      background: `${posColor}22`,
                      border: `2px solid ${posColor}`,
                      boxShadow: `0 0 12px ${posColor}66`,
                      color: posColor,
                      fontFamily: 'DM Mono, monospace',
                      fontSize: '9px',
                    }}
                  >
                    {player ? player.name.split(' ').slice(-1)[0].slice(0, 4).toUpperCase() : pos.label}
                  </div>
                </div>
                {player && (
                  <div className="mt-1 text-[8px] font-bold px-1.5 py-0.5 rounded"
                    style={{ background: `${posColor}22`, color: posColor, fontFamily: 'DM Mono, monospace', boxShadow: `0 0 6px ${posColor}44` }}>
                    {player.rating}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        <div className="p-4 flex items-center justify-between border-t border-[rgba(0,255,135,0.1)]">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>Formation:</span>
            <span className="text-lg font-bebas gradient-text" style={{ fontFamily: 'Bebas Neue, cursive' }}>{selectedFormation}</span>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => { setSavedTactic(true); setTimeout(() => setSavedTactic(false), 2000); }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold"
            style={{ background: savedTactic ? 'rgba(0,255,135,0.2)' : 'rgba(0,212,255,0.1)', color: savedTactic ? '#00ff87' : '#00d4ff', border: `1px solid ${savedTactic ? '#00ff87' : '#00d4ff'}44`, fontFamily: 'Barlow Condensed, sans-serif' }}
          >
            <Save size={14} />
            {savedTactic ? 'SAVED ✓' : 'SAVE TACTIC'}
          </motion.button>
        </div>
      </div>

      {/* Counter tactic AI */}
      <div className="glass-card p-6" style={{ border: '1px solid rgba(123,47,255,0.3)' }}>
        <div className="flex items-center gap-3 mb-5">
          <Lightbulb size={18} color="#7b2fff" />
          <h3 className="text-xl font-bebas gradient-text-purple" style={{ fontFamily: 'Bebas Neue, cursive' }}>
            AI COUNTER-TACTIC
          </h3>
          <span className="text-xs px-2 py-0.5 rounded-full font-mono"
            style={{ background: 'rgba(123,47,255,0.2)', color: '#7b2fff', fontFamily: 'DM Mono, monospace' }}>POWERED BY PITCH IQ</span>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-5">
          <div>
            <p className="text-xs text-gray-500 font-mono mb-2 uppercase" style={{ fontFamily: 'DM Mono, monospace' }}>Opponent&apos;s Formation</p>
            <div className="flex gap-2 flex-wrap">
              {formationList.map(f => (
                <button key={f}
                  onClick={() => { setOpponentFormation(f); setShowCounter(false); }}
                  className="px-3 py-1.5 rounded-lg text-sm font-bebas transition-all"
                  style={{
                    fontFamily: 'Bebas Neue, cursive',
                    background: opponentFormation === f ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.03)',
                    color: opponentFormation === f ? '#ef4444' : '#6b7280',
                    border: `1px solid ${opponentFormation === f ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.05)'}`,
                  }}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-end">
            <motion.button
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => setShowCounter(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-bebas text-lg w-full justify-center"
              style={{ background: 'linear-gradient(135deg, rgba(123,47,255,0.3), rgba(0,212,255,0.2))', color: '#fff', border: '1px solid rgba(123,47,255,0.5)', fontFamily: 'Bebas Neue, cursive', boxShadow: '0 0 20px rgba(123,47,255,0.2)' }}
            >
              <Shuffle size={16} />
              GENERATE COUNTER
            </motion.button>
          </div>
        </div>

        {showCounter && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="flex items-center gap-3 p-4 rounded-xl"
              style={{ background: 'rgba(123,47,255,0.1)', border: '1px solid rgba(123,47,255,0.2)' }}>
              <div>
                <p className="text-xs text-gray-500 font-mono mb-1" style={{ fontFamily: 'DM Mono, monospace' }}>RECOMMENDED COUNTER</p>
                <div className="flex items-center gap-3">
                  <span className="text-red-400 text-sm font-mono line-through opacity-60" style={{ fontFamily: 'DM Mono, monospace' }}>{opponentFormation}</span>
                  <span className="text-gray-500">→</span>
                  <span className="text-3xl font-bebas gradient-text-purple" style={{ fontFamily: 'Bebas Neue, cursive' }}>{tactic.recommend}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {tactic.tips.map((tip, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-3 p-3 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(123,47,255,0.15)' }}>
                  <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5"
                    style={{ background: 'rgba(123,47,255,0.3)', color: '#7b2fff', fontFamily: 'DM Mono, monospace' }}>{i + 1}</span>
                  <p className="text-sm text-gray-300 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{tip}</p>
                </motion.div>
              ))}
            </div>

            <div className="p-4 rounded-xl"
              style={{ background: 'linear-gradient(135deg, rgba(123,47,255,0.1), rgba(0,212,255,0.05))', border: '1px solid rgba(123,47,255,0.2)' }}>
              <p className="text-sm font-barlow text-gray-200" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>
                <span className="font-bold text-[#7b2fff]">Bottom line: </span>{tactic.verdict}
              </p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Press triggers */}
      <div className="glass-card p-6" style={{ border: '1px solid rgba(0,255,135,0.15)' }}>
        <h3 className="text-xl font-bebas gradient-text mb-5" style={{ fontFamily: 'Bebas Neue, cursive' }}>
          PRESS TRIGGERS
        </h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { trigger: 'GK has ball', action: 'Press immediately, force long ball', intensity: 'HIGH' },
            { trigger: 'CB under pressure', action: 'Send striker to press, cut passing lanes', intensity: 'HIGH' },
            { trigger: 'Defensive midfielder receives', action: 'Double press, no time to turn', intensity: 'MED' },
            { trigger: 'Ball goes wide', action: 'Aggressive press on winger + near CM', intensity: 'HIGH' },
            { trigger: 'After losing possession', action: 'Immediate counter-press for 5 seconds', intensity: 'MAX' },
            { trigger: 'Set piece situation', action: 'Drop into shape, deny second balls', intensity: 'LOW' },
          ].map((item, i) => (
            <motion.div key={i} whileHover={{ scale: 1.02 }}
              className="p-3 rounded-xl flex items-start gap-3"
              style={{ background: 'rgba(0,255,135,0.03)', border: '1px solid rgba(0,255,135,0.1)' }}>
              <span className="text-xs px-1.5 py-0.5 rounded font-bold font-mono mt-0.5 flex-shrink-0"
                style={{
                  background: item.intensity === 'MAX' ? 'rgba(239,68,68,0.2)' : item.intensity === 'HIGH' ? 'rgba(245,158,11,0.2)' : 'rgba(0,255,135,0.15)',
                  color: item.intensity === 'MAX' ? '#ef4444' : item.intensity === 'HIGH' ? '#f59e0b' : '#00ff87',
                  fontFamily: 'DM Mono, monospace',
                }}>
                {item.intensity}
              </span>
              <div>
                <p className="text-xs font-bold text-white mb-0.5 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{item.trigger}</p>
                <p className="text-xs text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>{item.action}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
