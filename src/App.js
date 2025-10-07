import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import './App.css';

const socket = io('http://localhost:5000'); // Connect to your Flask-SocketIO backend

function App() {
  const [gameCode, setGameCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [currentGame, setCurrentGame] = useState(null); // Stores the current game state
  const [playerSid, setPlayerSid] = useState(null); // Stores the current player's SID
  const [isHost, setIsHost] = useState(false); // Stores whether the current player is the host
  const [displayTimerValue, setDisplayTimerValue] = useState(0); // For smooth client-side timer display

  useEffect(() => {
    if (currentGame && currentGame.timer_enabled) {
      setDisplayTimerValue(currentGame.current_timer_value);
    }
  }, [currentGame?.current_timer_value, currentGame?.timer_enabled]);

  useEffect(() => {
    let timerInterval;
    if (currentGame && currentGame.timer_enabled && currentGame.timer_running) {
      timerInterval = setInterval(() => {
        setDisplayTimerValue(prevValue => {
          if (prevValue <= 1) { // Stop at 0
            clearInterval(timerInterval);
            return 0;
          }
          return prevValue - 1;
        });
      }, 1000);
    } else if (timerInterval) {
      clearInterval(timerInterval);
    }

    return () => clearInterval(timerInterval);
  }, [currentGame?.timer_running, currentGame?.timer_enabled]);


  useEffect(() => {
    socket.on('connect', () => {
      console.log('Connected to backend');
    });

    socket.on('game_created', (data) => {
      console.log('Game created:', data);
      setGameCode(data.game_code);
      setPlayerSid(data.player_sid);
      setIsHost(data.is_host);
    });

    socket.on('game_joined', (data) => {
      console.log('Game joined:', data);
      setGameCode(data.game_code);
      setPlayerSid(data.player_sid);
      setIsHost(data.is_host);
      setCurrentGame(data.game_state); // Set the initial game state directly
    });

    socket.on('game_state', (state) => {
      console.log('Game state updated:', state);
      setCurrentGame(state);
    });

    socket.on('error', (data) => {
      console.error('Error from backend:', data.message);
      alert(data.message);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from backend');
      setCurrentGame(null);
      setGameCode('');
      setPlayerName('');
      setPlayerSid(null);
      setIsHost(false);
    });

    return () => {
      socket.off('connect');
      socket.off('game_created');
      socket.off('game_joined');
      socket.off('game_state');
      socket.off('error');
      socket.off('disconnect');
    };
  }, []);

  const handleCreateGame = () => {
    if (playerName) {
      socket.emit('create_game', { player_name: playerName });
    } else {
      alert('Please enter your name to create a game.');
    }
  };

  const handleJoinGame = () => {
    if (gameCode && playerName) {
      socket.emit('join_game', { game_code: gameCode, player_name: playerName });
    } else {
      alert('Please enter a game code and your name to join.');
    }
  };

  const handleBuzz = () => {
    if (currentGame && playerSid) {
      socket.emit('buzz', { game_code: currentGame.game_code });
    }
  };

  const handleResetBuzzers = () => {
    if (currentGame) {
      socket.emit('reset_buzzers', { game_code: currentGame.game_code });
    }
  };

  const handleToggleLock = () => {
    if (currentGame) {
      socket.emit('toggle_lock', { game_code: currentGame.game_code });
    }
  };

  const handleRemovePlayer = (sidToRemove) => {
    if (currentGame) {
      socket.emit('remove_player', { game_code: currentGame.game_code, player_sid: sidToRemove });
    }
  };

  const handleRenamePlayer = (sidToRename) => {
    const newName = prompt('Enter new name for player:');
    if (newName && currentGame) {
      socket.emit('rename_player', { game_code: currentGame.game_code, player_sid: sidToRename, new_name: newName });
    }
  };

  const handleAdjustPlayerPoints = (sid, points) => {
    if (currentGame) {
      socket.emit('adjust_player_points', { game_code: currentGame.game_code, player_sid: sid, points: points });
    }
  };

  const handleAssignPlayerToTeam = (sid) => {
    const teamName = prompt('Enter team name:');
    if (teamName && currentGame) {
      socket.emit('assign_player_to_team', { game_code: currentGame.game_code, player_sid: sid, team_name: teamName });
    }
  };

  const handleAdjustTeamPoints = (teamName, points) => {
    if (currentGame) {
      socket.emit('adjust_team_points', { game_code: currentGame.game_code, team_name: teamName, points: points });
    }
  };

  const handleUpdateSettings = (newSettings) => {
    if (currentGame) {
      socket.emit('update_settings', { game_code: currentGame.game_code, settings: newSettings });
    }
  };


  return (
    <div className="App">
      <h1>Buzzin' Clone</h1>

      {!currentGame ? (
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
      ) : (
        <div className="game">
          <h2>Game Code: {currentGame.game_code}</h2>
          <h3>Your Name: {playerName} (SID: {playerSid}) {isHost ? "(Host)" : ""}</h3>
          {isHost && currentGame.host_name && <p>Game Host: {currentGame.host_name}</p>}

          <button
            onClick={handleBuzz}
            disabled={
              isHost ||
              currentGame.locked ||
              currentGame.buzz_order.includes(playerSid) ||
              (currentGame.timer_enabled && displayTimerValue === 0)
            }
          >
            Buzz In!
          </button>

          {isHost && (
            <div className="admin-controls">
              <button onClick={handleResetBuzzers}>Reset ALL Buzzers</button>
              <button onClick={handleToggleLock}>
                {currentGame.locked ? 'Unlock Buzzers' : 'Lock Buzzers'}
              </button>
            </div>
          )}

          <div className="players-list">
            <h3>Players:</h3>
            <ul>
              {currentGame.players && Object.entries(currentGame.players).filter(([sid, player]) => sid !== currentGame.host_sid).map(([sid, player]) => (
                <li key={sid}>
                  {player.name} {player.team ? `(Team: ${player.team})` : ''} - Points: {player.points}
                  {player.buzzed_at && <span> (Buzzed!)</span>}
                  {isHost && (
                    <>
                      <button onClick={() => handleRenamePlayer(sid)}>Rename</button>
                      <button onClick={() => handleRemovePlayer(sid)}>Remove</button>
                      <button onClick={() => handleAdjustPlayerPoints(sid, 1)}>+1 Pt</button>
                      <button onClick={() => handleAdjustPlayerPoints(sid, -1)}>-1 Pt</button>
                      {currentGame.settings.teams_enabled && (
                        <button onClick={() => handleAssignPlayerToTeam(sid)}>Assign Team</button>
                      )}
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="buzz-order">
            <h3>Buzz Order:</h3>
            <ol>
              {currentGame.buzz_order.map((player, index) => (
                <li key={player.sid}>{player.name}</li>
              ))}
            </ol>
          </div>

          {currentGame.settings.teams_enabled && (
            <div className="teams-list">
              <h3>Teams:</h3>
              <ul>
                {currentGame.teams && Object.entries(currentGame.teams).map(([teamName, team]) => (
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
          )}

          {isHost && (
            <div className="settings">
              <h3>Settings:</h3>
              <label>
                Enable Teams:
                <input
                  type="checkbox"
                  checked={currentGame.settings.teams_enabled}
                  onChange={(e) => handleUpdateSettings({ teams_enabled: e.target.checked })}
                />
              </label>
              <label>
                Early Buzz Penalty:
                <input
                  type="checkbox"
                  checked={currentGame.settings.early_buzz_penalty}
                  onChange={(e) => handleUpdateSettings({ early_buzz_penalty: e.target.checked })}
                />
              </label>
              <label>
                Sound Enabled:
                <input
                  type="checkbox"
                  checked={currentGame.settings.sound_enabled}
                  onChange={(e) => handleUpdateSettings({ sound_enabled: e.target.checked })}
                />
              </label>
              <label>
                Points Enabled:
                <input
                  type="checkbox"
                  checked={currentGame.settings.points_enabled}
                  onChange={(e) => handleUpdateSettings({ points_enabled: e.target.checked })}
                />
              </label>
              {/* New Timer Setting */}
              <label>
                Enable Timer:
                <input
                  type="checkbox"
                  checked={currentGame.settings.timer_enabled}
                  onChange={(e) => handleUpdateSettings({ timer_enabled: e.target.checked })}
                />
              </label>
            </div>
          )}

          {/* Timer UI - Visible to all if enabled, interactive for host */}
          {currentGame.settings.timer_enabled && (
            <div className="timer-controls">
              <h3>Timer:</h3>
              {isHost ? (
                <>
                  <input
                    type="number"
                    value={currentGame.timer_duration}
                    onChange={(e) => socket.emit('set_timer_duration', { game_code: currentGame.game_code, duration: parseInt(e.target.value) || 0 })}
                    min="0"
                  />
                  <button onClick={() => socket.emit('start_timer', { game_code: currentGame.game_code })} disabled={currentGame.timer_running}>Start</button>
                  <button onClick={() => socket.emit('pause_timer', { game_code: currentGame.game_code })} disabled={!currentGame.timer_running}>Pause</button>
                  <button onClick={() => socket.emit('reset_timer', { game_code: currentGame.game_code })}>Reset</button>
                </>
              ) : null}
              <p>Time Remaining: {displayTimerValue}s</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
