interface PauseMenuProps {
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
}

export function PauseMenu({ onResume, onRestart, onMainMenu }: PauseMenuProps) {
  return (
    <div className="pause-menu-overlay">
      <div className="pause-menu">
        <h2>Paused</h2>
        <div className="menu-buttons">
          <button onClick={onResume}>Resume</button>
          <button onClick={onRestart}>Restart Level</button>
          <button onClick={onMainMenu}>Main Menu</button>
        </div>
      </div>
    </div>
  );
}
