import { DownloadIcon } from '../../components/icons/AppIcons';

interface DownloadActionsProps {
  mode: 'no_dye' | 'dye';
  hasWells: boolean;
  /** True when at least one well has a dye program assigned. Drives whether
   *  the dye export row is shown. */
  hasAnyDyeAssignment: boolean;
  isLoading: boolean;
  /** Which PNG export is in progress; null if none. */
  downloadingPNG: string | null;
  onDownloadLayoutCSV: () => void;
  onDownloadLayoutSVG: () => void;
  onDownloadLayoutPNG: () => void;
  onDownloadDyeCSV: () => void;
  onDownloadDyeSVG: () => void;
  onDownloadDyePNG: () => void;
}

/** Bottom-of-controls download grid: 3 layout exports always when wells
 *  are assigned, plus 3 dye exports when in dye mode and any well has
 *  a program assigned.
 */
export const DownloadActions = ({
  mode,
  hasWells,
  hasAnyDyeAssignment,
  isLoading,
  downloadingPNG,
  onDownloadLayoutCSV,
  onDownloadLayoutSVG,
  onDownloadLayoutPNG,
  onDownloadDyeCSV,
  onDownloadDyeSVG,
  onDownloadDyePNG,
}: DownloadActionsProps) => {
  if (!hasWells) return null;
  return (
    <div className="control-group download-actions">
      <span className="control-label">Download</span>
      <div className="download-grid">
        <button onClick={onDownloadLayoutCSV} disabled={isLoading} className="download-btn"><DownloadIcon size={14} />Layout CSV</button>
        <button onClick={onDownloadLayoutSVG} disabled={isLoading} className="download-btn"><DownloadIcon size={14} />Layout SVG</button>
        <button onClick={onDownloadLayoutPNG} disabled={isLoading || downloadingPNG === 'layout'}
          className="download-btn" style={{ opacity: downloadingPNG === 'layout' ? 0.6 : 1 }}>
          <DownloadIcon size={14} />{downloadingPNG === 'layout' ? 'Generating…' : 'Layout PNG'}
        </button>
      </div>
      {mode === 'dye' && hasAnyDyeAssignment && (
        <div className="download-grid">
          <button onClick={onDownloadDyeCSV} disabled={isLoading} className="download-btn"><DownloadIcon size={14} />Dye CSV</button>
          <button onClick={onDownloadDyeSVG} disabled={isLoading} className="download-btn"><DownloadIcon size={14} />Dye SVG</button>
          <button onClick={onDownloadDyePNG} disabled={isLoading || downloadingPNG === 'dye'}
            className="download-btn" style={{ opacity: downloadingPNG === 'dye' ? 0.6 : 1 }}>
            <DownloadIcon size={14} />{downloadingPNG === 'dye' ? 'Generating…' : 'Dye PNG'}
          </button>
        </div>
      )}
    </div>
  );
};
