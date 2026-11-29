import { describe, expect, it, vi } from 'vitest';
import type { ReactElement, ReactNode } from 'react';
import { DyeAssignmentModal } from './DyeAssignmentModal';
import { ProgramNameField } from './ProgramNameField';
import { BLANK_DYE } from './types';

/** Every element in a rendered tree; child components are not expanded. */
function elementsOf(node: ReactNode): ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(elementsOf);
  if (!node || typeof node !== 'object' || !('props' in node)) return [];
  const element = node as ReactElement<{ children?: ReactNode }>;
  return [element, ...elementsOf(element.props.children)];
}

/** The dialog has no hooks of its own, so calling it returns its element tree. */
function renderDialog(dyeProgramInput: string) {
  const setDyeProgramInput = vi.fn();
  const tree = DyeAssignmentModal({
    selectedWellCount: 1,
    dyeProgramInput,
    setDyeProgramInput,
    savedPrograms: [{ name: 'Revvity_Phenovue', dyes: [] }],
    setSavedPrograms: vi.fn(),
    savedProgramNames: ['Revvity_Phenovue'],
    setSavedProgramNames: vi.fn(),
    draft: BLANK_DYE,
    setDraft: vi.fn(),
    onAssign: vi.fn(),
    onClose: vi.fn(),
  });
  const elements = elementsOf(tree);
  const field = elements.find((element) => element.type === ProgramNameField);
  if (!field) throw new Error('program name field not rendered');
  return { elements, field, setDyeProgramInput };
}

describe('DyeAssignmentModal', () => {
  it('keeps a picked program name exactly as saved', () => {
    const { field, setDyeProgramInput } = renderDialog('REV');
    field.props.onPick('Revvity_Phenovue');
    expect(setDyeProgramInput).toHaveBeenCalledWith('Revvity_Phenovue');
  });

  it('still upper-cases a typed program name', () => {
    const { field, setDyeProgramInput } = renderDialog('');
    field.props.onChange('newprog');
    expect(setDyeProgramInput).toHaveBeenCalledWith('NEWPROG');
  });

  it('lets only the Assign button submit the dialog', () => {
    const { elements } = renderDialog('NEWPROG');
    const submitting = elements
      .filter((element) => element.type === 'button' && element.props.type !== 'button')
      .map((element) => element.props.className);
    expect(submitting).toEqual(['action-btn']);
  });
});
