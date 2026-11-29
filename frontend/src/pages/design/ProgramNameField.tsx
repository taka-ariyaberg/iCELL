/** The program name field of the "Assign … to Dye Program" dialog, with an
 *  app-styled list of the saved programs that match what is typed (it replaces
 *  the browser's own datalist suggestions). Like the datalist, the list opens on
 *  a click, typing or the arrow keys, not when the dialog opens. A picked
 *  program is reported by its saved name (onPick), apart from typing
 *  (onChange). The list floats in the top layer (a popover) so a scrolling
 *  dialog never clips it. */

import { useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { generateDyeColor } from '../../components/plate/PlateVisualization';

/** Gap between the field and the list (px). */
const MENU_GAP_PX = 4;
/** Room the list keeps free above the bottom of the window (px). */
const MENU_WINDOW_MARGIN_PX = 16;

/** Puts the list right under the field; the list is fixed to the window. */
function placeUnder(menu: HTMLElement, field: HTMLElement) {
  const box = field.getBoundingClientRect();
  menu.style.top = `${box.bottom + MENU_GAP_PX}px`;
  menu.style.left = `${box.left}px`;
  menu.style.width = `${box.width}px`;
  menu.style.setProperty(
    '--combo-space-below',
    `${window.innerHeight - box.bottom - MENU_GAP_PX - MENU_WINDOW_MARGIN_PX}px`,
  );
}

interface ProgramNameFieldProps {
  id: string;
  value: string;
  savedProgramNames: string[];
  placeholder: string;
  /** Receives the typed text. */
  onChange: (text: string) => void;
  /** Receives the name of the program picked from the list, exactly as saved. */
  onPick: (name: string) => void;
}

export const ProgramNameField = ({
  id,
  value,
  savedProgramNames,
  placeholder,
  onChange,
  onPick,
}: ProgramNameFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  // The highlighted row; reset whenever the list closes, so it always points into `matches`.
  const [activeIndex, setActiveIndex] = useState(-1);
  const query = value.trim().toUpperCase();
  const matches = savedProgramNames.filter((name) => name.toUpperCase().includes(query));
  const menuOpen = isOpen && matches.length > 0;
  const menuId = `${id}-suggestions`;

  // Show the list in the top layer while it is open, and follow the field when
  // the window scrolls or resizes or the dialog's opening animation ends.
  // React 18 has no `popover` prop, so the attribute is set here.
  useLayoutEffect(() => {
    const menu = menuRef.current;
    const input = inputRef.current;
    if (!menuOpen || !menu || !input) return undefined;
    const follow = () => placeUnder(menu, input);
    menu.setAttribute('popover', 'manual');
    follow();
    menu.showPopover();
    window.addEventListener('resize', follow);
    window.addEventListener('scroll', follow, true);
    window.addEventListener('animationend', follow, true);
    return () => {
      window.removeEventListener('resize', follow);
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('animationend', follow, true);
      if (menu.matches(':popover-open')) menu.hidePopover();
    };
  }, [menuOpen]);

  // Typing can show or hide the dye section below, which re-centres the dialog
  // and moves the field, so the open list follows it after every render.
  useLayoutEffect(() => {
    if (menuRef.current && inputRef.current) placeUnder(menuRef.current, inputRef.current);
  });

  const closeMenu = () => {
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const pick = (name: string) => {
    onPick(name);
    closeMenu();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (matches.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((i) => (i + 1) % matches.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((i) => (i <= 0 ? matches.length - 1 : i - 1));
    } else if (e.key === 'Enter' && menuOpen && activeIndex >= 0) {
      e.preventDefault();
      pick(matches[activeIndex]);
    } else if (e.key === 'Escape' && menuOpen) {
      e.preventDefault();
      closeMenu();
    }
  };

  return (
    <div className="combo-field">
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={menuOpen}
        aria-controls={menuOpen ? menuId : undefined}
        aria-activedescendant={menuOpen && activeIndex >= 0 ? `${menuId}-${activeIndex}` : undefined}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
          setActiveIndex(-1);
        }}
        onFocus={(e) => e.target.select()}
        onClick={() => setIsOpen(true)}
        onBlur={closeMenu}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoComplete="off"
        autoFocus
      />
      {menuOpen && (
        // Pressing anywhere in the list (a row or its scrollbar) keeps focus in the
        // field; a row is picked on the full click, so nothing under the list gets it.
        <div
          ref={menuRef}
          id={menuId}
          className="combo-menu combo-menu--floating"
          role="listbox"
          aria-label="Saved programs"
          onMouseDown={(e) => e.preventDefault()}
        >
          {matches.map((name, index) => (
            <div
              key={name}
              id={`${menuId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              className={`combo-option${index === activeIndex ? ' is-active' : ''}`}
              onClick={() => pick(name)}
            >
              <span className="combo-dot" style={{ backgroundColor: generateDyeColor(name) }} />
              <span className="combo-name">{name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
