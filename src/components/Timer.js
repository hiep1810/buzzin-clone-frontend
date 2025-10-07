import React, { useEffect, useState } from 'react';

function Timer({ timer_enabled, timer_duration, current_timer_value, timer_running, isHost, game_code, socket }) {
  const [displayTimerValue, setDisplayTimerValue] = useState(0);

  useEffect(() => {
    if (timer_enabled) {
      setDisplayTimerValue(current_timer_value);
    }
  }, [current_timer_value, timer_enabled]);

  useEffect(() => {
    let timerInterval;
    if (timer_enabled && timer_running) {
      timerInterval = setInterval(() => {
        setDisplayTimerValue(prevValue => {
          if (prevValue <= 1) {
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
  }, [timer_running, timer_enabled]);

  const handleSetDuration = (e) => {
    const duration = parseInt(e.target.value);
    if (!isNaN(duration) && duration >= 0) {
      socket.emit('set_timer_duration', { game_code: game_code, duration: duration });
    }
  };

  return (
    <div className="timer-controls">
      <h3>Timer:</h3>
      {isHost ? (
        <>
          <input
            type="number"
            value={timer_duration}
            onChange={handleSetDuration}
            min="0"
          />
          <button onClick={() => socket.emit('start_timer', { game_code: game_code })} disabled={timer_running}>Start</button>
          <button onClick={() => socket.emit('pause_timer', { game_code: game_code })} disabled={!timer_running}>Pause</button>
          <button onClick={() => socket.emit('reset_timer', { game_code: game_code })}>Reset</button>
        </>
      ) : null}
      <p>Time Remaining: {displayTimerValue}s</p>
    </div>
  );
}

export default Timer;
