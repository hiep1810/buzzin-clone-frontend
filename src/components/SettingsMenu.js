import React from 'react';

function SettingsMenu({ settings, handleUpdateSettings }) {
  return (
    <div className="settings">
      <h3>Settings:</h3>
      <label>
        Enable Teams:
        <input
          type="checkbox"
          checked={settings.teams_enabled}
          onChange={(e) => handleUpdateSettings({ teams_enabled: e.target.checked })}
        />
      </label>
      <label>
        Early Buzz Penalty:
        <input
          type="checkbox"
          checked={settings.early_buzz_penalty}
          onChange={(e) => handleUpdateSettings({ early_buzz_penalty: e.target.checked })}
        />
      </label>
      <label>
        Sound Enabled:
        <input
          type="checkbox"
          checked={settings.sound_enabled}
          onChange={(e) => handleUpdateSettings({ sound_enabled: e.target.checked })}
        />
      </label>
      <label>
        Points Enabled:
        <input
          type="checkbox"
          checked={settings.points_enabled}
          onChange={(e) => handleUpdateSettings({ points_enabled: e.target.checked })}
        />
      </label>
      <label>
        Enable Timer:
        <input
          type="checkbox"
          checked={settings.timer_enabled}
          onChange={(e) => handleUpdateSettings({ timer_enabled: e.target.checked })}
        />
      </label>
    </div>
  );
}

export default SettingsMenu;
