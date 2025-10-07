import React from 'react';

function AdminControls({ locked, handleResetBuzzers, handleToggleLock, handleEndGame }) {
  return (
    <div className="admin-controls">
      <button onClick={handleResetBuzzers}>Reset ALL Buzzers</button>
      <button onClick={handleToggleLock}>
        {locked ? 'Unlock Buzzers' : 'Lock Buzzers'}
      </button>
      <button onClick={handleEndGame} className="end-game-button">End Game</button>
    </div>
  );
}

export default AdminControls;
