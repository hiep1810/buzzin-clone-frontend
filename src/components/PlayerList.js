import React from 'react';

function PlayerList({ players, host_sid, isHost, teams_enabled, handleRenamePlayer, handleRemovePlayer, handleAdjustPlayerPoints, handleAssignPlayerToTeam }) {
  return (
    <div className="players-list">
      <h3>Players:</h3>
      <ul>
        {players && players.filter(player => player.sid !== host_sid).map((player) => (
          <li key={player.sid}>
            {player.name} {player.team ? `(Team: ${player.team})` : ''} - Points: {player.points}
            {player.buzzed_at && <span> (Buzzed!)</span>}
            {isHost && (
              <>
                <button onClick={() => { console.log(`Renaming player ${player.sid}`); handleRenamePlayer(player.sid); }}>Rename</button>
                <button onClick={() => { console.log(`Removing player ${player.sid}`); handleRemovePlayer(player.sid); }}>Remove</button>
                <button onClick={() => { console.log(`Adjusting points for ${player.sid}: +1`); handleAdjustPlayerPoints(player.sid, 1); }}>+1 Pt</button>
                <button onClick={() => { console.log(`Adjusting points for ${player.sid}: -1`); handleAdjustPlayerPoints(player.sid, -1); }}>-1 Pt</button>
                {teams_enabled && (
                  <button onClick={() => { console.log(`Assigning team for ${player.sid}`); handleAssignPlayerToTeam(player.sid); }}>Assign Team</button>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PlayerList;
