import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, Play, RotateCcw, Cpu, Flag, PenTool } from 'lucide-react';
import { formations } from '../data/formations';
// players removed
import { useAppStore } from '../store/appStore';

const formationList = Object.keys(formations);
const posColors = { ST: '#ef4444', LW: '#ef4444', RW: '#ef4444', CAM: '#f59e0b', CM: '#f59e0b', CDM: '#f59e0b', AM: '#f59e0b', DM: '#f59e0b', CB: '#3b82f6', LB: '#3b82f6', RB: '#3b82f6', LWB: '#3b82f6', RWB: '#3b82f6', GK: '#8b5cf6', RM: '#ef4444', LM: '#ef4444' };

const counterPlans = {
  '4-3-3 high press': { recommend: '4-2-3-1', zones: ['right-channel', 'left-channel'], instructions: ['Double pivot neutralizes their press midfield', 'AM drops to link play and draw their CDM out of position', 'Exploit channels early with quick vertical passes'], verdict: "Their high press leaves the channels open. Double pivot + quick AM link-up = cooked fr fr 🔥" },
  '4-4-2 flat':       { recommend: '4-3-3',   zones: ['central-attack', 'attacking-third'], instructions: ['Triangle midfield outnumbers their flat 2', 'Wide forwards exploit massive gaps between their lines', 'High press forces errors in their rigid shape'], verdict: "Flat 4-4-2 is ancient. Midfield triangle eats them alive no cap 💀" },
  '5-3-2 low block':  { recommend: '3-4-3',   zones: ['right-wing', 'left-wing'],  instructions: ['3 CBs allow WBs to overlap aggressively all game', 'Diagonal switches exploit gaps between their wing-backs and CB', 'Patience in build-up — draw them out then strike quick'], verdict: "Low blocks fear aggressive WBs and diagonal switches. This is how you break them open fr" },
  '3-5-2 wingbacks':  { recommend: '4-3-3',   zones: ['right-wing', 'left-wing'],  instructions: ['Target the space behind their WBs when they push forward', 'Hold wide and draw the WBs before switching quickly', 'Press their 3 CBs high — force long balls they can\'t play'], verdict: "Their WBs are everywhere in attack but exposed on the counter. Exploit it hard 🔥" },
  '4-2-3-1':          { recommend: '3-5-2',   zones: ['deep-midfield', 'right-channel'], instructions: ['WBs create width their 2-man midfield can\'t cover', 'Their double pivot gets bypassed by WB overlaps constantly', '3 strikers vs 3 CBs — numerical equality creates chaos'], verdict: "WBs dominate their narrow midfield. They won\'t know who to press. Built different shape fr ⚡" },
};

const setRoutines = {
  corner: [
    { from: { x: 96, y: 8 }, to: { x: 68, y: 20 }, player: 'Corner taker', run: true, color: '#00ff87' },
    { from: { x: 60, y: 24 }, to: { x: 75, y: 15 }, player: 'Near post run', run: true, color: '#00d4ff' },
    { from: { x: 55, y: 28 }, to: { x: 65, y: 12 }, player: 'Far post attack', run: true, color: '#7b2fff' },
  ],
  freekick: [
    { from: { x: 65, y: 22 }, to: { x: 70, y: 15 }, player: 'Direct attempt', run: false, color: '#00ff87' },
    { from: { x: 58, y: 22 }, to: { x: 55, y: 18 }, player: 'Short pass option', run: false, color: '#00d4ff' },
    { from: { x: 50, y: 28 }, to: { x: 60, y: 16 }, player: 'Dummy runner', run: true, color: '#f59e0b' },
  ],
  throwin: [
    { from: { x: 2, y: 35 }, to: { x: 10, y: 40 }, player: 'Short option', run: false, color: '#00ff87' },
    { from: { x: 2, y: 35 }, to: { x: 20, y: 32 }, player: 'Medium throw', run: false, color: '#00d4ff' },
  ],
};

