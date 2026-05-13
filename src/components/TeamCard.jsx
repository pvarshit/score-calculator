import { useState } from 'react';
import { PlayerItem, AddPlayerModal, DeleteConfirmModal } from './PlayerComponents.jsx';
import { createPlayer } from '../utils.js';

const MAX_PLAYERS = 15;

export default function TeamCard({ team, teamKey, onUpdate, onSwapPlayer, otherTeamName }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const updateTeam = (changes) => onUpdate({ ...team, ...changes });

  const handleAddPlayer = (name, role) => {
    if (team.players.length >= MAX_PLAYERS) return;
    const newPlayer = createPlayer(name, role);
    updateTeam({ players: [...team.players, newPlayer] });
    setShowAddModal(false);
  };

  const handleDeletePlayer = () => {
    updateTeam({ players: team.players.filter(p => p.id !== deleteTarget.id) });
    setDeleteTarget(null);
  };

  const handleNameChange = (playerId, value) => {
    updateTeam({
      players: team.players.map(p => p.id === playerId ? { ...p, name: value } : p),
    });
  };

  const handleRoleChange = (playerId, roleIdx) => {
    const ROLES = ['BAT', 'BOWL', 'AR', 'WK'];
    updateTeam({
      players: team.players.map(p => p.id === playerId ? { ...p, role: ROLES[roleIdx] } : p),
    });
  };

  const handleCaptainToggle = (playerId) => {
    updateTeam({
      players: team.players.map(p => ({
        ...p,
        isCaptain: p.id === playerId ? !p.isCaptain : false,
      })),
    });
  };

  const captain = team.players.find(p => p.isCaptain);

  return (
    <>
      <div className="team-card" id={`team-card-${teamKey}`}>
        <div className="team-header">
          <div className="team-header-left">
            <div className={`team-avatar ${teamKey}`}>
              {teamKey === 'team-a' ? '🔵' : '🔴'}
            </div>
            <div className="team-info">
              <input
                id={`team-name-${teamKey}`}
                className="team-name-input"
                value={team.name}
                onChange={e => updateTeam({ name: e.target.value })}
                placeholder="Team Name"
                maxLength={20}
              />
              <span className="player-count">
                {team.players.length} player{team.players.length !== 1 ? 's' : ''}
                {captain ? ` · C: ${captain.name || 'Unnamed'}` : ''}
              </span>
            </div>
          </div>
          <span className={`team-badge ${teamKey}`}>
            {teamKey === 'team-a' ? 'TEAM A' : 'TEAM B'}
          </span>
        </div>

        <div className="player-list">
          {team.players.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">👥</div>
              <p>No players yet. Add your first player!</p>
            </div>
          ) : (
            team.players.map((player, idx) => (
              <PlayerItem
                key={player.id}
                player={player}
                index={idx}
                onNameChange={val => handleNameChange(player.id, val)}
                onRoleChange={roleIdx => handleRoleChange(player.id, roleIdx)}
                onDelete={() => setDeleteTarget(player)}
                onCaptainToggle={() => handleCaptainToggle(player.id)}
                onSwap={onSwapPlayer ? () => onSwapPlayer(player.id) : undefined}
                otherTeamName={otherTeamName}
              />
            ))
          )}

          {team.players.length < MAX_PLAYERS && (
            <button
              id={`add-player-btn-${teamKey}`}
              className="add-player-btn"
              onClick={() => setShowAddModal(true)}
            >
              <span style={{ fontSize: 18 }}>+</span>
              ADD PLAYER
            </button>
          )}

          {team.players.length >= MAX_PLAYERS && (
            <div style={{ textAlign: 'center', padding: 10, color: 'var(--text-muted)', fontSize: 12, fontFamily: 'var(--font-heading)' }}>
              Max {MAX_PLAYERS} players reached
            </div>
          )}
        </div>
      </div>

      {showAddModal && (
        <AddPlayerModal
          teamName={team.name}
          onConfirm={handleAddPlayer}
          onClose={() => setShowAddModal(false)}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmModal
          playerName={deleteTarget.name || `Player ${team.players.indexOf(deleteTarget) + 1}`}
          onConfirm={handleDeletePlayer}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
}
