const ROLES = ['BAT', 'BOWL', 'AR', 'WK'];
const ROLE_COLORS = {
  BAT: { bg: 'rgba(245,197,24,0.15)', color: '#f5c518', border: 'rgba(245,197,24,0.3)' },
  BOWL: { bg: 'rgba(0,188,212,0.15)', color: '#00bcd4', border: 'rgba(0,188,212,0.3)' },
  AR: { bg: 'rgba(0,230,118,0.15)', color: '#00e676', border: 'rgba(0,230,118,0.3)' },
  WK: { bg: 'rgba(255,111,0,0.15)', color: '#ff6f00', border: 'rgba(255,111,0,0.3)' },
};

export function AddPlayerModal({ teamName, onConfirm, onClose }) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('BAT');

  const handleSubmit = () => {
    if (!name.trim()) return;
    onConfirm(name.trim(), role);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Add Player</div>
        <div className="modal-subtitle">Adding to {teamName}</div>

        <label className="form-label">Player Name</label>
        <input
          id="add-player-name-input"
          className="modal-input"
          placeholder="Enter player name..."
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          autoFocus
        />

        <label className="form-label">Role</label>
        <div className="role-grid">
          {ROLES.map(r => (
            <button
              key={r}
              id={`role-option-${r.toLowerCase()}`}
              className={`role-option${role === r ? ' selected' : ''}`}
              onClick={() => setRole(r)}
              style={role === r ? {
                borderColor: ROLE_COLORS[r].border,
                background: ROLE_COLORS[r].bg,
                color: ROLE_COLORS[r].color,
              } : {}}
            >
              {r === 'BAT' ? '🏏 Batsman' : r === 'BOWL' ? '🎳 Bowler' : r === 'AR' ? '⚡ All-Rounder' : '🧤 Wicket-Keeper'}
            </button>
          ))}
        </div>

        <div className="modal-actions">
          <button id="modal-cancel-btn" className="modal-btn cancel" onClick={onClose}>Cancel</button>
          <button id="modal-confirm-btn" className="modal-btn confirm" onClick={handleSubmit} disabled={!name.trim()}>
            Add Player
          </button>
        </div>
      </div>
    </div>
  );
}

export function DeleteConfirmModal({ playerName, onConfirm, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>⚠️</div>
          <div className="modal-title">Remove Player?</div>
          <div className="modal-subtitle" style={{ marginTop: 6, marginBottom: 0 }}>
            <span style={{ color: '#fff', fontWeight: 600 }}>{playerName}</span> will be removed from the team.
          </div>
        </div>
        <div className="modal-actions">
          <button id="delete-cancel-btn" className="modal-btn cancel" onClick={onClose}>Keep</button>
          <button
            id="delete-confirm-btn"
            className="modal-btn confirm"
            style={{ background: 'linear-gradient(135deg, #ff1744, #ff6f00)', color: '#fff' }}
            onClick={onConfirm}
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';

const ROLE_STYLE = (r) => ROLE_COLORS[r] || ROLE_COLORS.BAT;

export function PlayerItem({ player, index, onNameChange, onRoleChange, onDelete, onCaptainToggle, onSwap, otherTeamName }) {
  const [editing, setEditing] = useState(false);
  const rs = ROLE_STYLE(player.role);

  const cycleRole = () => {
    const idx = ROLES.indexOf(player.role);
    onRoleChange((idx + 1) % ROLES.length);
  };

  return (
    <div className="player-item" id={`player-item-${player.id}`}>
      <div className="player-number">{index + 1}</div>

      {player.isCaptain && (
        <div className="captain-badge" title="Captain">C</div>
      )}

      <input
        id={`player-name-${player.id}`}
        className="player-name-input"
        value={player.name}
        placeholder={`Player ${index + 1}`}
        onChange={e => onNameChange(e.target.value)}
        onFocus={() => setEditing(true)}
        onBlur={() => setEditing(false)}
        style={editing ? { background: 'rgba(255,255,255,0.06)' } : {}}
      />

      <button
        id={`role-badge-${player.id}`}
        className="player-role-badge"
        title="Click to cycle role"
        onClick={cycleRole}
        style={{ background: rs.bg, color: rs.color, borderColor: rs.border }}
      >
        {player.role}
      </button>

      <button
        id={`captain-toggle-${player.id}`}
        className="icon-btn"
        title={player.isCaptain ? 'Remove Captain' : 'Make Captain'}
        onClick={onCaptainToggle}
        style={{
          background: player.isCaptain ? 'rgba(245,197,24,0.2)' : 'rgba(255,255,255,0.05)',
          color: player.isCaptain ? '#f5c518' : '#4a5a7a',
          border: player.isCaptain ? '1px solid rgba(245,197,24,0.4)' : '1px solid transparent',
        }}
      >
        ©
      </button>

      {onSwap && (
        <button
          id={`swap-player-${player.id}`}
          className="icon-btn"
          title={`Move to ${otherTeamName || 'other team'}`}
          onClick={onSwap}
          style={{
            background: 'rgba(0,188,212,0.1)',
            color: 'var(--accent-teal)',
            border: '1px solid rgba(0,188,212,0.25)',
            fontSize: 13,
          }}
        >
          ⇄
        </button>
      )}

      <button
        id={`delete-player-${player.id}`}
        className="icon-btn delete"
        title="Remove player"
        onClick={onDelete}
      >
        ✕
      </button>
    </div>
  );
}
