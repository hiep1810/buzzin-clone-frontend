import React from 'react';
import PlayerList from './PlayerList';
import BuzzOrder from './BuzzOrder';
import TeamList from './TeamList';
import AdminControls from './AdminControls';
import SettingsMenu from './SettingsMenu';
import Timer from './Timer';

function GameContainer({
  currentGame,
  playerSid,
  isHost,
  socket,
  handleBuzz,
  handleResetBuzzers,
  handleToggleLock,
  handleEndGame,
  handleRemovePlayer,
  handleRenamePlayer,
  handleAdjustPlayerPoints,
  handleAssignPlayerToTeam,
  handleAdjustTeamPoints,
  handleUpdateSettings
}) {
  const { game_code, players, buzz_order, locked, settings, teams, host_sid, host_name, timer_duration, current_timer_value, timer_running, timer_enabled } = currentGame;

  return (
    <div className="game">
      <h2>Game Code: {game_code}</h2>
      <h3>Your Name: {playerSid} {isHost ? "(Host)" : ""}</h3>
      {isHost && host_name && <p>Game Host: {host_name}</p>}

      <button
        onClick={handleBuzz}
        disabled={
          isHost ||
          locked ||
          buzz_order.includes(playerSid) ||
          (timer_enabled && current_timer_value === 0)
        }
      >
        Buzz In!
      </button>

      {isHost && (
        <AdminControls
          locked={locked}
          handleResetBuzzers={handleResetBuzzers}
          handleToggleLock={handleToggleLock}
          handleEndGame={handleEndGame}
        />
      )}

      <PlayerList
        players={players}
        host_sid={host_sid}
        isHost={isHost}
        teams_enabled={settings.teams_enabled}
        handleRenamePlayer={handleRenamePlayer}
        handleRemovePlayer={handleRemovePlayer}
        handleAdjustPlayerPoints={handleAdjustPlayerPoints}
        handleAssignPlayerToTeam={handleAssignPlayerToTeam}
      />

      <BuzzOrder buzz_order={buzz_order} />

      {settings.teams_enabled && (
        <TeamList
          teams={teams}
          isHost={isHost}
          handleAdjustTeamPoints={handleAdjustTeamPoints}
        />
      )}

      {isHost && (
        <SettingsMenu
          settings={settings}
          handleUpdateSettings={handleUpdateSettings}
        />
      )}

      {timer_enabled && (
        <Timer
          timer_enabled={timer_enabled}
          timer_duration={timer_duration}
          current_timer_value={current_timer_value}
          timer_running={timer_running}
          isHost={isHost}
          game_code={game_code}
          socket={socket}
        />
      )}
    </div>
  );
}

export default GameContainer;
