import { calcCRR, calcEco, fmtOvers } from '../hooks/useMatch.js';

/* ── Ball indicator ──────────────────────────────────────────── */
function BallDot({ ball, idx }) {
  if (!ball) return <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', border: '1.5px dashed rgba(255,255,255,0.12)', flexShrink: 0 }} />;
  let bg, label, textColor = '#fff';
  if (ball.isWicket) { bg = 'linear-gradient(135deg,#ff1744,#b71c1c)'; label = '🔴'; }
  else if (ball.isWide) { bg = 'linear-gradient(135deg,#ff8f00,#ffd600)'; label = 'Wd'; textColor = '#000'; }
  else if (ball.isNoBall) { bg = 'linear-gradient(135deg,#ff6f00,#ff3d00)'; label = 'NB'; }
  else if (ball.runs === 6) { bg = 'linear-gradient(135deg,#7c4dff,#c084fc)'; label = '6'; }
  else if (ball.runs === 4) { bg = 'linear-gradient(135deg,#0288d1,#00bcd4)'; label = '4'; }
  else if (ball.runs === 0) { bg = 'rgba(255,255,255,0.1)'; label = '•'; }
  else { bg = 'rgba(0,230,118,0.2)'; label = ball.runs; textColor = '#00e676'; }

  return (
    <div style={{
      width: 34, height: 34, borderRadius: '50%', background: bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 12, fontFamily: 'var(--font-heading)', fontWeight: 700, color: textColor,
      flexShrink: 0, boxShadow: ball.runs === 6 ? '0 0 10px rgba(124,77,255,0.5)' : ball.runs === 4 ? '0 0 10px rgba(0,188,212,0.4)' : 'none',
      animation: 'ballPop 0.3s ease',
    }}>{label}</div>
  );
}

/* ── Run button ──────────────────────────────────────────────── */
function RunBtn({ label, runs, color, onClick, fullWidth }) {
  const colors = {
    green: { bg: 'rgba(0,230,118,0.12)', border: 'rgba(0,230,118,0.3)', text: '#00e676', glow: '0 0 12px rgba(0,230,118,0.3)' },
    blue: { bg: 'rgba(0,188,212,0.15)', border: 'rgba(0,188,212,0.4)', text: '#00bcd4', glow: '0 0 12px rgba(0,188,212,0.4)' },
    purple: { bg: 'rgba(124,77,255,0.2)', border: 'rgba(124,77,255,0.5)', text: '#c084fc', glow: '0 0 14px rgba(124,77,255,0.5)' },
    gold: { bg: 'rgba(245,197,24,0.12)', border: 'rgba(245,197,24,0.3)', text: '#f5c518', glow: 'none' },
    orange: { bg: 'rgba(255,111,0,0.12)', border: 'rgba(255,111,0,0.3)', text: '#ff6f00', glow: 'none' },
    red: { bg: 'rgba(255,23,68,0.15)', border: 'rgba(255,23,68,0.4)', text: '#ff1744', glow: '0 0 12px rgba(255,23,68,0.3)' },
    grey: { bg: 'rgba(255,255,255,0.06)', border: 'rgba(255,255,255,0.12)', text: 'var(--text-secondary)', glow: 'none' },
  };
  const c = colors[color] || colors.grey;
  return (
    <button id={`run-btn-${label}`} onClick={onClick} style={{
      padding: '16px 8px', borderRadius: 14, border: `1.5px solid ${c.border}`,
      background: c.bg, color: c.text, cursor: 'pointer', transition: 'all 0.15s',
      fontFamily: 'var(--font-display)', fontSize: fullWidth ? 16 : 22, fontWeight: 900,
      boxShadow: c.glow, width: fullWidth ? '100%' : undefined,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2,
      minWidth: 0,
    }}>
      <span>{label}</span>
      {runs !== undefined && <span style={{ fontSize: 10, fontFamily: 'var(--font-heading)', opacity: 0.7, fontWeight: 600 }}>RUNS</span>}
    </button>
  );
}

