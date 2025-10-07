import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import './App.css';

// Import new components
import Lobby from './components/Lobby';
import GameContainer from './components/GameContainer';

const socket = io('http://localhost:5000'); // Connect to your Flask-SocketIO backend

function App() {
  const [gameCode, setGameCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [currentGame, setCurrentGame] = useState(null); // Stores the current game state
  const [playerSid, setPlayerSid] = useState(null); // Stores the current player's SID
  const [isHost, setIsHost] = useState(false); // Stores whether the current player is the host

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

    socket.on('game_ended', (data) => {
      console.log(`Game ${data.game_code} has ended.`);
      setCurrentGame(null);
      setGameCode('');
      setPlayerName('');
      setPlayerSid(null);
      setIsHost(false);
      alert(`Game ${data.game_code} has ended.`);
    });

    return () => {
      socket.off('connect');
      socket.off('game_created');
      socket.off('game_joined');
      socket.off('game_state');
      socket.off('error');
      socket.off('disconnect');
      socket.off('game_ended');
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
    console.log(`App.js: handleAdjustPlayerPoints called for SID: ${sid}, Points: ${points}`);
    if (currentGame) {
      socket.emit('adjust_player_points', { game_code: currentGame.game_code, player_sid: sid, points: points });
      console.log(`App.js: Emitted 'adjust_player_points' for game ${currentGame.game_code}, player ${sid}, points ${points}`);
    } else {
      console.log('App.js: currentGame is null, cannot adjust points.');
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

  const handleEndGame = () => {
    if (currentGame && isHost) {
      if (window.confirm('Are you sure you want to end this game for all players?')) {
        socket.emit('end_game', { game_code: currentGame.game_code });
      }
    }
  };


  return (
    <div className="App">
      <h1>Buzzin' Clone</h1>

      {!currentGame ? (
        <Lobby
          gameCode={gameCode}
          setGameCode={setGameCode}
          playerName={playerName}
          setPlayerName={setPlayerName}
          handleCreateGame={handleCreateGame}
          handleJoinGame={handleJoinGame}
        />
      ) : (
        <GameContainer
          currentGame={currentGame}
          playerSid={playerSid}
          isHost={isHost}
          socket={socket}
          handleBuzz={handleBuzz}
          handleResetBuzzers={handleResetBuzzers}
          handleToggleLock={handleToggleLock}
          handleRemovePlayer={handleRemovePlayer}
          handleRenamePlayer={handleRenamePlayer}
          handleAdjustPlayerPoints={handleAdjustPlayerPoints}
          handleAssignPlayerToTeam={handleAssignPlayerToTeam}
          handleAdjustTeamPoints={handleAdjustTeamPoints}
          handleUpdateSettings={handleUpdateSettings}
          handleEndGame={handleEndGame}
        />
      )}
    </div>
  );
}

export default App;
