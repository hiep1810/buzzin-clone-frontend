import React from 'react';

function AdminControls({ locked, handleResetBuzzers, handleToggleLock }) {
  return (
    <div className="admin-controls">
      <button onClick={handleResetBuzzers}>Reset ALL Buzzers</button>
      <button onClick={handleToggleLock}>
        {locked ? 'Unlock Buzzers' : 'Lock Buzzers'}
      </button>
    </div>
  );
}

export default AdminControls;
