import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThumbsUp, ThumbsDown, Star, MessageSquare, Trophy, Users, Zap, Share2 } from 'lucide-react';
// players removed
// extended removed

const fanRatingPlayers = players.slice(0, 8);

const managerChallenges = [
  {
    id: 1,
    week: 'Week 32',
    title: 'Upset Specialists',
    desc: 'Pick a starting XI that can beat Man City using a low-block counter-attack system.',
    reward: '🏆 Tactical Genius Badge',
    entries: 2341,
    deadline: '48h left',
    difficulty: 'HARD',
    color: '#ef4444',
  },
  {
    id: 2,
    week: 'Week 33',
    title: 'Pressing Pioneers',
    desc: 'Build the highest-intensity pressing team using only U23 players from top 5 leagues.',
    reward: '⚡ Press Master Badge',
    entries: 1876,
    deadline: '5d left',
    difficulty: 'MEDIUM',
    color: '#f59e0b',
  },
  {
    id: 3,
    week: 'Week 34',
    title: 'Budget Ballers',
    desc: 'Assemble a CL-quality squad for under €200M total transfer value.',
    reward: '💎 Hidden Gem Badge',
    entries: 3120,
    deadline: '7d left',
    difficulty: 'EASY',
    color: '#00ff87',
  },
];

const statStoryTemplates = [
  (p) => `${p.name} has been absolutely ${p.rating >= 8.5 ? 'elite' : 'clinical'} this season — ${p.stats?.goals || 0} goals and ${p.stats?.assists || 0} assists in ${p.stats?.apps || 30} apps. That's a direct goal contribution every ${Math.round((p.stats?.apps || 30) / ((p.stats?.goals || 1) + (p.stats?.assists || 1)))} games. 🔥`,
  (p) => `THREAD: Why ${p.name} is criminally underrated 🧵\n1/ ${p.rating} avg rating this season\n2/ ${p.stats?.goals || 0}G/${p.stats?.assists || 0}A in all comps\n3/ Only ${p.value}M? Absolute bargain.`,
  (p) => `Hot take: ${p.name} is the best ${p.position} in Europe right now and it's not even close. The stats don't lie — ${p.stats?.goals || 0} goals, ${p.stats?.assists || 0} assists, and a ${p.stats?.passPct || 87}% pass accuracy. Cope.`,
];

