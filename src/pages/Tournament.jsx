import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { getCLBracket } from '../services/footballApi';
import TeamLogo from '../components/ui/TeamLogo';

const TOURNAMENTS = [
  { id: 'CL',   name: 'Champions League',  flag: '🇪🇺', color: '#001E62' },
  { id: 'EL',   name: 'Europa League',     flag: '🇪🇺', color: '#FF6700' },
  { id: 'FA',   name: 'FA Cup',            flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', color: '#3D195B' },
  { id: 'COPA', name: 'Copa Libertadores', flag: '🌎', color: '#FFC72C' },
];

const STAGES = ['Group Stage', 'Round of 16', 'Quarter Finals', 'Semi Finals', 'Final'];

// ── Shared TBD placeholder ─────────────────────────────────────────────────
function TBDCard({ label = 'TBD', minH = 104 }) {
  return (
    <div className="rounded-xl flex items-center justify-center text-gray-700 text-xs font-mono"
      style={{ minWidth: 200, minHeight: minH, border: '1px dashed rgba(255,255,255,0.07)' }}>
      {label}
    </div>
  );
}

// ── Knockout tie card (2-leg) ──────────────────────────────────────────────
function TieCard({ tie, highlight, onSelect, roundLabel }) {
  if (!tie) return <TBDCard />;

  const l1h = tie.leg1?.homeScore ?? null;
  const l1a = tie.leg1?.awayScore ?? null;
  const l2h = tie.leg2?.homeScore ?? null;
  const l2a = tie.leg2?.awayScore ?? null;
  const aggH = (l1h ?? 0) + (l2h ?? 0);
  const aggA = (l1a ?? 0) + (l2a ?? 0);
  const hasResult = l1h !== null;
  const homeWon = hasResult && aggH > aggA;
  const awayWon = hasResult && aggA > aggH;
  const isLit = highlight && (highlight === tie.home || highlight === tie.away);
  const nextDate = (tie.leg2?.status === 'NS' && tie.leg2?.date)
    || (tie.leg1?.status === 'NS' && tie.leg1?.date)
    || null;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      onClick={() => onSelect?.(tie)}
      className="rounded-xl overflow-hidden cursor-pointer transition-all"
      style={{
        background: isLit ? 'rgba(0,255,135,0.08)' : 'rgba(255,255,255,0.04)',
        border: isLit ? '1px solid rgba(0,255,135,0.4)' : '1px solid rgba(255,255,255,0.08)',
        boxShadow: isLit ? '0 0 16px rgba(0,255,135,0.12)' : 'none',
        minWidth: 200,
      }}
    >
      <div className="text-[9px] text-gray-600 font-mono px-3 pt-2 pb-0.5">{roundLabel}</div>
      {[
        { name: tie.home, logo: tie.homeLogo, agg: aggH, won: homeWon },
        { name: tie.away, logo: tie.awayLogo, agg: aggA, won: awayWon },
      ].map((t, i) => (
        <div key={i} className="flex items-center gap-2 px-3 py-2"
          style={{ borderTop: i === 1 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
          <TeamLogo name={t.name || ''} src={t.logo} size={20} />
          <span className="text-xs font-barlow flex-1 truncate"
            style={{
              color: highlight === t.name ? '#00ff87'
                   : t.won ? '#ffffff'
                   : hasResult ? '#6b7280'
                   : '#d1d5db',
              fontWeight: t.won || highlight === t.name ? 700 : 400,
            }}>
            {t.name || 'TBD'}
          </span>
          {hasResult && (
            <span className="font-mono text-sm font-bold" style={{ color: t.won ? '#00ff87' : '#6b7280' }}>
              {t.agg}
            </span>
          )}
        </div>
      ))}
      {nextDate && (
        <div className="text-[9px] text-gray-700 font-mono px-3 pb-2">
          {new Date(nextDate + 'T00:00:00').toLocaleDateString([], { month: 'short', day: 'numeric' })}
        </div>
      )}
    </motion.div>
  );
}

// ── Final match card (single leg) ─────────────────────────────────────────
function FinalCard({ match, highlight }) {
  if (!match) return <TBDCard label="Final TBD" minH={80} />;
  const hasScore = match.homeScore !== null;
  const homeWon = hasScore && match.homeScore > match.awayScore;
  const awayWon = hasScore && match.awayScore > match.homeScore;

  return (
    <div className="rounded-xl overflow-hidden"
      style={{
        background: 'rgba(255,215,0,0.05)',
        border: '1px solid rgba(255,215,0,0.22)',
        minWidth: 210,
      }}>
      {[
        { name: match.home, logo: match.homeLogo, score: match.homeScore, won: homeWon },
        { name: match.away, logo: match.awayLogo, score: match.awayScore, won: awayWon },
      ].map((t, i) => (
        <div key={i} className="flex items-center gap-2 px-3 py-2.5"
          style={{ borderTop: i === 1 ? '1px solid rgba(255,215,0,0.08)' : 'none' }}>
          <TeamLogo name={t.name || ''} src={t.logo} size={22} />
          <span className="text-xs font-barlow flex-1 truncate"
            style={{
              color: highlight === t.name ? '#00ff87'
                   : t.won ? '#ffffff'
                   : hasScore ? '#6b7280'
                   : '#d1d5db',
              fontWeight: t.won || highlight === t.name ? 700 : 400,
            }}>
            {t.name || 'TBD'}
          </span>
          {hasScore && (
            <span className="font-mono text-sm font-bold" style={{ color: t.won ? '#fbbf24' : '#6b7280' }}>
              {t.score}
            </span>
          )}
        </div>
      ))}
      {match.date && !hasScore && (
        <div className="text-[9px] text-gray-700 font-mono px-3 pb-2">
          {new Date(match.date + 'T00:00:00').toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
      )}
    </div>
  );
}

// ── SVG bracket connector ──────────────────────────────────────────────────
// viewBox="0 0 100 100" + preserveAspectRatio="none" so coordinates are %-based
// and the SVG stretches vertically to match the QF column height.
// y=25 ≈ QF1 center, y=75 ≈ QF2 center, y=50 = midpoint → SF
function Connector({ dir = 'ltr' }) {
  const fromX = dir === 'ltr' ? 0 : 100;
  const midX  = 50;
  const toX   = dir === 'ltr' ? 100 : 0;
  const stroke = 'rgba(255,255,255,0.13)';
  return (
    <svg width="48" style={{ alignSelf: 'stretch', flexShrink: 0 }}
      viewBox="0 0 100 100" preserveAspectRatio="none">
      <line x1={fromX} y1="25" x2={midX} y2="25" stroke={stroke} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <line x1={midX}  y1="25" x2={midX} y2="75" stroke={stroke} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <line x1={fromX} y1="75" x2={midX} y2="75" stroke={stroke} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <line x1={midX}  y1="50" x2={toX}  y2="50" stroke={stroke} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

// ── Horizontal connector line ──────────────────────────────────────────────
function HLine() {
  return (
    <div className="flex items-center" style={{ flexShrink: 0 }}>
      <div className="w-10 h-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
    </div>
  );
}

// ── Main bracket view ──────────────────────────────────────────────────────
function BracketView({ bracket, loading }) {
  const [highlight, setHighlight] = useState(null);
  const [selectedTie, setSelectedTie] = useState(null);

  if (loading) {
    return (
      <div className="overflow-x-auto pb-4">
        <div className="inline-flex gap-6 min-w-max py-8">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="w-52 h-56 rounded-xl animate-pulse flex-shrink-0"
              style={{ background: 'rgba(255,255,255,0.04)' }} />
          ))}
        </div>
      </div>
    );
  }

  const qfs = bracket?.quarterFinals || [];
  const sfs = bracket?.semiFinals  || [];
  const final = bracket?.final     || null;

  const [qf0, qf1] = [qfs[0] || null, qfs[1] || null]; // left side
  const [qf2, qf3] = [qfs[2] || null, qfs[3] || null]; // right side
  const [sf0, sf1] = [sfs[0] || null, sfs[1] || null];

  const allTeams = qfs.flatMap(f => [f.home, f.away]).filter(t => t && t !== 'TBD');

  return (
    <div className="space-y-6">
      {/* Team path highlighter */}
      {allTeams.length > 0 && (
        <div className="glass-card p-4">
          <div className="text-xs text-gray-500 font-mono mb-3">HIGHLIGHT TEAM PATH</div>
          <div className="flex flex-wrap gap-2">
            {allTeams.map(t => (
              <button key={t}
                onClick={() => setHighlight(h => h === t ? null : t)}
                className="px-3 py-1.5 rounded-lg text-xs font-barlow font-medium transition-all"
                style={{
                  background: highlight === t ? 'rgba(0,255,135,0.18)' : 'rgba(255,255,255,0.05)',
                  color: highlight === t ? '#00ff87' : '#9ca3af',
                  border: highlight === t ? '1px solid rgba(0,255,135,0.4)' : '1px solid transparent',
                }}>
                {t}
              </button>
            ))}
            {highlight && (
              <button onClick={() => setHighlight(null)}
                className="px-3 py-1.5 rounded-lg text-xs text-gray-600 hover:text-gray-300 transition-colors">
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Bracket ──────────────────────────────────────────────────────── */}
      <div className="overflow-x-auto pb-4">
        <div className="inline-flex items-stretch min-w-max py-8 px-4 gap-0">

          {/* Left QF column */}
          <div className="flex flex-col gap-6 justify-around">
            <div>
              <div className="text-[9px] text-gray-600 font-mono mb-1.5 text-center">QF 1</div>
              <TieCard tie={qf0} highlight={highlight} onSelect={setSelectedTie} roundLabel="QUARTER-FINAL · 2 LEGS" />
            </div>
            <div>
              <div className="text-[9px] text-gray-600 font-mono mb-1.5 text-center">QF 2</div>
              <TieCard tie={qf1} highlight={highlight} onSelect={setSelectedTie} roundLabel="QUARTER-FINAL · 2 LEGS" />
            </div>
          </div>

          {/* Left bracket connector: QF1 + QF2 → SF1 */}
          <Connector dir="ltr" />

          {/* Left SF */}
          <div className="flex items-center">
            <div>
              <div className="text-[9px] text-gray-600 font-mono mb-1.5 text-center">SF 1</div>
              <TieCard tie={sf0} highlight={highlight} onSelect={setSelectedTie} roundLabel="SEMI-FINAL · 2 LEGS" />
            </div>
          </div>

          {/* SF1 → Trophy */}
          <HLine />

          {/* ── Center: Trophy + Final ────────────────────────────────── */}
          <div className="flex flex-col items-center justify-center px-5 gap-2">
            <motion.div
              animate={{ scale: [1, 1.06, 1], filter: ['drop-shadow(0 0 18px rgba(255,215,0,0.55))', 'drop-shadow(0 0 32px rgba(255,215,0,0.85))', 'drop-shadow(0 0 18px rgba(255,215,0,0.55))'] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="text-6xl select-none"
            >
              🏆
            </motion.div>
            <div className="text-[10px] font-mono tracking-widest" style={{ color: 'rgba(251,191,36,0.75)' }}>
              FINAL
            </div>
            <FinalCard match={final} highlight={highlight} />
            <div className="text-[9px] font-mono mt-1" style={{ color: '#374151' }}>
              📍 Munich · 30 May 2026
            </div>
          </div>

          {/* Trophy → SF2 */}
          <HLine />

          {/* Right SF */}
          <div className="flex items-center">
            <div>
              <div className="text-[9px] text-gray-600 font-mono mb-1.5 text-center">SF 2</div>
              <TieCard tie={sf1} highlight={highlight} onSelect={setSelectedTie} roundLabel="SEMI-FINAL · 2 LEGS" />
            </div>
          </div>

          {/* Right bracket connector: SF2 → QF3 + QF4 */}
          <Connector dir="rtl" />

          {/* Right QF column */}
          <div className="flex flex-col gap-6 justify-around">
            <div>
              <div className="text-[9px] text-gray-600 font-mono mb-1.5 text-center">QF 3</div>
              <TieCard tie={qf2} highlight={highlight} onSelect={setSelectedTie} roundLabel="QUARTER-FINAL · 2 LEGS" />
            </div>
            <div>
              <div className="text-[9px] text-gray-600 font-mono mb-1.5 text-center">QF 4</div>
              <TieCard tie={qf3} highlight={highlight} onSelect={setSelectedTie} roundLabel="QUARTER-FINAL · 2 LEGS" />
            </div>
          </div>
        </div>
      </div>

      {/* Selected tie detail panel */}
      <AnimatePresence>
        {selectedTie && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="glass-card p-4 rounded-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-bebas text-xl text-white mb-2">
                  {selectedTie.home} vs {selectedTie.away}
                </div>
                <div className="text-xs font-mono space-y-1 text-gray-400">
                  {selectedTie.leg1 && (
                    <div>
                      Leg 1 ({selectedTie.leg1.date}): {' '}
                      <span className="text-white font-semibold">
                        {selectedTie.leg1.homeScore ?? '–'} – {selectedTie.leg1.awayScore ?? '–'}
                      </span>
                      {' · '}{selectedTie.leg1.status}
                    </div>
                  )}
                  {selectedTie.leg2 && (
                    <div>
                      Leg 2 ({selectedTie.leg2.date}): {' '}
                      <span className="text-white font-semibold">
                        {selectedTie.leg2.homeScore ?? '–'} – {selectedTie.leg2.awayScore ?? '–'}
                      </span>
                      {' · '}{selectedTie.leg2.status}
                    </div>
                  )}
                  {selectedTie.leg1?.homeScore !== null && selectedTie.leg2?.homeScore !== null && (
                    <div className="text-neon-green mt-1">
                      Aggregate: {(selectedTie.leg1.homeScore + selectedTie.leg2.homeScore)} – {(selectedTie.leg1.awayScore + selectedTie.leg2.awayScore)}
                    </div>
                  )}
                </div>
              </div>
              <button onClick={() => setSelectedTie(null)}
                className="text-gray-600 hover:text-white transition-colors text-sm flex-shrink-0">
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────
export default function Tournament() {
  const [tournamentId, setTournamentId] = useState('CL');
  const [bracket, setBracket] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (tournamentId !== 'CL') return;
    setLoading(true);
    setBracket(null);
    getCLBracket().then(data => { setBracket(data); setLoading(false); });
  }, [tournamentId]);

  const current = TOURNAMENTS.find(t => t.id === tournamentId);
  const currentStageIdx = bracket?.semiFinals?.length > 0 ? 3
    : bracket?.quarterFinals?.some(f => f.leg1?.status === 'FT') ? 2 : 1;

  return (
    <div className="p-4 md:p-6 max-w-screen-2xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3">
          <span className="text-3xl">🏆</span>
          <div>
            <h1 className="font-bebas text-4xl tracking-widest text-neon-cyan">Tournaments</h1>
            <p className="text-gray-400 text-sm">Live bracket · Real results · Path to the final</p>
          </div>
        </div>
      </motion.div>

      {/* Tournament selector */}
      <div className="flex flex-wrap gap-2">
        {TOURNAMENTS.map(t => (
          <button key={t.id} onClick={() => setTournamentId(t.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-barlow font-semibold transition-all ${
              tournamentId === t.id ? 'text-white' : 'glass-card text-gray-400 hover:text-white'
            }`}
            style={tournamentId === t.id ? { background: t.color + '44', border: `1px solid ${t.color}88` } : {}}>
            <span>{t.flag}</span>
            {t.name}
          </button>
        ))}
      </div>

      {/* Stage progress */}
      <div className="glass-card p-4">
        <div className="text-xs text-gray-500 font-mono uppercase mb-3">Competition Progress</div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {STAGES.map((stage, i) => {
            const isDone    = i < currentStageIdx;
            const isCurrent = i === currentStageIdx;
            return (
              <div key={stage} className="flex items-center gap-2 flex-shrink-0">
                <div className="px-3 py-1.5 rounded-lg text-xs font-barlow font-medium whitespace-nowrap"
                  style={{
                    background: isCurrent ? 'rgba(0,212,255,0.18)' : isDone ? 'rgba(0,255,135,0.1)' : 'rgba(255,255,255,0.05)',
                    color:      isCurrent ? '#00d4ff' : isDone ? '#00ff87' : '#6b7280',
                    border:     isCurrent ? '1px solid rgba(0,212,255,0.4)' : isDone ? '1px solid rgba(0,255,135,0.2)' : '1px solid transparent',
                  }}>
                  {isDone && '✓ '}{stage}
                </div>
                {i < STAGES.length - 1 && <ChevronRight size={14} className="text-gray-700 flex-shrink-0" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bracket or placeholder */}
      <AnimatePresence mode="wait">
        <motion.div key={tournamentId} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          {tournamentId === 'CL' ? (
            <BracketView bracket={bracket} loading={loading} />
          ) : (
            <div className="glass-card p-12 text-center rounded-2xl">
              <div className="text-5xl mb-4">🚧</div>
              <div className="font-bebas text-2xl text-white mb-1">{current?.name} bracket coming soon</div>
              <div className="text-gray-500 text-sm">Champions League bracket is fully live with real data</div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
