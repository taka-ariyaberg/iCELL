import React from 'react';

/**
 * The app's line icons: 24 px grid, stroke follows currentColor so CSS sets the
 * colour. Decorative by default (hidden from assistive tech); the text or the
 * aria-label of the surrounding control carries the meaning. Paths follow the
 * Lucide icon set; its licence (ISC, and MIT for the icons it took from
 * Feather) is in LICENSE.txt next to this file.
 */
interface IconProps {
  size?: number;
  className?: string;
  /** Line weight; the Home page draws its larger icons at 1.75. */
  strokeWidth?: number;
}

const Icon: React.FC<IconProps & { children: React.ReactNode; strokeWidth?: number }> = ({
  size = 16,
  className,
  strokeWidth = 2,
  children,
}) => (
  <svg
    className={['icon', className].filter(Boolean).join(' ')}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
);

/** iCELL's mark: a cell with its nucleus, lit in the accent colour. */
export const BrandMark: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg
    className={['brand-mark', className].filter(Boolean).join(' ')}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
  >
    <circle cx="12" cy="12" r="9.25" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <circle className="brand-mark-nucleus" cx="13.6" cy="10.4" r="3.6" />
  </svg>
);

export const ArrowLeftIcon: React.FC<IconProps> = (props) => (
  <Icon {...props}>
    <path d="m12 19-7-7 7-7" />
    <path d="M19 12H5" />
  </Icon>
);

export const ArrowRightIcon: React.FC<IconProps> = (props) => (
  <Icon {...props}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </Icon>
);

export const PlayIcon: React.FC<IconProps> = (props) => (
  <Icon {...props} strokeWidth={0}>
    <path d="M7.5 4.9v14.2a.9.9 0 0 0 1.36.77l11.3-7.1a.9.9 0 0 0 0-1.54l-11.3-7.1A.9.9 0 0 0 7.5 4.9Z" fill="currentColor" />
  </Icon>
);

export const PlusIcon: React.FC<IconProps> = (props) => (
  <Icon {...props}>
    <path d="M5 12h14" />
    <path d="M12 5v14" />
  </Icon>
);

export const MinusIcon: React.FC<IconProps> = (props) => (
  <Icon {...props}>
    <path d="M5 12h14" />
  </Icon>
);

export const ChevronUpIcon: React.FC<IconProps> = (props) => (
  <Icon {...props}>
    <path d="m18 15-6-6-6 6" />
  </Icon>
);

export const ChevronDownIcon: React.FC<IconProps> = (props) => (
  <Icon {...props}>
    <path d="m6 9 6 6 6-6" />
  </Icon>
);

export const CloseIcon: React.FC<IconProps> = (props) => (
  <Icon {...props}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </Icon>
);

export const DownloadIcon: React.FC<IconProps> = (props) => (
  <Icon {...props}>
    <path d="M12 15V3" />
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <path d="m7 10 5 5 5-5" />
  </Icon>
);

export const AlertCircleIcon: React.FC<IconProps> = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4" />
    <path d="M12 16h.01" />
  </Icon>
);

export const AlertTriangleIcon: React.FC<IconProps> = (props) => (
  <Icon {...props}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </Icon>
);

export const FlaskIcon: React.FC<IconProps> = (props) => (
  <Icon {...props}>
    <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" />
    <path d="M8.5 2h7" />
    <path d="M7 16h10" />
  </Icon>
);

export const UploadIcon: React.FC<IconProps> = (props) => (
  <Icon {...props}>
    <path d="M12 3v12" />
    <path d="m17 8-5-5-5 5" />
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
  </Icon>
);

export const CheckIcon: React.FC<IconProps> = (props) => (
  <Icon {...props}>
    <path d="M20 6 9 17l-5-5" />
  </Icon>
);

/* Home page icons: drawn at the Home page's lighter 1.75 line weight. */
export const NewProjectIcon: React.FC<IconProps> = (props) => (
  <Icon strokeWidth={1.75} {...props}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
    <path d="M12 8.5v7M8.5 12h7" />
  </Icon>
);

export const ImportFilesIcon: React.FC<IconProps> = (props) => (
  <Icon strokeWidth={1.75} {...props}>
    <path d="M12 14.5V4.5" />
    <path d="M7.75 8.75 12 4.5l4.25 4.25" />
    <path d="M4.5 14v3.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V14" />
  </Icon>
);

const PLATE_ICON_WELLS: ReadonlyArray<[number, number]> = [
  [8, 10], [12, 10], [16, 10],
  [8, 14], [12, 14], [16, 14],
];

export const PlateIcon: React.FC<IconProps> = (props) => (
  <Icon strokeWidth={1.75} {...props}>
    <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
    {PLATE_ICON_WELLS.map(([cx, cy]) => (
      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.3" fill="currentColor" stroke="none" />
    ))}
  </Icon>
);

export const CsvFileIcon: React.FC<IconProps> = (props) => (
  <Icon strokeWidth={1.75} {...props}>
    <path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z" />
    <path d="M14 3.5v5h5" />
    <path d="M8.5 12.5h7M8.5 16h7M12 12.5V16" />
  </Icon>
);

export const HandoffIcon: React.FC<IconProps> = (props) => (
  <Icon strokeWidth={1.75} {...props}>
    <path d="M3.5 12h9" />
    <path d="M9 8.5l3.5 3.5L9 15.5" />
    <rect x="15" y="5" width="5.5" height="14" rx="1.75" />
  </Icon>
);

export const KeyboardIcon: React.FC<IconProps> = (props) => (
  <Icon {...props}>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="M6 8h.01" />
    <path d="M10 8h.01" />
    <path d="M14 8h.01" />
    <path d="M18 8h.01" />
    <path d="M8 12h.01" />
    <path d="M12 12h.01" />
    <path d="M16 12h.01" />
    <path d="M7 16h10" />
  </Icon>
);
