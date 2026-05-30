export type HostDevice = 'Mac' | 'iPad/iPhone';

export type VMStatus = 'Stopped' | 'Running' | 'Paused' | 'Booting';

export interface GuestOS {
  id: string;
  name: string;
  releaseYear: number;
  recommendedRamMb: number;
  recommendedDiskGb: number;
  maxIsOnIos: boolean; // Allowed on iPad/iPhone
  bgGradient: string; // Tailwinds colors for mock desktop
  vintageLevel: 'retro' | 'classic' | 'modern';
}

export interface VM {
  id: string;
  name: string;
  osId: string;
  ramMb: number;
  cores: number;
  diskGb: number;
  status: VMStatus;
  isoDownloaded: boolean;
  bootProgress: number;
  activeTab: 'console' | 'details' | 'apps';
  notepadText?: string;
  paintColor?: string;
  calcHistory?: string[];
  openedApps?: string[]; // e.g., ['notepad', 'paint', 'calc']
  uptimeSeconds: number;
  cpuProcessor?: string;
}

export interface ISOFile {
  osId: string;
  name: string;
  sizeGb: string;
  released: string;
  sha256: string;
  downloadProgress: number; // 0 to 100
  status: 'Available' | 'Downloading' | 'Downloaded';
}

export interface AppTheme {
  name: string;
  primaryClass: string; // Tailwind bg color class
  textClass: string; // Tailwind text color class
  accentClass: string; // Tailwind accent border/ring
  hoverClass: string; // Tailwind hover bg
  hex: string;
}
