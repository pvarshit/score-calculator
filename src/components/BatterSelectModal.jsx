import { useState } from 'react';

export default function BatterSelectModal({ battingTeam, outBatterIds, existingStrikerId, existingNonStrikerId, isNewBatsman, onConfirm }) {
  // isNewBatsman = true: just pick 1 replacement (after wicket)
  // isNewBatsman = false: pick both opener striker + non-striker

  const available = battingTeam?.players?.filter(p => !outBatterIds?.includes(p.id)) ?? [];

  const [striker, setStriker]       = useState(isNewBatsman ? null : null);
  const [nonStriker, setNonStriker] = useState(isNewBatsman ? existingNonStrikerId : null);

  const canConfirm = isNewBatsman
    ? striker !== null
    : striker !== null && nonStriker !== null && striker !== nonStriker;

  const handleConfirm = () => {
    if (!canConfirm) return;
    if (isNewBatsman) {
      onConfirm({ strikerId: striker, nonStrikerId: existingNonStrikerId });
    } else {
      onConfirm({ strikerId: striker, nonStrikerId: nonStriker });
    }
  };

  const PlayerRow = ({ playerId, label, color, onSelect }) => {
    const teal = color === 'teal';
    return (
      <div style={{ marginBottom: 12 }}>
        <div style={{
          fontSize: 10, fontFamily: 'var(--font-heading)', letterSpacing: 1.5,
          color: teal ? 'var(--accent-teal)' : 'var(--accent-gold)',
          marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6,
        }}>
          {teal ? '🏏 STRIKER' : '🏃 NON-STRIKER'} {label && `— ${label}`}
        </div>
        <div style={{ maxHeight: 160, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 5 }}>
          {available.map((p, i) => {
            const isSel = playerId === p.id;
            const isOtherSel = !isNewBatsman && (
              (teal && nonStriker === p.id) || (!teal && striker === p.id)
            );
            return (
              <button
                key={p.id}
                id={`batter-select-${color}-${p.id}`}
                disabled={isOtherSel}
                onClick={() => onSelect(p.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 14px', borderRadius: 11, cursor: isOtherSel ? 'not-allowed' : 'pointer',
                  transition: 'all 0.18s', opacity: isOtherSel ? 0.35 : 1,
                  border: isSel
                    ? `1.5px solid ${teal ? 'var(--accent-teal)' : 'var(--accent-gold)'}`
                    : '1.5px solid rgba(255,255,255,0.07)',
                  background: isSel
                    ? (teal ? 'rgba(0,188,212,0.12)' : 'rgba(245,197,24,0.12)')
                    : 'rgba(255,255,255,0.03)',
                  color: isSel
                    ? (teal ? 'var(--accent-teal)' : 'var(--accent-gold)')
                    : 'var(--text-secondary)',
                  boxShadow: isSel
                    ? `0 0 10px ${teal ? 'rgba(0,188,212,0.2)' : 'rgba(245,197,24,0.2)'}`
                    : 'none',
                }}
              >
                <div style={{
                  width: 24, height: 24, borderRadius: 7, flexShrink: 0,
                  background: isSel ? (teal ? 'rgba(0,188,212,0.2)' : 'rgba(245,197,24,0.2)') : 'rgba(255,255,255,0.07)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 10, fontFamily: 'var(--font-heading)', fontWeight: 700,
                }}>{i + 1}</div>
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 700 }}>
                    {p.name || `Player ${i + 1}`}
                  </div>
                  <div style={{ fontSize: 10, opacity: 0.55, marginTop: 1 }}>{p.role}</div>
                </div>
                {p.isCaptain && <span style={{ fontSize: 9, color: 'var(--accent-gold)', fontFamily: 'var(--font-heading)', fontWeight: 700 }}>©</span>}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card" style={{ maxWidth: 420 }} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontFamily: 'var(--font-heading)', color: 'var(--text-muted)', letterSpacing: 2, marginBottom: 4 }}>
            {isNewBatsman ? '🔴 WICKET — NEW BATSMAN' : `${battingTeam?.name} — OPENING PAIR`}
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 900, background: 'linear-gradient(135deg,#f5c518,#ff8f00)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            {isNewBatsman ? 'SELECT NEW BATSMAN' : 'SELECT BATSMEN'}
          </div>
        </div>

        {/* Striker select */}
        <PlayerRow
          playerId={striker}
          label={isNewBatsman ? '(replaces dismissed)' : ''}
          color="teal"
          onSelect={setStriker}
        />

        {/* Non-striker — only for openers, not for replacement */}
        {!isNewBatsman && (
          <PlayerRow
            playerId={nonStriker}
            color="gold"
            onSelect={setNonStriker}
          />
        )}

        {/* If replacement, show who is non-striker (locked) */}
        {isNewBatsman && existingNonStrikerId && (
          <div style={{ padding: '10px 14px', borderRadius: 11, background: 'rgba(245,197,24,0.07)', border: '1px solid rgba(245,197,24,0.15)', marginBottom: 14 }}>
            <div style={{ fontSize: 10, fontFamily: 'var(--font-heading)', color: 'var(--accent-gold)', letterSpacing: 1.5, marginBottom: 4 }}>🏃 NON-STRIKER (ALREADY AT CREASE)</div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: 13, color: 'var(--text-secondary)', fontWeight: 700 }}>
              {battingTeam?.players?.find(p => p.id === existingNonStrikerId)?.name || 'Player'}
            </div>
          </div>
        )}

        <button
          id="batter-confirm-btn"
          onClick={handleConfirm}
          style={{
            width: '100%', padding: 14, border: 'none', borderRadius: 14,
            background: canConfirm ? 'linear-gradient(135deg,#f5c518,#ff8f00)' : 'rgba(255,255,255,0.08)',
            color: canConfirm ? '#000' : 'var(--text-muted)',
            fontFamily: 'var(--font-heading)', fontSize: 15, fontWeight: 700, letterSpacing: 1,
            cursor: canConfirm ? 'pointer' : 'not-allowed',
            boxShadow: canConfirm ? '0 4px 20px rgba(245,197,24,0.4)' : 'none',
            transition: 'all 0.2s',
          }}
        >
          🏏 {isNewBatsman ? 'SEND IN BATSMAN' : 'OPEN THE BATTING'}
        </button>
      </div>
    </div>
  );
}
