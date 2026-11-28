import axios from 'axios';

const DEV_PORTS = new Set(['3000', '3001', '3002', '3003', '5173']);
const isDevBrowser = typeof window !== 'undefined' && DEV_PORTS.has(window.location.port);
const browserRelativeApi = typeof window !== 'undefined' ? `${window.location.origin}/api` : undefined;

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  (!isDevBrowser && browserRelativeApi) ||
  'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

/** Error-banner text from a backend error `detail`. iCELL's own errors send a
 *  string; FastAPI's request validation (HTTP 422) sends a list of
 *  `{loc, msg}` objects. Always returns a string, so React can render it. */
export function formatErrorDetail(detail: unknown): string {
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) return detail.map(describeValidationError).join('; ');
  return JSON.stringify(detail);
}

function describeValidationError(item: unknown): string {
  const { loc, msg } = (item ?? {}) as { loc?: unknown; msg?: unknown };
  if (typeof msg !== 'string') return JSON.stringify(item);
  const field = Array.isArray(loc) ? loc.filter(part => part !== 'body').join('.') : '';
  return field ? `${field}: ${msg}` : msg;
}

// Add error interceptor to capture detailed error messages
api.interceptors.response.use(
  response => response,
  error => {
    // Log full error details for debugging
    if (error.response?.data?.detail) {
      console.error('🔴 Backend Error Detail:', error.response.data.detail);
      error.message = formatErrorDetail(error.response.data.detail);
    } else if (error.response?.data?.error) {
      console.error('🔴 Backend Error:', error.response.data.error);
      error.message = error.response.data.error;
    }
    return Promise.reject(error);
  }
);

export interface ConfigInput {
  project_name: string;
  plate_id: string;
  plate_type: string;
  mode: string;
  stock_cell_concentration: number;
  overage_fraction: number;
  num_plates: number;
  seeding_date?: string;
  final_well_volume_ul?: number;
  dead_volume_cells_ul?: number;
  dead_volume_dye_ul?: number;
}

// Dye program types — snake_case to match backend schema exactly
export interface DyeDefinitionInput {
  dye_name: string;
  stock_concentration: number;
  stock_concentration_unit: string;
  final_concentration: number;
  final_concentration_unit: string;
}

export interface DyeProgramInput {
  name: string;
  dyes: DyeDefinitionInput[];
}

export interface GroupMetaInput {
  cell_line: string;
  modification: string;
  passage: string;
  viability_percent: number;
}

export interface PlateLayoutInput {
  well_positions: Record<string, number>;
  well_groups?: Record<string, string>;
  dye_programs?: Record<string, string>;
  meta_dye_programs?: DyeProgramInput[];
  group_definitions?: Record<string, GroupMetaInput>;
}

/** One row of the engine's per-group seeding summary. The engine
 * may emit additional columns over time (the index signature below
 * preserves forward compatibility); the named fields are the ones
 * the UI relies on today and should not silently disappear. */
export interface SeedingRow {
  wells?: string;
  cells_per_well?: number;
  n_wells?: number;
  cell_suspension_dispense_ul_per_well?: number;
  total_cell_suspension_volume_ul?: number;
  remaining_cell_suspension_volume_ul?: number;
  total_prepared_cell_suspension_volume_ul?: number;
  // Engine may emit additional columns; tolerate them.
  [key: string]: unknown;
}

/** One row of the engine's per-dye-program summary. */
export interface DyeRow {
  dye_program?: string;
  n_wells?: number;
  dye_mastermix_dispense_ul_per_well?: number;
  total_mastermix_volume_ul?: number;
  remaining_mastermix_volume_ul?: number;
  total_prepared_mastermix_volume_ul?: number;
  [key: string]: unknown;
}

/** One row of the iMETA per-well metadata export. The exact column
 * set depends on the run (dye program columns are dynamic), so we
 * type the well identity fields and accept the rest. */
export interface IMetaRow {
  plate_id?: string;
  well?: string;
  row?: string;
  column?: number;
  group?: string;
  [key: string]: unknown;
}

/** Formatted-for-display variants of summary rows (string-typed cells). */
export type FormattedSummaryRow = Record<string, string | number | null>;

export interface CalculationResult {
  status: string;
  instructions: string;
  seeding_summary: SeedingRow[];
  dye_summary?: DyeRow[];
  formatted_seeding_summary?: FormattedSummaryRow[];
  formatted_dye_summary?: FormattedSummaryRow[];
  imeta_rows?: IMetaRow[];
  error?: string;
}

export const runCalculation = async (
  config: ConfigInput,
  plateLayout: PlateLayoutInput
): Promise<CalculationResult> => {
  const response = await api.post<CalculationResult>('/run', {
    config,
    plates: plateLayout,
  });
  return response.data;
};

export const uploadCSVFiles = async (files: FormData): Promise<CalculationResult> => {
  const response = await api.post<CalculationResult>('/upload-csv', files, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const healthCheck = async (): Promise<boolean> => {
  try {
    await api.get('/health');
    return true;
  } catch {
    return false;
  }
};
