import React from 'react';

function Lobby({ gameCode, setGameCode, playerName, setPlayerName, handleCreateGame, handleJoinGame }) {
  return (
    <div className="lobby">
      <input
        type="text"
        placeholder="Your Name"
        value={playerName}
        onChange={(e) => setPlayerName(e.target.value)}
      />
      <button onClick={handleCreateGame}>Create Game</button>
      <hr />
      <input
        type="text"
        placeholder="Game Code"
        value={gameCode}
        onChange={(e) => setGameCode(e.target.value.toUpperCase())}
      />
      <button onClick={handleJoinGame}>Join Game</button>
    </div>
  );
}

export default Lobby;