function AnimatedArrow({ from, to, color, animated }) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  return (
    <g>
      <motion.line
        x1={from.x} y1={from.y} x2={from.x} y2={from.y}
        stroke={color} strokeWidth="0.8" strokeDasharray="2 1.5" opacity={0.9}
        animate={{ x2: to.x, y2: to.y }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        style={{ filter: `drop-shadow(0 0 3px ${color})` }}
      />
      <motion.polygon
        points="0,-1 2,1 -2,1"
        fill={color}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0 }}
        style={{ filter: `drop-shadow(0 0 3px ${color})` }}
        transform={`translate(${to.x},${to.y}) rotate(${angle + 90})`}
      />
      {animated && (
        <motion.circle r="1.5" fill={color}
          animate={{ x: [from.x, to.x], y: [from.y, to.y] }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.1 }}
          style={{ filter: `drop-shadow(0 0 4px ${color})` }}
        />
      )}
    </g>
  );
}

export default function TacticalSandbox() {
  const { selectedFormation, setFormation } = useAppStore();
  const [mode, setMode] = useState('builder'); // builder | press | setpiece | counter
  const [pressZones, setPressZones] = useState([]);
  const [isPressing, setIsPressing] = useState(false);
  const [setPieceType, setSetPieceType] = useState('corner');
  const [animating, setAnimating] = useState(false);
  const [savedRoutines, setSavedRoutines] = useState(['Routine Alpha', 'Late Corner']);
  const [counterInput, setCounterInput] = useState('4-3-3 high press');
  const [counterResult, setCounterResult] = useState(null);
  const [savedTactic, setSavedTactic] = useState(false);
  const pitchRef = useRef(null);

  const positions = formations[selectedFormation]?.positions || [];

  const handlePitchClick = useCallback((e) => {
    if (mode !== 'press') return;
    const rect = pitchRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    if (pressZones.length < 3) {
      setPressZones(z => [...z, { x, y, id: Date.now(), label: `Zone ${z.length + 1}` }]);
    }
  }, [mode, pressZones.length]);

  const runAnimation = () => { setAnimating(false); setTimeout(() => setAnimating(true), 100); };
  const getCounter = () => setCounterResult(counterPlans[counterInput] || counterPlans['4-3-3 high press']);

  const pulseZones = counterResult?.zones || [];

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-1 h-6 rounded-full" style={{ background: 'linear-gradient(180deg, #00d4ff, #7b2fff)' }} />
          <h1 className="text-4xl font-bebas neon-text-cyan" style={{ fontFamily: 'Bebas Neue, cursive' }}>TACTICAL SANDBOX</h1>
          <span className="text-xs px-2 py-0.5 rounded font-mono" style={{ background: 'rgba(0,212,255,0.15)', color: '#00d4ff', fontFamily: 'DM Mono, monospace' }}>FLAGSHIP</span>
        </div>
        <p className="text-gray-500 text-sm font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>drag players · draw press zones · animate set pieces · counter any formation</p>
      </div>

      {/* Mode tabs */}
      <div className="flex gap-2 flex-wrap">
        {[
          { id: 'builder', label: 'Formation Builder', icon: Flag },
          { id: 'press', label: 'Press Designer', icon: PenTool },
          { id: 'setpiece', label: 'Set Pieces', icon: Play },
          { id: 'counter', label: 'Counter AI', icon: Cpu },
        ].map(({ id, label, icon: Icon }) => (
          <motion.button key={id} whileTap={{ scale: 0.95 }} onClick={() => setMode(id)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-barlow font-semibold text-sm"
            style={{ fontFamily: 'Barlow Condensed, sans-serif', background: mode === id ? 'rgba(0,212,255,0.15)' : 'rgba(255,255,255,0.03)', color: mode === id ? '#00d4ff' : '#6b7280', border: `1px solid ${mode === id ? 'rgba(0,212,255,0.4)' : 'rgba(255,255,255,0.06)'}`, boxShadow: mode === id ? '0 0 16px rgba(0,212,255,0.2)' : 'none' }}>
            <Icon size={13} /> {label}
          </motion.button>
        ))}
      </div>

      {/* FORMATION BUILDER */}
      {mode === 'builder' && (
        <motion.div key="builder" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          {/* Formation selector */}
          <div className="glass-card p-4" style={{ border: '1px solid rgba(0,212,255,0.2)' }}>
            <p className="text-xs text-gray-500 font-mono mb-3 uppercase tracking-wider" style={{ fontFamily: 'DM Mono, monospace' }}>Select Formation</p>
            <div className="flex gap-2 flex-wrap">
              {formationList.map(f => (
                <motion.button key={f} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => setFormation(f)}
                  className="px-4 py-2 rounded-xl font-bebas text-base"
                  style={{ fontFamily: 'Bebas Neue, cursive', background: selectedFormation === f ? 'linear-gradient(135deg, #00d4ff, #7b2fff)' : 'rgba(255,255,255,0.04)', color: selectedFormation === f ? '#0a0a0f' : '#9ca3af', border: `1px solid ${selectedFormation === f ? 'transparent' : 'rgba(255,255,255,0.08)'}`, boxShadow: selectedFormation === f ? '0 0 16px rgba(0,212,255,0.4)' : 'none' }}>
                  {f}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Pitch */}
          <div className="glass-card overflow-hidden" style={{ border: '1px solid rgba(0,255,135,0.15)' }}>
            <div ref={pitchRef} className="relative cursor-crosshair select-none" style={{ paddingTop: '62%', background: 'linear-gradient(180deg, #061808 0%, #041206 100%)' }}>
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 62" preserveAspectRatio="none">
                <rect x="2" y="2" width="96" height="58" fill="none" stroke="rgba(0,255,135,0.18)" strokeWidth="0.5" />
                <line x1="50" y1="2" x2="50" y2="60" stroke="rgba(0,255,135,0.12)" strokeWidth="0.4" />
                <circle cx="50" cy="31" r="10" fill="none" stroke="rgba(0,255,135,0.12)" strokeWidth="0.4" />
                <circle cx="50" cy="31" r="0.8" fill="rgba(0,255,135,0.4)" />
                <rect x="30" y="2" width="40" height="14" fill="none" stroke="rgba(0,255,135,0.12)" strokeWidth="0.4" />
                <rect x="30" y="46" width="40" height="14" fill="none" stroke="rgba(0,255,135,0.12)" strokeWidth="0.4" />
                <rect x="40" y="2" width="20" height="6" fill="none" stroke="rgba(0,255,135,0.08)" strokeWidth="0.3" />
                <rect x="40" y="54" width="20" height="6" fill="none" stroke="rgba(0,255,135,0.08)" strokeWidth="0.3" />
                {/* Corner arcs */}
                {[[2,2],[98,2],[2,60],[98,60]].map(([cx,cy],i) => (
                  <path key={i} d={`M${cx + (cx < 50 ? 2 : -2)},${cy} a2,2 0 0,${cx < 50 ? 0 : 1} ${cx < 50 ? 2 : -2},${cy < 31 ? 2 : -2}`} fill="none" stroke="rgba(0,255,135,0.1)" strokeWidth="0.3" />
                ))}
              </svg>

              {positions.map((pos, i) => {
                const player = players[i] || players[i % players.length];
                const color = posColors[pos.label] || '#6b7280';
                return (
                  <motion.div key={`${selectedFormation}-${pos.id}`}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20, delay: i * 0.04 }}
                    className="absolute flex flex-col items-center z-10 cursor-grab active:cursor-grabbing"
                    style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: 'translate(-50%,-50%)' }}>
                    <motion.div
                      whileHover={{ scale: 1.15 }}
                      className="w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-[9px] font-bold"
                      style={{ background: `${color}25`, border: `2px solid ${color}`, boxShadow: `0 0 12px ${color}66`, color, fontFamily: 'DM Mono, monospace' }}>
                      {player?.name?.split(' ').slice(-1)[0]?.slice(0, 3).toUpperCase() || pos.label}
                    </motion.div>
                    <div className="mt-0.5 text-[9px] px-1.5 rounded font-bold"
                      style={{ background: `${color}22`, color, fontFamily: 'DM Mono, monospace' }}>
                      {player?.rating || '??'}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="p-3 flex items-center justify-between border-t border-[rgba(0,212,255,0.08)]">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>Active:</span>
                <span className="text-lg font-bebas neon-text-cyan" style={{ fontFamily: 'Bebas Neue, cursive' }}>{selectedFormation}</span>
              </div>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={() => { setSavedTactic(true); setTimeout(() => setSavedTactic(false), 2000); }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold"
                style={{ background: savedTactic ? 'rgba(0,255,135,0.15)' : 'rgba(0,212,255,0.1)', color: savedTactic ? '#00ff87' : '#00d4ff', border: `1px solid ${savedTactic ? 'rgba(0,255,135,0.3)' : 'rgba(0,212,255,0.3)'}`, fontFamily: 'Barlow Condensed, sans-serif' }}>
                <Save size={13} />
                {savedTactic ? 'SAVED ✓' : 'SAVE TACTIC'}
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}

      {/* PRESS DESIGNER */}
      {mode === 'press' && (
        <motion.div key="press" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="glass-card p-4" style={{ border: '1px solid rgba(245,158,11,0.2)' }}>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="font-bebas text-lg" style={{ fontFamily: 'Bebas Neue, cursive', color: '#f59e0b' }}>PRESS TRIGGER DESIGNER</h3>
                <p className="text-xs text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>click on the pitch to place press trigger zones (max 3)</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setPressZones([])}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-gray-400 hover:text-white transition-colors"
                  style={{ background: 'rgba(255,255,255,0.05)', fontFamily: 'Barlow Condensed, sans-serif' }}>
                  <RotateCcw size={11} /> Clear
                </button>
              </div>
            </div>
          </div>

          <div className="glass-card overflow-hidden" style={{ border: '1px solid rgba(245,158,11,0.15)' }}>
            <div ref={pitchRef} onClick={handlePitchClick}
              className="relative cursor-crosshair select-none"
              style={{ paddingTop: '62%', background: 'linear-gradient(180deg, #061808 0%, #041206 100%)' }}>
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 62" preserveAspectRatio="none">
                <rect x="2" y="2" width="96" height="58" fill="none" stroke="rgba(0,255,135,0.18)" strokeWidth="0.5" />
                <line x1="50" y1="2" x2="50" y2="60" stroke="rgba(0,255,135,0.12)" strokeWidth="0.3" />
                <circle cx="50" cy="31" r="10" fill="none" stroke="rgba(0,255,135,0.1)" strokeWidth="0.3" />
                <rect x="30" y="2" width="40" height="14" fill="none" stroke="rgba(0,255,135,0.1)" strokeWidth="0.3" />
                <rect x="30" y="46" width="40" height="14" fill="none" stroke="rgba(0,255,135,0.1)" strokeWidth="0.3" />
                {/* Press zones */}
                {pressZones.map((zone, i) => (
                  <g key={zone.id}>
                    <motion.circle
                      cx={zone.x} cy={zone.y} r="12"
                      fill="rgba(245,158,11,0.18)"
                      stroke="#f59e0b" strokeWidth="0.8" strokeDasharray="2 1"
                      initial={{ r: 0, opacity: 0 }}
                      animate={{ r: 12, opacity: 1 }}
                      style={{ filter: 'drop-shadow(0 0 4px rgba(245,158,11,0.6))' }}
                    />
                    <text x={zone.x} y={zone.y + 0.5} textAnchor="middle" dominantBaseline="middle" fontSize="3.5" fill="#f59e0b" fontFamily="DM Mono, monospace" fontWeight="bold">
                      {zone.label}
                    </text>
                  </g>
                ))}
              </svg>

              {/* Players */}
              {positions.map((pos, i) => {
                const color = posColors[pos.label] || '#6b7280';
                return (
                  <div key={pos.id} className="absolute flex items-center justify-center z-10"
                    style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: 'translate(-50%,-50%)' }}>
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-[8px] font-bold"
                      style={{ background: `${color}20`, border: `1.5px solid ${color}99`, color, fontFamily: 'DM Mono, monospace' }}>
                      {pos.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {pressZones.length > 0 && (
            <div className="space-y-2">
              {pressZones.map((zone, i) => (
                <motion.div key={zone.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-3 p-3 rounded-xl"
                  style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)' }}>
                  <span className="text-xs font-bold font-mono px-2 py-0.5 rounded" style={{ background: 'rgba(245,158,11,0.2)', color: '#f59e0b', fontFamily: 'DM Mono, monospace' }}>
                    {zone.label}
                  </span>
                  <span className="text-xs text-gray-400 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
                    Position: ({zone.x.toFixed(0)}%, {zone.y.toFixed(0)}%)
                  </span>
                  <span className="text-xs text-gray-500 font-barlow ml-auto" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>
                    {i === 0 ? 'High Press Trigger — activate when opp receives in this zone' : i === 1 ? 'Mid-block recovery trigger — press immediately on ball receipt' : 'Wide press channel — cut off escape routes'}
                  </span>
                  <button onClick={() => setPressZones(z => z.filter(x => x.id !== zone.id))} className="text-gray-600 hover:text-red-400 transition-colors text-xs">✕</button>
                </motion.div>
              ))}
              <div className="text-xs text-gray-600 font-mono text-center" style={{ fontFamily: 'DM Mono, monospace' }}>
                {pressZones.length}/3 zones placed
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* SET PIECE ANIMATOR */}
      {mode === 'setpiece' && (
        <motion.div key="setpiece" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="flex gap-2 items-center flex-wrap">
            {['corner', 'freekick', 'throwin'].map(t => (
              <button key={t} onClick={() => { setSetPieceType(t); setAnimating(false); }}
                className="px-4 py-2 rounded-xl font-bebas text-base capitalize"
                style={{ fontFamily: 'Bebas Neue, cursive', background: setPieceType === t ? 'rgba(0,255,135,0.15)' : 'rgba(255,255,255,0.03)', color: setPieceType === t ? '#00ff87' : '#6b7280', border: `1px solid ${setPieceType === t ? 'rgba(0,255,135,0.35)' : 'rgba(255,255,255,0.06)'}` }}>
                {t === 'freekick' ? 'Free Kick' : t === 'throwin' ? 'Throw-in' : 'Corner'}
              </button>
            ))}
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={runAnimation}
              className="flex items-center gap-2 px-5 py-2 rounded-xl font-bebas text-base ml-auto"
              style={{ background: 'linear-gradient(135deg, #00ff87, #00d4ff)', color: '#0a0a0f', fontFamily: 'Bebas Neue, cursive' }}>
              <Play size={13} /> ANIMATE
            </motion.button>
          </div>

          <div className="glass-card overflow-hidden" style={{ border: '1px solid rgba(0,255,135,0.15)' }}>
            <div className="relative" style={{ paddingTop: '62%', background: 'linear-gradient(180deg, #061808 0%, #041206 100%)' }}>
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 62" preserveAspectRatio="none">
                <rect x="2" y="2" width="96" height="58" fill="none" stroke="rgba(0,255,135,0.18)" strokeWidth="0.5" />
                <line x1="50" y1="2" x2="50" y2="60" stroke="rgba(0,255,135,0.12)" strokeWidth="0.3" />
                <circle cx="50" cy="31" r="10" fill="none" stroke="rgba(0,255,135,0.1)" strokeWidth="0.3" />
                <rect x="30" y="2" width="40" height="14" fill="none" stroke="rgba(0,255,135,0.12)" strokeWidth="0.4" />
                <rect x="30" y="46" width="40" height="14" fill="none" stroke="rgba(0,255,135,0.1)" strokeWidth="0.3" />

                {animating && setRoutines[setPieceType]?.map((route, i) => (
                  <AnimatedArrow key={`${setPieceType}-${i}-${animating}`}
                    from={route.from} to={route.to}
                    color={route.color} animated={route.run} />
                ))}
              </svg>

              {/* Player positions for context */}
              {positions.slice(0, 7).map((pos, i) => {
                const color = posColors[pos.label] || '#6b7280';
                return (
                  <div key={pos.id} className="absolute z-10"
                    style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: 'translate(-50%,-50%)' }}>
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-[8px] font-bold"
                      style={{ background: `${color}20`, border: `1.5px solid ${color}80`, color, fontFamily: 'DM Mono, monospace' }}>
                      {pos.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Route legend + saved routines */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="glass-card p-4" style={{ border: '1px solid rgba(0,255,135,0.12)' }}>
              <p className="text-xs font-bold text-gray-400 font-mono mb-3 uppercase" style={{ fontFamily: 'DM Mono, monospace' }}>
                {setPieceType === 'corner' ? 'Corner' : setPieceType === 'freekick' ? 'Free Kick' : 'Throw-in'} Routes
              </p>
              {setRoutines[setPieceType]?.map((r, i) => (
                <div key={i} className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-1 rounded" style={{ background: r.color }} />
                  <span className="text-xs text-gray-400 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
                    {r.run ? '→ Run: ' : '⚽ Ball: '}{r.player}
                  </span>
                </div>
              ))}
            </div>
            <div className="glass-card p-4" style={{ border: '1px solid rgba(0,212,255,0.12)' }}>
              <p className="text-xs font-bold text-gray-400 font-mono mb-3 uppercase" style={{ fontFamily: 'DM Mono, monospace' }}>Saved Routines</p>
              {savedRoutines.map((r, i) => (
                <div key={i} className="flex items-center justify-between py-1.5 border-b border-[rgba(255,255,255,0.04)] last:border-0">
                  <span className="text-xs text-gray-300 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{r}</span>
                  <button className="text-[10px] text-[#00d4ff] font-mono hover:text-[#00ff87] transition-colors" style={{ fontFamily: 'DM Mono, monospace' }}>Load</button>
                </div>
              ))}
              <button onClick={() => setSavedRoutines(r => [...r, `Routine ${String.fromCharCode(65 + r.length)}`])}
                className="text-xs text-gray-600 hover:text-[#00ff87] transition-colors mt-2 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
                + Save current as new routine
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* COUNTER-FORMATION AI */}
      {mode === 'counter' && (
        <motion.div key="counter" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="glass-card p-5" style={{ border: '1px solid rgba(123,47,255,0.3)' }}>
            <div className="flex items-center gap-2 mb-4">
              <Cpu size={16} color="#7b2fff" />
              <h3 className="text-xl font-bebas gradient-text-purple" style={{ fontFamily: 'Bebas Neue, cursive' }}>COUNTER-FORMATION AI</h3>
              <span className="text-[10px] px-2 py-0.5 rounded font-mono" style={{ background: 'rgba(123,47,255,0.2)', color: '#7b2fff', fontFamily: 'DM Mono, monospace' }}>PITCH IQ BRAIN</span>
            </div>

            <div className="flex gap-3 mb-4 flex-wrap">
              {Object.keys(counterPlans).map(plan => (
                <button key={plan} onClick={() => { setCounterInput(plan); setCounterResult(null); }}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-all capitalize"
                  style={{ background: counterInput === plan ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.03)', color: counterInput === plan ? '#ef4444' : '#6b7280', border: `1px solid ${counterInput === plan ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.06)'}`, fontFamily: 'DM Mono, monospace' }}>
                  {plan}
                </button>
              ))}
            </div>

            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={getCounter}
              className="w-full py-3 rounded-xl font-bebas text-xl flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, rgba(123,47,255,0.3), rgba(0,212,255,0.2))', color: '#fff', border: '1px solid rgba(123,47,255,0.5)', fontFamily: 'Bebas Neue, cursive' }}>
              <Cpu size={16} /> GET COUNTER PLAN
            </motion.button>
          </div>

          <AnimatePresence>
            {counterResult && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="glass-card p-5" style={{ border: '1px solid rgba(123,47,255,0.25)' }}>
                  <div className="flex items-center gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-500 font-mono mb-1" style={{ fontFamily: 'DM Mono, monospace' }}>VS THEIR {counterInput.toUpperCase()}</p>
                      <div className="flex items-center gap-3">
                        <span className="text-red-400 text-base font-mono line-through opacity-50" style={{ fontFamily: 'DM Mono, monospace' }}>{counterInput.split(' ')[0]}</span>
                        <span className="text-gray-400">→</span>
                        <span className="text-4xl font-bebas gradient-text-purple" style={{ fontFamily: 'Bebas Neue, cursive' }}>{counterResult.recommend}</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 mb-4">
                    {counterResult.instructions.map((inst, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-start gap-2 p-2.5 rounded-lg"
                        style={{ background: 'rgba(123,47,255,0.08)', border: '1px solid rgba(123,47,255,0.15)' }}>
                        <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5"
                          style={{ background: 'rgba(123,47,255,0.3)', color: '#7b2fff', fontFamily: 'DM Mono, monospace' }}>{i + 1}</span>
                        <p className="text-sm text-gray-300 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{inst}</p>
                      </motion.div>
                    ))}
                  </div>
                  <div className="p-3 rounded-xl" style={{ background: 'rgba(0,255,135,0.06)', border: '1px solid rgba(0,255,135,0.15)' }}>
                    <p className="text-sm text-gray-200 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>
                      <span className="text-[#00ff87] font-bold">Bottom line: </span>{counterResult.verdict}
                    </p>
                  </div>
                </div>

                {/* Pitch with exploit zones */}
                <div className="glass-card overflow-hidden" style={{ border: '1px solid rgba(245,158,11,0.2)' }}>
                  <div className="p-3 border-b border-[rgba(245,158,11,0.08)]">
                    <p className="text-sm font-bebas text-yellow-400" style={{ fontFamily: 'Bebas Neue, cursive' }}>ZONES TO EXPLOIT — pulsing amber</p>
                  </div>
                  <div className="relative" style={{ paddingTop: '58%', background: 'linear-gradient(180deg, #0a1200, #060e00)' }}>
                    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 58" preserveAspectRatio="none">
                      <rect x="2" y="2" width="96" height="54" fill="none" stroke="rgba(0,255,135,0.15)" strokeWidth="0.4" />
                      <line x1="50" y1="2" x2="50" y2="56" stroke="rgba(0,255,135,0.1)" strokeWidth="0.3" />
                      <circle cx="50" cy="29" r="9" fill="none" stroke="rgba(0,255,135,0.1)" strokeWidth="0.3" />
                      <rect x="30" y="2" width="40" height="13" fill="none" stroke="rgba(0,255,135,0.1)" strokeWidth="0.3" />
                      {/* Exploit zones */}
                      {counterResult.zones.map((zone, i) => {
                        const zPos = { 'right-channel': {x:80,y:35}, 'left-channel':{x:20,y:35}, 'central-attack':{x:50,y:28}, 'attacking-third':{x:50,y:20}, 'right-wing':{x:82,y:25}, 'left-wing':{x:18,y:25}, 'deep-midfield':{x:50,y:42} }[zone] || {x:50,y:30};
                        return (
                          <g key={zone}>
                            <circle cx={zPos.x} cy={zPos.y} r="14" fill="rgba(245,158,11,0.12)" stroke="#f59e0b" strokeWidth="0.8" strokeDasharray="3 2">
                              <animate attributeName="r" values="14;16;14" dur="2s" repeatCount="indefinite" />
                              <animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite" />
                            </circle>
                            <text x={zPos.x} y={zPos.y + 0.5} textAnchor="middle" dominantBaseline="middle" fontSize="3" fill="#f59e0b" fontFamily="DM Mono, monospace" fontWeight="bold">
                              EXPLOIT
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
