import { useState } from 'react';

/* ─── Coin component ─────────────────────────────────── */
function Coin({ phase, result }) {
  const isFlipping = phase === 'flipping';
  const isResult = phase === 'result' || phase === 'choice';

  return (
    <div style={{
      perspective: '600px',
      width: 120, height: 120,
      margin: '0 auto 24px',
    }}>
      <div style={{
        width: '100%', height: '100%',
        position: 'relative',
        transformStyle: 'preserve-3d',
        animation: isFlipping ? 'coinSpin 1.6s cubic-bezier(0.4,0,0.2,1) forwards' : 'none',
        transform: !isFlipping && isResult
          ? (result === 'heads' ? 'rotateY(0deg)' : 'rotateY(180deg)')
          : 'rotateY(0deg)',
        transition: !isFlipping ? 'transform 0.4s ease' : 'none',
      }}>
        {/* HEADS face */}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: '50%',
          backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
          background: 'linear-gradient(135deg, #f5c518, #ff8f00)',
          boxShadow: '0 0 30px rgba(245,197,24,0.6), inset 0 0 20px rgba(0,0,0,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexDirection: 'column', gap: 4,
        }}>
          <div style={{ fontSize: 36 }}>🏏</div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 11, fontWeight: 900, color: '#000', letterSpacing: 1 }}>HEADS</div>
        </div>

        {/* TAILS face */}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: '50%',
          backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
          transform: 'rotateY(180deg)',
          background: 'linear-gradient(135deg, #00bcd4, #006064)',
          boxShadow: '0 0 30px rgba(0,188,212,0.5), inset 0 0 20px rgba(0,0,0,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexDirection: 'column', gap: 4,
        }}>
          <div style={{ fontSize: 36 }}>🎳</div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 11, fontWeight: 900, color: '#fff', letterSpacing: 1 }}>TAILS</div>
        </div>
      </div>
    </div>
  );
}

/* ─── Side call button ───────────────────────────────── */
function SideBtn({ side, selected, onClick }) {
  const isHeads = side === 'heads';
  return (
    <button id={`toss-call-${side}`} onClick={onClick} style={{
      flex: 1, padding: '18px 12px', borderRadius: 16, cursor: 'pointer',
      textAlign: 'center', transition: 'all 0.25s',
      border: selected
        ? `2px solid ${isHeads ? 'var(--accent-gold)' : 'var(--accent-teal)'}`
        : '2px solid rgba(255,255,255,0.1)',
      background: selected
        ? (isHeads ? 'rgba(245,197,24,0.15)' : 'rgba(0,188,212,0.15)')
        : 'rgba(255,255,255,0.04)',
      color: selected ? (isHeads ? 'var(--accent-gold)' : 'var(--accent-teal)') : 'var(--text-secondary)',
      boxShadow: selected ? `0 0 20px ${isHeads ? 'rgba(245,197,24,0.3)' : 'rgba(0,188,212,0.3)'}` : 'none',
    }}>
      <div style={{ fontSize: 28, marginBottom: 6 }}>{isHeads ? '🏏' : '🎳'}</div>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: 15, fontWeight: 700, letterSpacing: 1 }}>
        {isHeads ? 'HEADS' : 'TAILS'}
      </div>
    </button>
  );
}