function FanRatings() {
  const [ratings, setRatings] = useState({});
  const [submitted, setSubmitted] = useState({});

  const handleRate = (playerId, value) => {
    setRatings(r => ({ ...r, [playerId]: value }));
  };

  const handleSubmit = (playerId) => {
    setSubmitted(s => ({ ...s, [playerId]: true }));
  };

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Star size={16} className="text-amber-400" />
        <h3 className="font-bebas text-xl tracking-wider text-white">Fan Ratings</h3>
        <span className="ml-auto text-xs text-gray-400 font-mono">MATCHWEEK 32</span>
      </div>
      <div className="space-y-3">
        {fanRatingPlayers.map(p => {
          const myRating = ratings[p.id] || 0;
          const isSubmitted = submitted[p.id];
          const communityAvg = (p.rating - 0.3 + ((p.id * 7) % 10) * 0.06).toFixed(1);

          return (
            <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl border border-white/10 hover:border-white/20 transition-colors">
              <img
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=0a0a0f&color=f59e0b&size=32&bold=true`}
                className="w-8 h-8 rounded-full border border-amber-400/30"
                alt={p.name}
              />
              <div className="flex-1 min-w-0">
                <div className="font-barlow font-bold text-white text-sm">{p.name}</div>
                <div className="text-xs text-gray-500">{p.position} · Community avg: <span className="text-amber-400">{communityAvg}</span></div>
              </div>

              {!isSubmitted ? (
                <div className="flex items-center gap-1">
                  {[5, 6, 7, 8, 9, 10].map(val => (
                    <button
                      key={val}
                      onClick={() => handleRate(p.id, val)}
                      className={`w-7 h-7 rounded text-xs font-mono font-bold transition-all ${
                        myRating === val
                          ? 'bg-amber-400 text-dark-900'
                          : 'bg-white/5 text-gray-500 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                  {myRating > 0 && (
                    <motion.button
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      onClick={() => handleSubmit(p.id)}
                      className="ml-2 px-3 py-1.5 rounded-lg bg-amber-400 text-dark-900 text-xs font-barlow font-bold"
                    >
                      Rate
                    </motion.button>
                  )}
                </div>
              ) : (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="flex items-center gap-2"
                >
                  <span className="text-amber-400 font-bebas text-xl">{myRating}</span>
                  <span className="text-xs text-gray-500">✓ rated</span>
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TacticalDebates() {
  const [votes, setVotes] = useState({});
  const data = debateData || [];

  const handleVote = (debateId, option) => {
    setVotes(v => ({ ...v, [debateId]: option }));
  };

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <MessageSquare size={16} className="text-neon-cyan" />
        <h3 className="font-bebas text-xl tracking-wider text-white">Tactical Debates</h3>
      </div>
      <div className="space-y-4">
        {data.slice(0, 5).map((debate, i) => {
          const myVote = votes[i];
          const totalVotes = debate.votes[0] + debate.votes[1];

          return (
            <div key={i} className="rounded-xl border border-white/10 p-4" style={{ background: 'rgba(0,212,255,0.03)' }}>
              <div className="flex items-start justify-between gap-2 mb-3">
                <p className="text-white text-sm font-barlow font-medium">{debate.question}</p>
                <span className="text-[10px] text-gray-500 font-mono whitespace-nowrap">{totalVotes.toLocaleString()} votes</span>
              </div>

              {debate.stat && (
                <div className="text-xs text-neon-cyan font-mono mb-3">📊 {debate.stat}</div>
              )}

              <div className="space-y-2">
                {debate.options.map((opt, j) => {
                  const pct = Math.round((debate.votes[j] / totalVotes) * 100);
                  const isMyVote = myVote === j;
                  const barColor = j === 0 ? '#00ff87' : '#00d4ff';

                  return (
                    <button
                      key={j}
                      onClick={() => handleVote(i, j)}
                      className="w-full text-left"
                    >
                      <div className={`relative rounded-lg overflow-hidden border transition-all ${
                        isMyVote ? 'border-neon-cyan/40' : 'border-white/10 hover:border-white/20'
                      }`}>
                        <div
                          className="absolute inset-y-0 left-0 transition-all duration-500"
                          style={{ width: myVote !== undefined ? `${pct}%` : '0%', background: barColor + '20' }}
                        />
                        <div className="relative flex items-center justify-between px-3 py-2">
                          <span className={`text-sm font-barlow ${isMyVote ? 'text-white font-bold' : 'text-gray-300'}`}>
                            {isMyVote && '✓ '}{opt}
                          </span>
                          {myVote !== undefined && (
                            <span className="text-xs font-mono" style={{ color: barColor }}>{pct}%</span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatStoryGenerator() {
  const [selectedPlayer, setSelectedPlayer] = useState(players[0]);
  const [templateIdx, setTemplateIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const story = statStoryTemplates[templateIdx](selectedPlayer);

  const handleCopy = () => {
    navigator.clipboard.writeText(story);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Zap size={16} className="text-neon-green" />
        <h3 className="font-bebas text-xl tracking-wider text-white">Stat Story Generator</h3>
        <span className="ml-auto text-xs text-neon-green bg-neon-green/10 px-2 py-0.5 rounded font-mono">AI COPY</span>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        {players.slice(0, 6).map(p => (
          <button
            key={p.id}
            onClick={() => setSelectedPlayer(p)}
            className={`px-3 py-1.5 rounded-lg text-xs font-barlow font-medium transition-all ${
              selectedPlayer.id === p.id ? 'bg-neon-green text-dark-900' : 'glass-card text-gray-300 hover:text-white'
            }`}
          >
            {p.name.split(' ').pop()}
          </button>
        ))}
      </div>

      <div className="flex gap-1 mb-4">
        {['Tweet Thread', 'Hot Take', 'Deep Dive'].map((t, i) => (
          <button
            key={i}
            onClick={() => setTemplateIdx(i)}
            className={`px-3 py-1 rounded text-xs font-mono transition-all ${
              templateIdx === i ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="rounded-xl p-4 mb-3" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-line">{story}</p>
      </div>

      <div className="flex gap-2">
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={handleCopy}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neon-green/20 text-neon-green border border-neon-green/30 text-sm font-barlow font-semibold hover:bg-neon-green/30 transition-colors"
        >
          <Share2 size={13} />
          {copied ? 'Copied!' : 'Copy'}
        </motion.button>
        <button
          onClick={() => setTemplateIdx((templateIdx + 1) % statStoryTemplates.length)}
          className="px-4 py-2 rounded-lg glass-card text-gray-400 hover:text-white text-sm font-barlow transition-colors"
        >
          Regenerate
        </button>
      </div>
    </div>
  );
}

function ManagerMode() {
  const [joined, setJoined] = useState({});

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Trophy size={16} className="text-neon-purple" />
        <h3 className="font-bebas text-xl tracking-wider text-white">Manager Mode</h3>
        <span className="ml-auto text-xs text-neon-purple bg-neon-purple/10 px-2 py-0.5 rounded font-mono">WEEKLY CHALLENGES</span>
      </div>
      <div className="space-y-3">
        {managerChallenges.map(challenge => (
          <div key={challenge.id} className="rounded-xl border border-white/10 p-4 hover:border-white/20 transition-colors" style={{ background: 'rgba(255,255,255,0.02)' }}>
            <div className="flex items-start gap-3 mb-3">
              <div className="p-2 rounded-lg" style={{ background: challenge.color + '20' }}>
                <Trophy size={16} style={{ color: challenge.color }} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-bebas text-base text-white">{challenge.title}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{ background: challenge.color + '20', color: challenge.color }}>
                    {challenge.difficulty}
                  </span>
                </div>
                <div className="text-xs text-gray-400">{challenge.week} · {challenge.deadline}</div>
              </div>
            </div>
            <p className="text-sm text-gray-300 mb-3">{challenge.desc}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1"><Users size={11} /> {challenge.entries.toLocaleString()} entries</span>
                <span style={{ color: challenge.color }}>{challenge.reward}</span>
              </div>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => setJoined(j => ({ ...j, [challenge.id]: true }))}
                className={`px-4 py-1.5 rounded-lg text-sm font-barlow font-semibold transition-all ${
                  joined[challenge.id]
                    ? 'bg-white/10 text-gray-400'
                    : 'text-white'
                }`}
                style={joined[challenge.id] ? {} : { background: challenge.color + '30', border: `1px solid ${challenge.color}40`, color: challenge.color }}
              >
                {joined[challenge.id] ? '✓ Joined' : 'Join Challenge'}
              </motion.button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Community() {
  const [tab, setTab] = useState('ratings');

  const tabs = [
    { key: 'ratings', label: 'Fan Ratings', icon: Star },
    { key: 'debates', label: 'Debates', icon: MessageSquare },
    { key: 'story', label: 'Stat Stories', icon: Zap },
    { key: 'manager', label: 'Manager Mode', icon: Trophy },
  ];

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <span className="text-3xl">🏟️</span>
          <div>
            <h1 className="font-bebas text-4xl tracking-widest text-white">Community</h1>
            <p className="text-gray-400 text-sm">Fan ratings · Tactical debates · Manager mode challenges</p>
          </div>
          <div className="ml-auto glass-card px-3 py-1.5 flex items-center gap-2 text-xs">
            <Users size={12} className="text-neon-cyan" />
            <span className="text-neon-cyan font-mono">24.8K online</span>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }}
        className="flex flex-wrap gap-2 p-1 glass-card rounded-xl w-fit">
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-barlow font-semibold text-sm transition-all ${
                tab === t.key ? 'bg-white/20 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Icon size={14} />
              {t.label}
            </button>
          );
        })}
      </motion.div>

      {/* Hot takes ticker */}
      <div className="glass-card px-4 py-2 flex items-center gap-3 overflow-hidden">
        <span className="text-xs font-mono text-neon-green shrink-0">🔥 HOT</span>
        <div className="flex-1 overflow-hidden">
          <motion.div
            animate={{ x: [0, -600] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="flex gap-8 text-sm text-gray-400 whitespace-nowrap"
          >
            <span>"Bellingham is the best player in the world right now" — 67% agree</span>
            <span>"4-3-3 is dead, 3-4-3 is the future" — 54% agree</span>
            <span>"Haaland breaks 50 goals this season" — 71% agree</span>
            <span>"Rodri is the most important player in European football" — 83% agree</span>
            <span>"Yamal will win the Ballon d'Or before he's 20" — 44% agree</span>
          </motion.div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {tab === 'ratings' && (
          <motion.div key="ratings" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <FanRatings />
          </motion.div>
        )}
        {tab === 'debates' && (
          <motion.div key="debates" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <TacticalDebates />
          </motion.div>
        )}
        {tab === 'story' && (
          <motion.div key="story" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <StatStoryGenerator />
          </motion.div>
        )}
        {tab === 'manager' && (
          <motion.div key="manager" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <ManagerMode />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
