import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  PlateVisualization,
  generateDistinctColors,
  generateDyeColor,
} from '../plate/PlateVisualization';
import { ViewModeSwitch } from '../inputs/ViewModeSwitch';
import { DownloadIcon } from '../icons/AppIcons';
import { downloadFile } from '../../utils/export/exportUtils';
import { buildDownloadFilenameFromBase } from '../../utils/export/downloadFilenames';
import {
  mergeProtocolDetails,
  normalizeProtocolInstructions,
  parseProtocolSections,
  parseProtocolSteps,
  parseWellList,
} from '../../utils/protocolInstructions';
import { ProtocolDetailCard } from './ProtocolDetailCard';
import { ProtocolEntry, ProtocolMode } from './protocolTypes';
import '../../styles/ProtocolSection.css';

interface ProtocolSectionProps {
  instructions: string;
  exportBaseName?: string;
  onDownloadIMeta?: (() => void) | null;
  hasIMetaDownload?: boolean;
  seedingSummary: Record<string, unknown>[];
  dyeSummary?: Record<string, unknown>[];
  plateType?: string;
  numPlates?: number;
  mode?: string;
  wells?: Record<string, string>;
}

const formatUl = (value: unknown): string => `${Number(value ?? 0).toFixed(1)} uL`;

const uniqueStrings = (values: Array<string | undefined>): string[] => (
  Array.from(new Set(values.filter((value): value is string => Boolean(value && value.trim()))))
);

const buildUniqueLabels = (labels: string[]): string[] => {
  const totals = new Map<string, number>();
  const counts = new Map<string, number>();

  labels.forEach((label) => {
    totals.set(label, (totals.get(label) ?? 0) + 1);
  });

  return labels.map((label) => {
    if ((totals.get(label) ?? 0) <= 1) return label;
    const nextCount = (counts.get(label) ?? 0) + 1;
    counts.set(label, nextCount);
    return `${label} batch ${nextCount}`;
  });
};

