/** The plate toolbar's "Interactions" button and the floating panel it opens,
 *  plus the plate's shortcut list that usually fills it. The panel closes on
 *  Esc, on a click outside it, or with its close button.
 */

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { CloseIcon, KeyboardIcon } from '../icons/AppIcons';

interface PlateShortcutListProps {
  designMode: 'cells' | 'dyes';
  /** All interactions go through external callbacks (the results-page viewers). */
  isViewerMode: boolean;
  /** Legacy read-only viewer with an onGroupSelect callback: click and shift-click only. */
  isLegacyViewer: boolean;
}

/** One row of the shortcut list: the keys on the left, what they do on the right. */
const Shortcut = ({ keys, children }: { keys: ReactNode; children: ReactNode }) => (
  <li>
    <span className="shortcut-keys">{keys}</span>
    <span>{children}</span>
  </li>
);

const Word = ({ children }: { children: ReactNode }) => (
  <span className="shortcut-word">{children}</span>
);

/** The mouse and keyboard shortcuts that work on the plate where it is shown. */
export const PlateShortcutList = ({ designMode, isViewerMode, isLegacyViewer }: PlateShortcutListProps) => {
  if (isLegacyViewer) {
    return (
      <ul className="shortcut-list">
        <Shortcut keys={<Word>Click</Word>}>Toggle well</Shortcut>
        <Shortcut keys={<><kbd>Shift</kbd>+<Word>Click</Word></>}>Add to selection</Shortcut>
      </ul>
    );
  }

  return (
    <ul className="shortcut-list">
      {designMode === 'dyes' && !isViewerMode
        ? <Shortcut keys={<Word>Click</Word>}>Select (unassigned) / Deassign (assigned)</Shortcut>
        : <Shortcut keys={<Word>Click</Word>}>Toggle well</Shortcut>}
      <Shortcut keys={<><kbd>Shift</kbd>+<Word>Drag</Word></>}>Select region</Shortcut>
      <Shortcut keys={<><kbd>Opt/Alt</kbd>+<Word>Drag</Word></>}>Deselect region</Shortcut>
      <Shortcut keys={<><kbd>⌘/Ctrl</kbd>+<kbd>A</kbd></>}>Select all wells</Shortcut>
      <Shortcut keys={<><kbd>⌘/Ctrl</kbd>+<kbd>D</kbd></>}>Deselect all wells</Shortcut>
      {!isViewerMode && <Shortcut keys={<><kbd>⌘/Ctrl</kbd>+<kbd>Z</kbd></>}>Undo</Shortcut>}
      {!isViewerMode && <Shortcut keys={<><kbd>⌘/Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd></>}>Redo</Shortcut>}
      {!isViewerMode && <Shortcut keys={<><kbd>⌘/Ctrl</kbd>+<kbd>G</kbd></>}>Assign group</Shortcut>}
      {!isViewerMode && <Shortcut keys={<><kbd>⌘/Ctrl</kbd>+<kbd>P</kbd></>}>Assign dye program</Shortcut>}
      <Shortcut keys={<><kbd>⌘/Ctrl</kbd>+<kbd>M</kbd></>}>Toggle cells / dyes {isViewerMode ? 'view' : 'mode'}</Shortcut>
    </ul>
  );
};

export const InteractionsPopover = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Close, handing focus back to the button only if it was inside the panel.
  const close = useCallback(() => {
    const hadFocus = !!rootRef.current?.contains(document.activeElement);
    setIsOpen(false);
    if (hadFocus) triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setIsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, close]);

  return (
    <div className="interactions" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className={`interactions-trigger${isOpen ? ' is-open' : ''}`}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <KeyboardIcon />
        Interactions
      </button>
      <div id={panelId} className="interactions-panel" hidden={!isOpen}>
        <div className="interactions-panel-head">
          <h4>Interactions</h4>
          <button type="button" className="interactions-close" aria-label="Close interactions" onClick={close}>
            <CloseIcon size={14} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
