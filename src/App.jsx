import { useState, useEffect } from 'react';
import TeamCard from './components/TeamCard.jsx';
import Toast from './components/Toast.jsx';
import MatchSettings from './components/MatchSettings.jsx';
import OverStartModal from './components/OverStartModal.jsx';
import BatterSelectModal from './components/BatterSelectModal.jsx';
import LiveScoring from './components/LiveScoring.jsx';
import TossModal from './components/TossModal.jsx';
import { useToast, createTeam } from './utils.js';
import { useMatch } from './hooks/useMatch.js';

/* Default match settings */
const DEFAULT_SETTINGS = {
  overs: 10,
  // overType is NOT global — chosen before each over by the bowling team
  autoDismissNoBalls: true,
  captainDismiss: false,
  captainDismissAfter: 3,
};

const LS_TEAMS_KEY = 'cricscore_teams_v1';

function loadTeams() {
  try {
    const saved = localStorage.getItem(LS_TEAMS_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return {
    'team-a': createTeam('Team Alpha', 'team-a'),
    'team-b': createTeam('Team Beta', 'team-b'),
  };
}

const TABS = [
  { id: 'setup',    label: '🏏 Team Setup' },
  { id: 'settings', label: '⚙️ Match Rules' },
  { id: 'overview', label: '📊 Overview'   },
  { id: 'live',     label: '🟢 LIVE'        },
];

export default function App() {
  const [teams, setTeams] = useState(loadTeams);
  const [activeTab, setActiveTab] = useState('setup');
  const [matchSettings, setMatchSettings] = useState(DEFAULT_SETTINGS);
  const [showToss, setShowToss] = useState(false);
  const { toasts, addToast } = useToast();
  const { match, startMatch, startOver, addBall, endOverManually, startSecondInnings, resetMatch, initBatsmen, selectNewBatsman } = useMatch(teams, matchSettings);

  // Persist teams to localStorage on every change
  useEffect(() => {
    try { localStorage.setItem(LS_TEAMS_KEY, JSON.stringify(teams)); } catch {}
  }, [teams]);

  const updateTeam = (teamKey, updatedTeam) => {
    setTeams(prev => ({ ...prev, [teamKey]: updatedTeam }));
  };

  const totalPlayers = Object.values(teams).reduce((s, t) => s + t.players.length, 0);
  const teamA = teams['team-a'];
  const teamB = teams['team-b'];
  const canStartMatch =
    teamA.players.length >= 2 &&
    teamB.players.length >= 2 &&
    Math.abs(teamA.players.length - teamB.players.length) <= 1;

  // Hint text shown when not enough players
  const diff = Math.abs(teamA.players.length - teamB.players.length);
  const startHint = !canStartMatch
    ? [
        teamA.players.length < 2 && `${teamA.name} needs ${2 - teamA.players.length} more player(s)`,
        teamB.players.length < 2 && `${teamB.name} needs ${2 - teamB.players.length} more player(s)`,
        diff > 1 && `Teams are unbalanced (${teamA.players.length} vs ${teamB.players.length}) — max 1 player difference allowed`,
      ].filter(Boolean).join(' · ')
    : '';

  const roleCount = (team, role) => team.players.filter(p => p.role === role).length;

  const handleResetTeams = () => {
    const fresh = {
      'team-a': createTeam('Team Alpha', 'team-a'),
      'team-b': createTeam('Team Beta', 'team-b'),
    };
    setTeams(fresh);
    addToast('Teams have been reset!', 'success');
  };

  // Move a player from one team to the other
  const swapPlayer = (playerId, fromTeamKey) => {
    const toTeamKey = fromTeamKey === 'team-a' ? 'team-b' : 'team-a';
    setTeams(prev => {
      const fromTeam = prev[fromTeamKey];
      const toTeam = prev[toTeamKey];
      const player = fromTeam.players.find(p => p.id === playerId);
      if (!player) return prev;
      if (toTeam.players.length >= 15) {
        addToast(`${toTeam.name} is full (max 15)!`, 'error');
        return prev;
      }
      return {
        ...prev,
        [fromTeamKey]: { ...fromTeam, players: fromTeam.players.filter(p => p.id !== playerId) },
        [toTeamKey]:   { ...toTeam,   players: [...toTeam.players, { ...player, isCaptain: false }] },
      };
    });
    addToast('Player moved! ⇄', 'success');
  };

  const handleStartMatch = () => {
    // Show toss first
    setShowToss(true);
  };

  const handleTossComplete = ({ battingTeamKey, bowlingTeamKey, tossWinner, choice }) => {
    setShowToss(false);
    startMatch(battingTeamKey, bowlingTeamKey);
    setActiveTab('live');
    const winnerName = teams[tossWinner]?.name;
    const choiceLabel = choice === 'bat' ? 'batting first' : 'bowling first';
    addToast(`${winnerName} won toss — ${choiceLabel} 🪙`, 'success');
  };

  const handleReset = () => {
    resetMatch();
    setShowToss(false);
    setActiveTab('setup');
    addToast('Match reset', 'success');
  };

  return (
    <div className="app-wrapper">
      {/* HEADER */}
      <header className="header" id="app-header">
        <div className="header-inner">
          <div className="logo">
            <div className="logo-icon">🏏</div>
            <span className="logo-text">CRICSCORE</span>
          </div>
          <span className="header-badge">
            <span className="live-dot" />
            DAILY CRICKET
          </span>
        </div>
      </header>

      <main className="main-content">
        {/* HERO */}
        <div className="hero-banner">
          <h1 className="hero-title">BUILD YOUR SQUAD</h1>
          <p className="hero-subtitle">Manage players · Track roles · Play your way</p>
        </div>

        {/* STATS ROW */}
        <div className="stats-row">
          <div className="stat-card" id="stat-total-players">
            <div className="stat-value">{totalPlayers}</div>
            <div className="stat-label">Total Players</div>
          </div>
          <div className="stat-card" id="stat-team-a">
            <div className="stat-value">{teamA.players.length}</div>
            <div className="stat-label">{teamA.name || 'Team A'}</div>
          </div>
          <div className="stat-card" id="stat-team-b">
            <div className="stat-value">{teamB.players.length}</div>
            <div className="stat-label">{teamB.name || 'Team B'}</div>
          </div>
        </div>

        {/* TABS */}
        <div className="tab-bar" id="main-tab-bar">
          {TABS.filter(t => t.id !== 'live' || match.status !== 'idle').map(tab => (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              className={`tab-btn${activeTab === tab.id ? ' active' : ''}${tab.id === 'live' ? ' live-tab' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              style={tab.id === 'live' ? { color: activeTab === 'live' ? '#000' : '#00e676' } : {}}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TEAM SETUP TAB */}
        {activeTab === 'setup' && (
          <>
            <div className="section-header">
              <span className="section-title">Squad Builder</span>
              <button
                id="reset-teams-btn"
                onClick={handleResetTeams}
                style={{
                  background: 'rgba(255,23,68,0.1)',
                  border: '1px solid rgba(255,23,68,0.25)',
                  color: '#ff1744',
                  padding: '6px 14px',
                  borderRadius: 10,
                  cursor: 'pointer',
                  fontSize: 12,
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 700,
                  letterSpacing: '0.5px',
                  transition: 'all 0.2s',
                }}
              >
                ↺ RESET
              </button>
            </div>

            <div className="teams-grid">
              <TeamCard
                team={teamA}
                teamKey="team-a"
                onUpdate={t => updateTeam('team-a', t)}
                onSwapPlayer={id => swapPlayer(id, 'team-a')}
                otherTeamName={teamB.name}
              />
              <TeamCard
                team={teamB}
                teamKey="team-b"
                onUpdate={t => updateTeam('team-b', t)}
                onSwapPlayer={id => swapPlayer(id, 'team-b')}
                otherTeamName={teamA.name}
              />
            </div>

            <div className="vs-divider" style={{ margin: '20px 0 0' }}>
              <div className="vs-line" />
              <span className="vs-text">VS</span>
              <div className="vs-line" />
            </div>

            {/* Start match CTA */}
            <div style={{ marginTop: 20 }}>
              <button
                id="start-match-btn"
                className="cta-btn"
                disabled={!canStartMatch}
                onClick={() => { setActiveTab('settings'); addToast('Configure your match rules ⚙️', 'success'); }}
                style={!canStartMatch ? { opacity: 0.45, cursor: 'not-allowed', filter: 'grayscale(0.4)' } : {}}
              >
                ⚙️ CONFIGURE MATCH RULES
              </button>
              {!canStartMatch && (
                <div style={{ textAlign: 'center', marginTop: 10, fontSize: 12, color: 'var(--accent-orange)', fontFamily: 'var(--font-heading)', letterSpacing: 0.3 }}>
                  ⚠️ {startHint}
                </div>
              )}
            </div>
          </>
        )}

        {/* MATCH SETTINGS TAB */}
        {activeTab === 'settings' && (
          <>
            <div className="section-header" style={{ marginBottom: 16 }}>
              <span className="section-title">⚙️ Match Rules</span>
              <button
                id="reset-settings-btn"
                onClick={() => { setMatchSettings(DEFAULT_SETTINGS); addToast('Settings reset to default', 'success'); }}
                style={{
                  background: 'rgba(255,23,68,0.1)',
                  border: '1px solid rgba(255,23,68,0.25)',
                  color: '#ff1744',
                  padding: '6px 14px',
                  borderRadius: 10,
                  cursor: 'pointer',
                  fontSize: 12,
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 700,
                  letterSpacing: '0.5px',
                }}
              >
                ↺ RESET
              </button>
            </div>

            <div className="settings-panel">
              <MatchSettings settings={matchSettings} onChange={setMatchSettings} />
            </div>

            {/* Settings summary + proceed */}
            <button
              id="proceed-to-overview-btn"
              className="cta-btn"
              style={{ background: 'linear-gradient(135deg,#00e676,#00bcd4)', boxShadow: '0 4px 20px rgba(0,230,118,0.35)' }}
              onClick={handleStartMatch}
            >
              🟢 START MATCH
            </button>
          </>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <>
            <OverviewTab teamA={teamA} teamB={teamB} roleCount={roleCount} matchSettings={matchSettings} />
            {match.status === 'idle' && canStartMatch && (
              <button id="start-match-overview-btn" className="cta-btn" style={{ background: 'linear-gradient(135deg,#00e676,#00bcd4)', boxShadow: '0 4px 20px rgba(0,230,118,0.35)', marginTop: 20 }} onClick={handleStartMatch}>
                🟢 START MATCH
              </button>
            )}
          </>
        )}

        {/* LIVE SCORING TAB */}
        {activeTab === 'live' && match.status !== 'idle' && (
          <>
            {(match.status === 'pre_over') && (
              <OverStartModal
                overNumber={(match.innings[match.inningsIndex]?.completedOvers?.length ?? 0) + 1}
                totalOvers={matchSettings.overs}
                bowlingTeam={teams[match.innings[match.inningsIndex]?.bowlingTeamKey]}
                lastBowlerId={match.innings[match.inningsIndex]?.completedOvers?.slice(-1)[0]?.bowlerId ?? null}
                onStart={startOver}
              />
            )}
            {(match.status === 'pre_batting' || match.innings[match.inningsIndex]?.pendingNewBatsman) && (
              <BatterSelectModal
                battingTeam={teams[match.innings[match.inningsIndex]?.battingTeamKey]}
                outBatterIds={match.innings[match.inningsIndex]?.outBatterIds}
                existingStrikerId={match.innings[match.inningsIndex]?.strikerId}
                existingNonStrikerId={match.innings[match.inningsIndex]?.nonStrikerId}
                isNewBatsman={match.innings[match.inningsIndex]?.pendingNewBatsman}
                onConfirm={({ strikerId, nonStrikerId }) => {
                  if (match.status === 'pre_batting') {
                    initBatsmen(strikerId, nonStrikerId);
                  } else {
                    selectNewBatsman(strikerId);
                  }
                }}
              />
            )}
            <LiveScoring
              match={match}
              teams={teams}
              settings={matchSettings}
              onAddBall={addBall}
              onEndOverManually={endOverManually}
              onStartSecondInnings={startSecondInnings}
              onReset={handleReset}
            />
          </>
        )}
      </main>

      <Toast toasts={toasts} />

      {/* TOSS MODAL */}
      {showToss && (
        <TossModal
          teamA={teams['team-a']}
          teamB={teams['team-b']}
          onComplete={handleTossComplete}
        />
      )}
    </div>
  );
}

function OverviewTab({ teamA, teamB, roleCount, matchSettings }) {
  const maxLen = Math.max(teamA.players.length, teamB.players.length);

  return (
    <div id="overview-tab">

      {/* ── MATCH RULES BANNER ── */}
      {matchSettings && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(245,197,24,0.08), rgba(0,188,212,0.06))',
          border: '1px solid rgba(245,197,24,0.2)',
          borderRadius: 16,
          padding: '16px 20px',
          marginBottom: 20,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 16,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: 12, color: 'var(--text-muted)', letterSpacing: 1.5, marginBottom: 4 }}>MATCH RULES</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 900, background: 'linear-gradient(135deg,#f5c518,#ff8f00)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {matchSettings.overs} OVERS
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'var(--font-heading)', marginTop: 2 }}>
              🔀 Type chosen before each over · Regular (6b) or Baby (3b)
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {matchSettings.autoDismissNoBalls && (
              <div style={{ fontSize: 12, color: 'var(--accent-orange)', fontFamily: 'var(--font-heading)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>🚫</span> Auto-dismiss on 3 No-Balls
              </div>
            )}
            {matchSettings.captainDismiss && (
              <div style={{ fontSize: 12, color: '#c084fc', fontFamily: 'var(--font-heading)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>👑</span> Captain Dismiss (after {matchSettings.captainDismissAfter} balls)
              </div>
            )}
            {!matchSettings.autoDismissNoBalls && !matchSettings.captainDismiss && (
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}>
                Standard rules
              </div>
            )}
          </div>
        </div>
      )}

      {/* Match Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, alignItems: 'center', marginBottom: 24 }}>
        <TeamSummaryCard team={teamA} colorClass="team-a" roleCount={roleCount} />
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: 20,
            fontWeight: 900,
            background: 'linear-gradient(135deg, #f5c518, #ff8f00)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: 3,
          }}>VS</div>
        </div>
        <TeamSummaryCard team={teamB} colorClass="team-b" roleCount={roleCount} />
      </div>

      {/* Role Distribution */}
      <div className="team-card" style={{ marginBottom: 20 }}>
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <span className="section-title">📈 Role Distribution</span>
        </div>
        <div style={{ padding: '16px 20px' }}>
          {[
            { role: 'BAT', label: 'Batsmen', emoji: '🏏' },
            { role: 'BOWL', label: 'Bowlers', emoji: '🎳' },
            { role: 'AR', label: 'All-Rounders', emoji: '⚡' },
            { role: 'WK', label: 'Wicket-Keepers', emoji: '🧤' },
          ].map(({ role, label, emoji }) => {
            const a = roleCount(teamA, role);
            const b = roleCount(teamB, role);
            return (
              <div key={role} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13, fontFamily: 'var(--font-heading)', color: 'var(--text-secondary)' }}>
                  <span>{emoji} {label}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{a} vs {b}</span>
                </div>
                <div style={{ display: 'flex', gap: 4, height: 6, borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ flex: a, background: 'rgba(0,188,212,0.6)', borderRadius: 4 }} />
                  <div style={{ flex: b, background: 'rgba(255,111,0,0.6)', borderRadius: 4 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Player Comparison Table */}
      {maxLen > 0 && (
        <div className="team-card">
          <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="section-title">👥 Player Lineup</span>
            <div style={{ display: 'flex', gap: 12 }}>
              <span style={{ fontSize: 12, fontFamily: 'var(--font-heading)', color: 'var(--accent-teal)' }}>● {teamA.name}</span>
              <span style={{ fontSize: 12, fontFamily: 'var(--font-heading)', color: 'var(--accent-orange)' }}>● {teamB.name}</span>
            </div>
          </div>
          <div style={{ padding: '8px 12px 12px' }}>
            {Array.from({ length: maxLen }).map((_, i) => {
              const pa = teamA.players[i];
              const pb = teamB.players[i];
              return (
                <div key={i} style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 40px 1fr',
                  gap: 8,
                  padding: '10px 8px',
                  borderRadius: 10,
                  marginBottom: 4,
                  background: i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent',
                  alignItems: 'center',
                }}>
                  <div style={{ textAlign: 'left' }}>
                    {pa ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {pa.isCaptain && <span className="captain-badge">C</span>}
                        <span style={{ fontSize: 14, fontWeight: 500, color: pa.name ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                          {pa.name || `Player ${i + 1}`}
                        </span>
                      </div>
                    ) : <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>—</span>}
                  </div>
                  <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-heading)', fontWeight: 700 }}>
                    {i + 1}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    {pb ? (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                        <span style={{ fontSize: 14, fontWeight: 500, color: pb.name ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                          {pb.name || `Player ${i + 1}`}
                        </span>
                        {pb.isCaptain && <span className="captain-badge">C</span>}
                      </div>
                    ) : <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>—</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function TeamSummaryCard({ team, colorClass, roleCount }) {
  const captains = team.players.filter(p => p.isCaptain);
  return (
    <div className="team-card" style={{ padding: '16px', textAlign: 'center' }}>
      <div className={`team-avatar ${colorClass}`} style={{ margin: '0 auto 10px', width: 48, height: 48, fontSize: 26, borderRadius: 14 }}>
        {colorClass === 'team-a' ? '🔵' : '🔴'}
      </div>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: 16, fontWeight: 700, marginBottom: 4 }}>
        {team.name || (colorClass === 'team-a' ? 'Team A' : 'Team B')}
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 900, background: colorClass === 'team-a' ? 'linear-gradient(135deg,#00bcd4,#00e676)' : 'linear-gradient(135deg,#ff6f00,#ff1744)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
        {team.players.length}
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-heading)', marginBottom: 8 }}>PLAYERS</div>
      {captains.length > 0 && (
        <div style={{ fontSize: 12, color: 'var(--accent-gold)', fontFamily: 'var(--font-heading)' }}>
          © {captains[0].name || 'Captain'}
        </div>
      )}
    </div>
  );
}