export const ProtocolSection: React.FC<ProtocolSectionProps> = ({
  instructions,
  exportBaseName = 'iCELL_plate',
  onDownloadIMeta = null,
  hasIMetaDownload = false,
  seedingSummary,
  dyeSummary = [],
  plateType = '96',
  numPlates = 1,
  mode = 'no_dye',
  wells = {},
}) => {
  const [protocolMode, setProtocolMode] = useState<ProtocolMode>('cells');
  const [activeCellEntryId, setActiveCellEntryId] = useState<string | null>(null);
  const [activeDyeEntryId, setActiveDyeEntryId] = useState<string | null>(null);
  const [protocolColumnHeight, setProtocolColumnHeight] = useState<number | null>(null);
  const plateColumnRef = useRef<HTMLDivElement | null>(null);

  const toggleProtocolMode = () => {
    setProtocolMode((prev) => prev === 'cells' ? 'dyes' : 'cells');
  };

  const displayInstructions = useMemo(
    () => normalizeProtocolInstructions(instructions, numPlates),
    [instructions, numPlates],
  );

  const instructionSections = useMemo(
    () => parseProtocolSections(displayInstructions),
    [displayInstructions],
  );

  const cellSteps = useMemo(() => {
    const section = instructionSections.find((entry) => entry.title === 'CELL SUSPENSION PREPARATION');
    if (!section) return [];
    return parseProtocolSteps(section.lines).steps;
  }, [instructionSections]);

  const dyeSteps = useMemo(() => {
    const section = instructionSections.find((entry) => entry.title === 'DYE MASTERMIX PREPARATION');
    if (!section) return [];
    return parseProtocolSteps(section.lines).steps;
  }, [instructionSections]);

  const cellEntries = useMemo<ProtocolEntry[]>(() => {
    const rawEntries = seedingSummary.map((row, index) => {
      const patternWells = parseWellList(row.wells);
      const regionNames = uniqueStrings(patternWells.map((well) => wells[well]));
      const step = cellSteps[index];
      const cellsPerWell = Number(row.cells_per_well ?? 0);
      const totalWellCount = Number(row.n_wells ?? patternWells.length);
      const displayName = regionNames.length === 1 ? regionNames[0] : `Cell Prep ${index + 1}`;

      return {
        id: `protocol-cell-${index + 1}`,
        plateKey: displayName,
        title: displayName,
        subtitle: `${cellsPerWell.toLocaleString()} cells/well`,
        wells: patternWells,
        totalWellCount,
        details: mergeProtocolDetails(step?.details ?? []),
      };
    });

    const uniqueLabels = buildUniqueLabels(rawEntries.map((entry) => entry.title));
    return rawEntries.map((entry, index) => ({
      ...entry,
      plateKey: uniqueLabels[index],
      title: uniqueLabels[index],
    }));
  }, [cellSteps, seedingSummary, wells]);

  const dyeEntries = useMemo<ProtocolEntry[]>(() => {
    const rawEntries = (dyeSummary ?? []).map((row, index) => {
      const patternWells = parseWellList(row.wells);
      const dyeProgram = String(row.dye_program ?? `Dye Program ${index + 1}`);
      const step = dyeSteps[index];
      const totalWellCount = Number(row.n_wells ?? patternWells.length);

      return {
        id: `protocol-dye-${index + 1}`,
        plateKey: dyeProgram,
        title: dyeProgram,
        subtitle: `${formatUl(row.mastermix_dispense_ul_per_well)} dye mastermix / well`,
        wells: patternWells,
        totalWellCount,
        details: mergeProtocolDetails(step?.details ?? []),
      };
    });

    const uniqueLabels = buildUniqueLabels(rawEntries.map((entry) => entry.title));
    return rawEntries.map((entry, index) => ({
      ...entry,
      plateKey: uniqueLabels[index],
      title: uniqueLabels[index],
    }));
  }, [dyeSteps, dyeSummary]);

  const cellEntryByWell = useMemo(() => {
    const entryMap = new Map<string, ProtocolEntry>();
    cellEntries.forEach((entry) => {
      entry.wells.forEach((well) => entryMap.set(well, entry));
    });
    return entryMap;
  }, [cellEntries]);

  const dyeEntryByWell = useMemo(() => {
    const entryMap = new Map<string, ProtocolEntry>();
    dyeEntries.forEach((entry) => {
      entry.wells.forEach((well) => entryMap.set(well, entry));
    });
    return entryMap;
  }, [dyeEntries]);

  useEffect(() => {
    if (!cellEntries.some((entry) => entry.id === activeCellEntryId)) {
      setActiveCellEntryId(cellEntries[0]?.id ?? null);
    }
  }, [activeCellEntryId, cellEntries]);

  useEffect(() => {
    if (!dyeEntries.some((entry) => entry.id === activeDyeEntryId)) {
      setActiveDyeEntryId(dyeEntries[0]?.id ?? null);
    }
  }, [activeDyeEntryId, dyeEntries]);

  useEffect(() => {
    if (protocolMode === 'dyes' && (mode !== 'dye' || dyeEntries.length === 0)) {
      setProtocolMode('cells');
    }
  }, [dyeEntries.length, mode, protocolMode]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      if (e.key.toLowerCase() !== 'm') return;
      if (mode !== 'dye' || dyeEntries.length === 0) return;

      const inInput = document.activeElement instanceof HTMLInputElement
        || document.activeElement instanceof HTMLTextAreaElement
        || document.activeElement instanceof HTMLSelectElement;
      if (inInput) return;

      e.preventDefault();
      toggleProtocolMode();
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [dyeEntries.length, mode]);

  useEffect(() => {
    const plateColumn = plateColumnRef.current;
    if (!plateColumn || typeof ResizeObserver === 'undefined') return;

    const updateHeight = () => {
      setProtocolColumnHeight(Math.round(plateColumn.getBoundingClientRect().height));
    };

    updateHeight();

    const observer = new ResizeObserver(() => {
      updateHeight();
    });

    observer.observe(plateColumn);
    window.addEventListener('resize', updateHeight);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateHeight);
    };
  }, []);

  const cellColors = useMemo(
    () => generateDistinctColors(cellEntries.map((entry) => entry.plateKey)),
    [cellEntries],
  );

  const dyeColors = useMemo(() => (
    Object.fromEntries(dyeEntries.map((entry) => [entry.plateKey, generateDyeColor(entry.plateKey)]))
  ), [dyeEntries]);

  const cellPlateWells = useMemo(() => (
    Object.fromEntries(
      cellEntries.flatMap((entry) => entry.wells.map((well) => [well, entry.plateKey])),
    )
  ), [cellEntries]);

  const cellPlateGroups = useMemo(() => (
    Object.fromEntries(
      cellEntries.map((entry) => [entry.plateKey, new Set(entry.wells)]),
    )
  ), [cellEntries]);

  const dyePlatePrograms = useMemo(() => (
    Object.fromEntries(
      dyeEntries.flatMap((entry) => entry.wells.map((well) => [well, entry.plateKey])),
    )
  ), [dyeEntries]);

  const cellHoverDetails = useMemo(() => (
    Object.fromEntries(
      cellEntries.flatMap((entry) => entry.wells.map((well) => [
        well,
        [
          well,
          entry.title,
          entry.subtitle,
          `Dispense: ${formatUl(seedingSummary.find((row) => parseWellList(row.wells).includes(well))?.cell_suspension_dispense_ul_per_well)}`,
        ],
      ])),
    )
  ), [cellEntries, seedingSummary]);

  const dyeHoverDetails = useMemo(() => {
    const details: Record<string, string[]> = {};

    Object.keys(wells).forEach((well) => {
      const dyeEntry = dyeEntryByWell.get(well);
      if (dyeEntry) {
        const dyeRow = dyeSummary.find((row) => String(row.dye_program ?? '') === dyeEntry.plateKey);
        details[well] = [
          well,
          dyeEntry.title,
          `Dispense: ${formatUl(dyeRow?.mastermix_dispense_ul_per_well)}`,
        ];
        return;
      }

      if (wells[well]) {
        details[well] = [
          well,
          wells[well],
          'No dye program assigned',
        ];
      }
    });

    return details;
  }, [dyeEntryByWell, dyeSummary, wells]);

  const activeCellEntry = cellEntries.find((entry) => entry.id === activeCellEntryId) ?? null;
  const activeDyeEntry = dyeEntries.find((entry) => entry.id === activeDyeEntryId) ?? null;
  const activeEntry = protocolMode === 'cells' ? activeCellEntry : activeDyeEntry;
  const activeEntries = protocolMode === 'cells' ? cellEntries : dyeEntries;
  const activeColor = activeEntry
    ? (protocolMode === 'cells'
      ? cellColors[activeEntry.plateKey]
      : dyeColors[activeEntry.plateKey])
    : 'var(--icell-accent)';

  const selectedWells = useMemo(
    () => new Set(activeEntry?.wells ?? []),
    [activeEntry],
  );

  const noDyeWellCount = useMemo(() => (
    Object.keys(wells).filter((well) => wells[well] && !dyePlatePrograms[well]).length
  ), [dyePlatePrograms, wells]);

  const handleDownloadInstructions = () => {
    downloadFile(
      instructions,
      buildDownloadFilenameFromBase(exportBaseName, 'instructions', 'txt'),
      'text/plain',
    );
  };

  const handleCellWellSelect = (well: string) => {
    const entry = cellEntryByWell.get(well);
    if (entry) {
      setActiveCellEntryId(entry.id);
    }
  };

  // Like cells: a well without a dye program leaves the current selection as it is
  // (clearing it made the "first entry" default jump to program 1).
  const handleDyeWellSelect = (well: string) => {
    const entry = dyeEntryByWell.get(well);
    if (entry) {
      setActiveDyeEntryId(entry.id);
    }
  };

  const protocolLayoutStyle = (
    protocolColumnHeight
      ? { '--protocol-column-height': `${protocolColumnHeight}px` }
      : {}
  ) as React.CSSProperties;

  // The plate's Interactions panel: what a click does here.
  const protocolInteractions = (
    <ul className="interactions-notes">
      <li>
        {protocolMode === 'cells'
          ? 'Click a colored region to open its cell preparation card.'
          : 'Click a colored dye region to open its mastermix card.'}
      </li>
      <li>
        {mode === 'dye'
          ? 'Use Cells / Dyes to switch between the two protocol maps.'
          : 'The plate view matches the same layout and scale as the design workbench.'}
      </li>
    </ul>
  );

  return (
    <section className="results-section protocol-section">
      <div className="protocol-header">
        <div className="protocol-header-copy">
          <h3>Protocol Navigator</h3>
        </div>
        <div className="protocol-actions">
          <button onClick={handleDownloadInstructions} className="download-btn">
            <DownloadIcon size={14} />
            Download Instructions
          </button>
          {hasIMetaDownload && onDownloadIMeta && (
            <button onClick={onDownloadIMeta} className="download-btn">
              <DownloadIcon size={14} />
              Download iMETA.csv
            </button>
          )}
        </div>
      </div>

      {mode === 'dye' && dyeEntries.length > 0 && (
        <ViewModeSwitch
          mode={protocolMode}
          onToggle={toggleProtocolMode}
          className="protocol-mode-switch"
          shortcutHint="⌘/Ctrl+M"
        />
      )}

      <div className="protocol-layout" style={protocolLayoutStyle}>
        <div className="protocol-plate-column" ref={plateColumnRef}>
          {protocolMode === 'cells' ? (
            <PlateVisualization
              plateType={plateType}
              wells={cellPlateWells}
              selectedWells={selectedWells}
              wellHoverDetails={cellHoverDetails}
              showWellValueLabels={false}
              showNativeTooltip={false}
              groups={cellPlateGroups}
              designMode="cells"
              hideLegend
              interactionsHelp={protocolInteractions}
              onExternalToggle={handleCellWellSelect}
            />
          ) : (
            <PlateVisualization
              plateType={plateType}
              wells={cellPlateWells}
              selectedWells={selectedWells}
              wellHoverDetails={dyeHoverDetails}
              showWellValueLabels={false}
              showNativeTooltip={false}
              groups={cellPlateGroups}
              dyePrograms={dyePlatePrograms}
              designMode="dyes"
              hideLegend
              interactionsHelp={protocolInteractions}
              onExternalToggle={handleDyeWellSelect}
            />
          )}

          <div className="plate-legend protocol-shared-legend">
            <div className="legend-section">
              <h4>{protocolMode === 'cells' ? 'Batch Groups' : 'Dye Programs'}</h4>
              <div className="legend-items protocol-legend-items">
                {activeEntries.map((entry) => {
                  const swatchColor = protocolMode === 'cells'
                    ? cellColors[entry.plateKey]
                    : dyeColors[entry.plateKey];
                  const isActive = activeEntry?.id === entry.id;

                  return (
                    <button
                      key={entry.id}
                      type="button"
                      className={`legend-item protocol-legend-button${isActive ? ' active' : ''}`}
                      onClick={() => {
                        if (protocolMode === 'cells') setActiveCellEntryId(entry.id);
                        else setActiveDyeEntryId(entry.id);
                      }}
                    >
                      <div
                        className="protocol-legend-swatch-box"
                        style={{ backgroundColor: swatchColor }}
                      />
                      <span>{entry.title}</span>
                      <span className="protocol-legend-count">({entry.totalWellCount}w)</span>
                    </button>
                  );
                })}
                {protocolMode === 'dyes' && noDyeWellCount > 0 && (
                  <div className="legend-item protocol-legend-static">
                    <div className="protocol-legend-swatch-box protocol-legend-empty" />
                    <span>No dye</span>
                    <span className="protocol-legend-count">({noDyeWellCount}w)</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="protocol-detail-column">
          <ProtocolDetailCard
            entry={activeEntry}
            protocolMode={protocolMode}
            color={activeColor}
          />
        </div>
      </div>
    </section>
  );
};
