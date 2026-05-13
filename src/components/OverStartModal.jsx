import { useState } from 'react';

function OverTypeBtn({ type, selected, onClick }) {
  const isBaby = type === 'baby';
  return (
    <button id={`over-type-${type}`} onClick={onClick} style={{
      padding: '14px 10px', borderRadius: 14, position: 'relative', cursor: 'pointer',
      border: selected ? `1.5px solid ${isBaby ? 'var(--accent-gold)' : 'var(--accent-teal)'}` : '1.5px solid rgba(255,255,255,0.1)',
      background: selected ? (isBaby ? 'rgba(245,197,24,0.12)' : 'rgba(0,188,212,0.12)') : 'rgba(255,255,255,0.03)',
      color: selected ? (isBaby ? 'var(--accent-gold)' : 'var(--accent-teal)') : 'var(--text-secondary)',
      textAlign: 'center', transition: 'all 0.25s',
      boxShadow: selected ? `0 0 16px ${isBaby ? 'rgba(245,197,24,0.2)' : 'rgba(0,188,212,0.2)'}` : 'none',
    }}>
      {isBaby && <span style={{ position:'absolute', top:6, right:6, background:'linear-gradient(135deg,#f5c518,#ff8f00)', color:'#000', fontSize:8, fontFamily:'var(--font-heading)', fontWeight:900, padding:'2px 5px', borderRadius:5, letterSpacing:1 }}>GULLY</span>}
      <div style={{ fontSize: 24, marginBottom: 4 }}>{isBaby ? '👶' : '🏏'}</div>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 700, letterSpacing: 0.5 }}>{isBaby ? 'BABY OVER' : 'REGULAR'}</div>
      <div style={{ fontSize: 11, marginTop: 2, opacity: 0.65 }}>{isBaby ? '3 balls' : '6 balls'}</div>
    </button>
  );
}

export default function OverStartModal({ overNumber, totalOvers, bowlingTeam, lastBowlerId, onStart }) {
  const [overType, setOverType] = useState('regular');
  const [bowlerId, setBowlerId] = useState(null);
  const players = bowlingTeam?.players ?? [];
  // Blocked = bowled the immediately previous over (no consecutive overs rule)
  const canStart = bowlerId !== null && bowlerId !== lastBowlerId;

  return (
    <div className="modal-overlay">
      <div className="modal-card" style={{ maxWidth: 440 }} onClick={e => e.stopPropagation()}>

        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <div style={{ fontSize: 11, fontFamily: 'var(--font-heading)', color: 'var(--text-muted)', letterSpacing: 2, marginBottom: 4 }}>
            OVER {overNumber} OF {totalOvers}
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 900, background: 'linear-gradient(135deg,#f5c518,#ff8f00)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            START OVER
          </div>
        </div>

        {/* Over Type */}
        <div className="form-label">OVER TYPE</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
          <OverTypeBtn type="regular" selected={overType === 'regular'} onClick={() => setOverType('regular')} />
          <OverTypeBtn type="baby" selected={overType === 'baby'} onClick={() => setOverType('baby')} />
        </div>

        {/* Bowler Select */}
        <div className="form-label">SELECT BOWLER — {bowlingTeam?.name}</div>
        <div style={{ maxHeight: 190, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 20 }}>
          {players.length === 0 && (
            <div style={{ textAlign: 'center', padding: 16, color: 'var(--text-muted)', fontSize: 13, fontFamily: 'var(--font-heading)' }}>
              No players added yet
            </div>
          )}
          {players.map((p, i) => {
            const sel = bowlerId === p.id;
            const blocked = p.id === lastBowlerId; // consecutive over rule
            return (
              <button
                key={p.id}
                id={`bowler-select-${p.id}`}
                onClick={() => !blocked && setBowlerId(p.id)}
                title={blocked ? 'Cannot bowl consecutive overs' : ''}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                  borderRadius: 12, transition: 'all 0.2s',
                  cursor: blocked ? 'not-allowed' : 'pointer',
                  opacity: blocked ? 0.45 : 1,
                  border: blocked
                    ? '1.5px solid rgba(255,23,68,0.25)'
                    : sel
                    ? '1.5px solid var(--accent-teal)'
                    : '1.5px solid rgba(255,255,255,0.07)',
                  background: blocked
                    ? 'rgba(255,23,68,0.05)'
                    : sel
                    ? 'rgba(0,188,212,0.1)'
                    : 'rgba(255,255,255,0.03)',
                  color: blocked ? 'var(--text-muted)' : sel ? 'var(--accent-teal)' : 'var(--text-secondary)',
                }}
              >
                <div style={{ width: 26, height: 26, borderRadius: 8, background: blocked ? 'rgba(255,23,68,0.1)' : sel ? 'rgba(0,188,212,0.2)' : 'rgba(255,255,255,0.08)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontFamily:'var(--font-heading)', fontWeight:700, flexShrink:0 }}>{i + 1}</div>
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: 14, fontWeight: 700, textDecoration: blocked ? 'line-through' : 'none' }}>{p.name || `Player ${i + 1}`}</div>
                  <div style={{ fontSize: 10, opacity: 0.6, marginTop: 1 }}>{p.role}</div>
                </div>
                {p.isCaptain && !blocked && <span style={{ fontSize: 10, color: 'var(--accent-gold)', fontFamily: 'var(--font-heading)', fontWeight: 700 }}>©</span>}
                {blocked && (
                  <span style={{
                    fontSize: 9, fontFamily: 'var(--font-heading)', fontWeight: 900,
                    color: '#ff1744', background: 'rgba(255,23,68,0.15)',
                    border: '1px solid rgba(255,23,68,0.3)',
                    padding: '2px 6px', borderRadius: 6, letterSpacing: 0.5, flexShrink: 0,
                  }}>NO CONSEC</span>
                )}
              </button>
            );
          })}
        </div>

        <button id="start-over-confirm-btn" onClick={() => canStart && onStart(overType, bowlerId)} style={{
          width: '100%', padding: 15, border: 'none', borderRadius: 14, cursor: canStart ? 'pointer' : 'not-allowed',
          background: canStart ? 'linear-gradient(135deg,#f5c518,#ff8f00)' : 'rgba(255,255,255,0.08)',
          color: canStart ? '#000' : 'var(--text-muted)',
          fontFamily: 'var(--font-heading)', fontSize: 16, fontWeight: 700, letterSpacing: 1,
          boxShadow: canStart ? '0 4px 20px rgba(245,197,24,0.4)' : 'none', transition: 'all 0.2s',
        }}>
          🏏 START OVER {overNumber}
        </button>
      </div>
    </div>
  );
}