/* ─── Main TossModal ─────────────────────────────────── */
export default function TossModal({ teamA, teamB, onComplete }) {
  const [phase, setPhase] = useState('call'); // call | flipping | result | choice
  const [calledSide, setCalledSide] = useState(null);
  const [result, setResult] = useState(null);   // 'heads' | 'tails'
  const [winner, setWinner] = useState(null);   // 'team-a' | 'team-b'

  const callingTeam = teamA; // Team A always calls

  const handleFlip = () => {
    if (!calledSide) return;
    setPhase('flipping');
    // True 50/50
    const flip = Math.random() < 0.5 ? 'heads' : 'tails';
    setTimeout(() => {
      setResult(flip);
      const won = flip === calledSide ? 'team-a' : 'team-b';
      setWinner(won);
      setPhase('result');
      // Short pause then allow choice
      setTimeout(() => setPhase('choice'), 1000);
    }, 1700);
  };

  const handleChoice = (choice) => {
    // choice: 'bat' | 'bowl'
    const battingKey  = choice === 'bat'  ? winner : (winner === 'team-a' ? 'team-b' : 'team-a');
    const bowlingKey  = choice === 'bowl' ? winner : (winner === 'team-a' ? 'team-b' : 'team-a');
    onComplete({ battingTeamKey: battingKey, bowlingTeamKey: bowlingKey, tossWinner: winner, choice });
  };

  const winnerTeam = winner === 'team-a' ? teamA : teamB;
  const won = phase === 'result' || phase === 'choice';

  return (
    <div className="modal-overlay">
      <div className="modal-card" style={{ maxWidth: 420 }} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontFamily: 'var(--font-heading)', color: 'var(--text-muted)', letterSpacing: 2, marginBottom: 4 }}>
            MATCH TOSS
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 900, background: 'linear-gradient(135deg,#f5c518,#ff8f00)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            {phase === 'call' && 'CALL IT!'}
            {phase === 'flipping' && 'FLIPPING...'}
            {phase === 'result' && (result === calledSide ? '🎉 CORRECT!' : '😬 WRONG!')}
            {phase === 'choice' && `${winnerTeam?.name} WINS TOSS!`}
          </div>
        </div>

        {/* Coin */}
        <Coin phase={phase} result={result} />

        {/* Phase: CALL */}
        {phase === 'call' && (
          <>
            <div style={{ textAlign: 'center', marginBottom: 14 }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 2 }}>
                {callingTeam?.name} — make your call
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
              <SideBtn side="heads" selected={calledSide === 'heads'} onClick={() => setCalledSide('heads')} />
              <SideBtn side="tails" selected={calledSide === 'tails'} onClick={() => setCalledSide('tails')} />
            </div>
            <button id="toss-flip-btn" onClick={handleFlip} style={{
              width: '100%', padding: 15, border: 'none', borderRadius: 14,
              background: calledSide ? 'linear-gradient(135deg,#f5c518,#ff8f00)' : 'rgba(255,255,255,0.08)',
              color: calledSide ? '#000' : 'var(--text-muted)',
              fontFamily: 'var(--font-heading)', fontSize: 16, fontWeight: 700, letterSpacing: 1,
              cursor: calledSide ? 'pointer' : 'not-allowed',
              boxShadow: calledSide ? '0 4px 20px rgba(245,197,24,0.4)' : 'none',
              transition: 'all 0.2s',
            }}>
              🪙 FLIP THE COIN
            </button>
          </>
        )}

        {/* Phase: FLIPPING */}
        {phase === 'flipping' && (
          <div style={{ textAlign: 'center', padding: '8px 0', color: 'var(--text-secondary)', fontFamily: 'var(--font-heading)', fontSize: 13, letterSpacing: 1 }}>
            Flipping...
          </div>
        )}

        {/* Phase: RESULT */}
        {phase === 'result' && (
          <div style={{ textAlign: 'center', animation: 'slideIn 0.3s ease' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 900, color: result === 'heads' ? 'var(--accent-gold)' : 'var(--accent-teal)', marginBottom: 6 }}>
              {result?.toUpperCase()}!
            </div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: 14, color: 'var(--text-secondary)' }}>
              {callingTeam?.name} called {calledSide?.toUpperCase()}
            </div>
          </div>
        )}

        {/* Phase: CHOICE — winner picks bat or bowl */}
        {phase === 'choice' && (
          <div style={{ animation: 'slideIn 0.3s ease' }}>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-heading)', color: 'var(--text-muted)', letterSpacing: 1.5, marginBottom: 6 }}>TOSS RESULT</div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 20, background: 'rgba(245,197,24,0.1)', border: '1px solid rgba(245,197,24,0.25)' }}>
                <span style={{ fontSize: 14 }}>🪙</span>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: 13, color: 'var(--accent-gold)', fontWeight: 700 }}>
                  {result?.toUpperCase()} — {winnerTeam?.name} wins
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 14, color: 'var(--text-secondary)', marginTop: 14, marginBottom: 4 }}>
                {winnerTeam?.name}, choose to:
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button id="toss-choose-bat" onClick={() => handleChoice('bat')} style={{
                padding: '20px 12px', borderRadius: 16, cursor: 'pointer', textAlign: 'center',
                border: '1.5px solid rgba(0,230,118,0.4)', background: 'rgba(0,230,118,0.1)',
                color: 'var(--accent-green)', transition: 'all 0.2s',
              }}>
                <div style={{ fontSize: 32, marginBottom: 6 }}>🏏</div>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: 16, fontWeight: 700, letterSpacing: 0.5 }}>BAT FIRST</div>
                <div style={{ fontSize: 11, opacity: 0.7, marginTop: 3 }}>Set the target</div>
              </button>
              <button id="toss-choose-bowl" onClick={() => handleChoice('bowl')} style={{
                padding: '20px 12px', borderRadius: 16, cursor: 'pointer', textAlign: 'center',
                border: '1.5px solid rgba(0,188,212,0.4)', background: 'rgba(0,188,212,0.1)',
                color: 'var(--accent-teal)', transition: 'all 0.2s',
              }}>
                <div style={{ fontSize: 32, marginBottom: 6 }}>🎳</div>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: 16, fontWeight: 700, letterSpacing: 0.5 }}>BOWL FIRST</div>
                <div style={{ fontSize: 11, opacity: 0.7, marginTop: 3 }}>Chase the target</div>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
