import React from 'react';
import '../../styles/ViewModeSwitch.css';

type ViewMode = 'cells' | 'dyes';

interface ViewModeSwitchProps {
  mode: ViewMode;
  onToggle: () => void;
  className?: string;
  /** Shown beside the switch as keycaps, e.g. "⌘/Ctrl+M". */
  shortcutHint?: string;
}

/** Cells / Dyes switch for the results maps: one button that flips the view,
 *  drawn as the app's sliding switch (a white pill behind the active side). */
export const ViewModeSwitch: React.FC<ViewModeSwitchProps> = ({
  mode,
  onToggle,
  className = '',
  shortcutHint,
}) => {
  const nextMode = mode === 'cells' ? 'dyes' : 'cells';

  return (
    <div className={`view-mode-switch ${className}`.trim()}>
      <button
        type="button"
        className={`view-mode-toggle${mode === 'dyes' ? ' is-dyes' : ''}`}
        onClick={onToggle}
        aria-label={`Switch to ${nextMode} view`}
        title={`Switch to ${nextMode} view`}
      >
        <span className="view-mode-track" aria-hidden="true">
          <span className="view-mode-thumb" />
          <span className="view-mode-side view-mode-side-cells">Cells</span>
          <span className="view-mode-side view-mode-side-dyes">Dyes</span>
        </span>
      </button>
      {shortcutHint && (
        <span className="view-mode-shortcut">
          {shortcutHint.split('+').map((key, index) => (
            <React.Fragment key={index}>
              {index > 0 && '+'}
              <kbd>{key}</kbd>
            </React.Fragment>
          ))}
        </span>
      )}
    </div>
  );
};