/* ── Main component ──────────────────────────────────────────── */
export default function LiveScoring({ match, teams, settings, onAddBall, onEndOverManually, onStartSecondInnings, onReset }) {
  const inn = match.innings[match.inningsIndex];
  if (!inn) return null;

  const battingTeam = teams[inn.battingTeamKey];
  const bowlingTeam = teams[inn.bowlingTeamKey];
  const over = inn.currentOver;

  // ── Batter stats
  const strikerId = inn.strikerId;
  const nonStrikerId = inn.nonStrikerId;
  const striker = battingTeam?.players?.find(p => p.id === strikerId);
  const nonStriker = battingTeam?.players?.find(p => p.id === nonStrikerId);
  const strikerStats = inn.batterStats?.[strikerId] || { runs: 0, balls: 0, fours: 0, sixes: 0 };
  const nonStrikerStats = inn.batterStats?.[nonStrikerId] || { runs: 0, balls: 0, fours: 0, sixes: 0 };
  const bpo = over?.type === 'baby' ? 3 : 6;
  const oversCompleted = inn.completedOvers.length;
  const crr = calcCRR(inn.runs, inn.legalBalls);

  // Current bowler
  const currentBowler = over ? bowlingTeam?.players?.find(p => p.id === over.bowlerId) : null;
  const bowlerStat = over ? (inn.bowlerStats[over.bowlerId] || {}) : {};

  // Build ball slot array for current over
  const slots = over ? Array.from({ length: bpo }, (_, i) => over.balls[i] ?? null) : [];

  // Innings over / done states
  const isInningsBreak = match.status === 'innings_break';
  const isDone = match.status === 'done';
  const firstInn = match.innings[0];
  const target = firstInn ? firstInn.runs + 1 : null;

  if (isDone) {
    const inn1 = match.innings[0];
    const inn2 = match.innings[1];
    const t1 = teams['team-a'];
    const t2 = teams['team-b'];
    const winner = inn2 && inn2.runs >= inn1.runs ? inn2.battingTeamKey : inn1.battingTeamKey;
    const winnerName = teams[winner]?.name;
    const margin = inn2 ? Math.abs(inn1.runs - inn2.runs) : 0;
    return (
      <div style={{ textAlign: 'center', padding: '40px 20px' }}>
        <div style={{ fontSize: 60, marginBottom: 16 }}>🏆</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 900, background: 'linear-gradient(135deg,#f5c518,#ff8f00)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', marginBottom: 8 }}>{winnerName} WINS!</div>
        <div style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-heading)', fontSize: 15, marginBottom: 32 }}>by {margin} runs</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 28, maxWidth: 400, margin: '0 auto 28px' }}>
          {[inn1, inn2].filter(Boolean).map((inn, i) => (
            <div key={i} className="team-card" style={{ padding: 16, textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>{teams[inn.battingTeamKey]?.name}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 900, color: '#f5c518' }}>{inn.runs}/{inn.wickets}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}>{fmtOvers(inn.legalBalls, 6)} ov</div>
            </div>
          ))}
        </div>
        <button onClick={onReset} className="cta-btn" style={{ maxWidth: 320, margin: '0 auto' }}>🔄 NEW MATCH</button>
      </div>
    );
  }

  if (isInningsBreak) {
    return (
      <div style={{ textAlign: 'center', padding: '32px 20px' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>⚡</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 900, color: 'var(--accent-gold)', marginBottom: 8 }}>INNINGS BREAK</div>
        <div style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-heading)', fontSize: 14, marginBottom: 24 }}>
          {teams['team-a'].name}: {firstInn?.runs}/{firstInn?.wickets} ({fmtOvers(firstInn?.legalBalls ?? 0)} ov)
        </div>
        <div style={{ background: 'rgba(245,197,24,0.1)', border: '1px solid rgba(245,197,24,0.3)', borderRadius: 14, padding: '16px 24px', marginBottom: 24, display: 'inline-block' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>TARGET</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 900, color: 'var(--accent-gold)' }}>{target}</div>
        </div>
        <br />
        <button id="start-2nd-innings-btn" onClick={onStartSecondInnings} className="cta-btn" style={{ maxWidth: 340, margin: '0 auto' }}>
          🏏 START 2ND INNINGS — {teams['team-b'].name}
        </button>
      </div>
    );
  }

  const canCaptainDismiss = settings.captainDismiss && over && over.legalBalls >= settings.captainDismissAfter;

  return (
    <div id="live-scoring-screen" style={{ maxWidth: 600, margin: '0 auto' }}>

      {/* ── SCOREBOARD ─────────────────────────────────────── */}
      <div style={{ background: 'linear-gradient(135deg, rgba(245,197,24,0.08), rgba(0,188,212,0.06))', border: '1px solid rgba(245,197,24,0.2)', borderRadius: 20, padding: '20px', marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 11, fontFamily: 'var(--font-heading)', color: 'var(--text-muted)', letterSpacing: 1.5, marginBottom: 4 }}>
              {battingTeam?.name} — BATTING {match.inningsIndex === 1 && target ? `· Target: ${target}` : ''}
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 42, fontWeight: 900, lineHeight: 1, background: 'linear-gradient(135deg,#fff,#f5c518)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {inn.runs}<span style={{ fontSize: 24, opacity: 0.7 }}>/{inn.wickets}</span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, fontFamily: 'var(--font-heading)', color: 'var(--text-muted)', marginBottom: 4 }}>OVERS</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--accent-teal)' }}>
              {over ? `${oversCompleted}.${over.legalBalls}` : `${oversCompleted}.0`}
              <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>/{settings.overs}</span>
            </div>
          </div>
        </div>

        {/* CRR + Over runs row */}
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ flex: 1, background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: '8px 12px', textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-heading)', letterSpacing: 1 }}>CRR</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 900, color: crr > 8 ? '#00e676' : crr > 5 ? '#f5c518' : '#ff6f00' }}>{crr.toFixed(2)}</div>
          </div>
          {over && (
            <div style={{ flex: 1, background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: '8px 12px', textAlign: 'center' }}>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-heading)', letterSpacing: 1 }}>THIS OVER</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 900, color: 'var(--accent-teal)' }}>{over.runs}</div>
            </div>
          )}
          {match.inningsIndex === 1 && target && inn.legalBalls > 0 && (
            <div style={{ flex: 1, background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: '8px 12px', textAlign: 'center' }}>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-heading)', letterSpacing: 1 }}>NEED</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 900, color: 'var(--accent-red)' }}>{Math.max(0, target - inn.runs)}</div>
            </div>
          )}
        </div>
      </div>

      {/* ── BATTERS ───────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        <div style={{ flex: 1, background: striker ? 'rgba(0,188,212,0.1)' : 'rgba(255,255,255,0.03)', border: striker ? '1px solid rgba(0,188,212,0.3)' : '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '12px', transition: 'all 0.3s' }}>
          <div style={{ fontSize: 10, fontFamily: 'var(--font-heading)', color: striker ? 'var(--accent-teal)' : 'var(--text-muted)', letterSpacing: 1, marginBottom: 4 }}>🏏 STRIKER</div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 15, fontWeight: 700, color: striker ? '#fff' : 'var(--text-muted)', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {striker?.name || 'Batsman'} {striker?.isCaptain && <span style={{ color: 'var(--accent-gold)' }}>©</span>}
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 900, color: striker ? 'var(--accent-teal)' : 'var(--text-muted)' }}>
            {strikerStats.runs}<span style={{ fontSize: 12, opacity: 0.7, fontWeight: 700 }}> ({strikerStats.balls})</span>
          </div>
        </div>

        <div style={{ flex: 1, background: nonStriker ? 'rgba(245,197,24,0.08)' : 'rgba(255,255,255,0.03)', border: nonStriker ? '1px solid rgba(245,197,24,0.2)' : '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '12px', transition: 'all 0.3s' }}>
          <div style={{ fontSize: 10, fontFamily: 'var(--font-heading)', color: nonStriker ? 'var(--accent-gold)' : 'var(--text-muted)', letterSpacing: 1, marginBottom: 4 }}>🏃 NON-STRIKER</div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 15, fontWeight: 700, color: nonStriker ? '#fff' : 'var(--text-muted)', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {nonStriker?.name || 'Batsman'} {nonStriker?.isCaptain && <span style={{ color: 'var(--accent-gold)' }}>©</span>}
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 900, color: nonStriker ? 'var(--accent-gold)' : 'var(--text-muted)' }}>
            {nonStrikerStats.runs}<span style={{ fontSize: 12, opacity: 0.7, fontWeight: 700 }}> ({nonStrikerStats.balls})</span>
          </div>
        </div>
      </div>

      {/* ── CURRENT OVER BALLS ─────────────────────────────── */}
      {over && (
        <div className="team-card" style={{ padding: '14px 16px', marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>
              OVER {over.number} — {over.type === 'baby' ? '👶 Baby' : '🏏 Regular'} ({bpo} balls)
            </span>
            {over.noBallCount > 0 && (
              <span style={{ fontSize: 11, color: 'var(--accent-orange)', fontFamily: 'var(--font-heading)', fontWeight: 700, background: 'rgba(255,111,0,0.12)', padding: '3px 8px', borderRadius: 8, border: '1px solid rgba(255,111,0,0.25)' }}>
                {over.noBallCount}/3 NB {settings.autoDismissNoBalls ? '⚠️' : ''}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {slots.map((ball, i) => <BallDot key={i} ball={ball} idx={i} />)}
          </div>
        </div>
      )}

      {/* ── BOWLER STATS ───────────────────────────────────── */}
      {currentBowler && (
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '12px 16px', marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(0,188,212,0.15)', border: '1px solid rgba(0,188,212,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🎳</div>
            <div>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 14, fontWeight: 700 }}>{currentBowler.name || 'Bowler'}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}>
                {bowlerStat.completedOvers ?? 0}-{bowlerStat.noBalls ?? 0}-{bowlerStat.runs ?? 0}-{bowlerStat.wickets ?? 0}
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-heading)', letterSpacing: 1 }}>ECONOMY</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 900, color: 'var(--accent-teal)' }}>
              {calcEco(bowlerStat.runs ?? 0, bowlerStat.balls ?? 0).toFixed(1)}
            </div>
          </div>
        </div>
      )}

      {/* ── QUICK RUN BUTTONS ──────────────────────────────── */}
      {over && (
        <div className="team-card" style={{ padding: '16px' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 12, color: 'var(--text-muted)', letterSpacing: 1.5, marginBottom: 12 }}>QUICK RUNS</div>

          {/* Main run buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8, marginBottom: 10 }}>
            <RunBtn label="0" onClick={() => onAddBall({ runs: 0, isWide: false, isNoBall: false, isWicket: false })} color="grey" />
            <RunBtn label="1" onClick={() => onAddBall({ runs: 1, isWide: false, isNoBall: false, isWicket: false })} color="green" />
            <RunBtn label="2" onClick={() => onAddBall({ runs: 2, isWide: false, isNoBall: false, isWicket: false })} color="green" />
            <RunBtn label="3" onClick={() => onAddBall({ runs: 3, isWide: false, isNoBall: false, isWicket: false })} color="green" />
            <RunBtn label="4" onClick={() => onAddBall({ runs: 4, isWide: false, isNoBall: false, isWicket: false })} color="blue" />
            <RunBtn label="6" onClick={() => onAddBall({ runs: 6, isWide: false, isNoBall: false, isWicket: false })} color="purple" />
          </div>

          {/* Extras + wicket row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: canCaptainDismiss ? 10 : 0 }}>
            <RunBtn label="WIDE" onClick={() => onAddBall({ runs: 0, isWide: true, isNoBall: false, isWicket: false })} color="gold" fullWidth />
            <RunBtn label="NO-BALL" onClick={() => onAddBall({ runs: 0, isWide: false, isNoBall: true, isWicket: false })} color="orange" fullWidth />
            <RunBtn label="WICKET" onClick={() => onAddBall({ runs: 0, isWide: false, isNoBall: false, isWicket: true })} color="red" fullWidth />
          </div>

          {/* Captain dismiss */}
          {canCaptainDismiss && (
            <button id="captain-dismiss-btn" onClick={onEndOverManually} style={{
              width: '100%', padding: '12px', border: '1.5px solid rgba(192,132,252,0.4)', borderRadius: 12,
              background: 'rgba(192,132,252,0.08)', color: '#c084fc', cursor: 'pointer', transition: 'all 0.2s',
              fontFamily: 'var(--font-heading)', fontSize: 14, fontWeight: 700, letterSpacing: 0.5,
            }}>
              👑 CAPTAIN ENDS OVER (after {over.legalBalls} balls)
            </button>
          )}
        </div>
      )}

      {/* ── COMPLETED OVERS LOG ────────────────────────────── */}
      {inn.completedOvers.length > 0 && (
        <div className="team-card" style={{ marginTop: 14, padding: '14px 16px' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 10 }}>OVERS LOG</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {[...inn.completedOvers].reverse().map((co, i) => {
              const bowler = bowlingTeam?.players?.find(p => p.id === co.bowlerId);
              const ballStr = co.balls.map(b => b.isWicket ? 'W' : b.isWide ? 'Wd' : b.isNoBall ? 'NB' : b.runs).join(' · ');
              return (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', fontSize: 12, fontFamily: 'var(--font-heading)' }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 700, flexShrink: 0 }}>OV {co.number}</span>
                  <span style={{ color: 'var(--text-secondary)', flex: 1, textAlign: 'center', padding: '0 8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ballStr}</span>
                  <span style={{ color: 'var(--accent-gold)', fontWeight: 700, flexShrink: 0 }}>{co.runs} runs</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
