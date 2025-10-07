import React from 'react';

function TeamList({ teams, isHost, handleAdjustTeamPoints }) {
  return (
    <div className="teams-list">
      <h3>Teams:</h3>
      <ul>
        {teams && Object.entries(teams).map(([teamName, team]) => (
          <li key={teamName}>
            {teamName} - Points: {team.points}
            {isHost && (
              <>
                <button onClick={() => handleAdjustTeamPoints(teamName, 1)}>+1 Pt</button>
                <button onClick={() => handleAdjustTeamPoints(teamName, -1)}>-1 Pt</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default TeamList;
