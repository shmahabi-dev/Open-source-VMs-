import { GuestOS, ISOFile } from '../types';

export const GUEST_OS_LIST: GuestOS[] = [
  {
    id: 'msdos622',
    name: 'MS-DOS 6.22',
    releaseYear: 1994,
    recommendedRamMb: 8,
    recommendedDiskGb: 0.1,
    maxIsOnIos: true,
    bgGradient: 'bg-zinc-950',
    vintageLevel: 'retro',
  },
  {
    id: 'win95',
    name: 'Windows 95 OSR2',
    releaseYear: 1996,
    recommendedRamMb: 32,
    recommendedDiskGb: 0.5,
    maxIsOnIos: true,
    bgGradient: 'bg-[#008080]', // Classic Windows 95 Desktop Teal
    vintageLevel: 'classic',
  },
  {
    id: 'win98se',
    name: 'Windows 98 Second Edition',
    releaseYear: 1999,
    recommendedRamMb: 64,
    recommendedDiskGb: 2.0,
    maxIsOnIos: true,
    bgGradient: 'bg-[#008080]', // Classic Windows 98 Desktop Teal
    vintageLevel: 'classic',
  },
  {
    id: 'winxp',
    name: 'Windows XP Professional SP3',
    releaseYear: 2008,
    recommendedRamMb: 512,
    recommendedDiskGb: 10,
    maxIsOnIos: true,
    bgGradient: 'bg-indigo-900', // Bliss-like background
    vintageLevel: 'classic',
  },
  {
    id: 'win7',
    name: 'Windows 7 Ultimate SP1',
    releaseYear: 2009,
    recommendedRamMb: 2048,
    recommendedDiskGb: 25,
    maxIsOnIos: true,
    bgGradient: 'bg-sky-900', // Aero Desktop backdrop
    vintageLevel: 'classic',
  },
  {
    id: 'win11',
    name: 'Windows 11 Professional',
    releaseYear: 2021,
    recommendedRamMb: 8192,
    recommendedDiskGb: 64,
    maxIsOnIos: false, // Incompatible with iPad regulations
    bgGradient: 'bg-gradient-to-tr from-sky-900 via-indigo-950 to-purple-950',
    vintageLevel: 'modern',
  },
  {
    id: 'ubuntu24',
    name: 'Ubuntu 24.04 LTS (Noble Numbat)',
    releaseYear: 2024,
    recommendedRamMb: 4096,
    recommendedDiskGb: 25,
    maxIsOnIos: true,
    bgGradient: 'bg-gradient-to-br from-[#2c001e] via-[#4d0034] to-[#3a082c]',
    vintageLevel: 'modern',
  },
  {
    id: 'archlinux',
    name: 'Arch Linux x86_64 Roller',
    releaseYear: 2002,
    recommendedRamMb: 2048,
    recommendedDiskGb: 20,
    maxIsOnIos: true,
    bgGradient: 'bg-gradient-to-b from-[#142d4c] to-[#0f172a]',
    vintageLevel: 'modern',
  },
  {
    id: 'debian12',
    name: 'Debian GNU/Linux 12 (Bookworm)',
    releaseYear: 2023,
    recommendedRamMb: 2048,
    recommendedDiskGb: 20,
    maxIsOnIos: true,
    bgGradient: 'bg-gradient-to-tr from-[#3b0d1e] via-[#0f172a] to-[#1e1b4b]',
    vintageLevel: 'modern',
  },
  {
    id: 'freebsd14',
    name: 'FreeBSD 14.1-RELEASE',
    releaseYear: 2024,
    recommendedRamMb: 1024,
    recommendedDiskGb: 15,
    maxIsOnIos: true,
    bgGradient: 'bg-gradient-to-r from-red-950 via-slate-900 to-black',
    vintageLevel: 'modern',
  },
  {
    id: 'macos_sonoma',
    name: 'macOS 14 Sonoma (Virtual)',
    releaseYear: 2023,
    recommendedRamMb: 8192,
    recommendedDiskGb: 80,
    maxIsOnIos: false, // Excluded due to virtualization sandbox limits
    bgGradient: 'bg-gradient-to-tr from-[#ff9a9e] via-[#fecfef] to-[#a1c4fd]',
    vintageLevel: 'modern',
  },
  {
    id: 'ibm_os2_warp',
    name: 'IBM OS/2 Warp v4.0',
    releaseYear: 1996,
    recommendedRamMb: 24,
    recommendedDiskGb: 0.5,
    maxIsOnIos: true,
    bgGradient: 'bg-[#1e3d59]',
    vintageLevel: 'classic',
  },
  {
    id: 'haiku_os',
    name: 'Haiku OS R1/Beta 4',
    releaseYear: 2022,
    recommendedRamMb: 512,
    recommendedDiskGb: 4,
    maxIsOnIos: true,
    bgGradient: 'bg-gradient-to-b from-[#2d622c]/40 via-[#1e293b] to-[#0f172a]',
    vintageLevel: 'modern',
  },
  {
    id: 'amigaos39',
    name: 'AmigaOS 3.9 Workbench',
    releaseYear: 2000,
    recommendedRamMb: 16,
    recommendedDiskGb: 0.2,
    maxIsOnIos: true,
    bgGradient: 'bg-gradient-to-r from-amber-700/20 via-zinc-900 to-indigo-950',
    vintageLevel: 'classic',
  },
];

const ISO_FILENAMES: Record<string, string> = {
  msdos622: 'msdos622_disk1.iso',
  win95: 'windows95_osr2_boot.iso',
  win98se: 'win98_se_english.iso',
  winxp: 'winxp_pro_sp3_vl_x86.iso',
  win7: 'windows7_sp1_ultimate_x64.iso',
  win11: 'Win11_23H2_English_x64v2.iso',
  ubuntu24: 'ubuntu-24.04-desktop-amd64.iso',
  archlinux: 'archlinux-rolling-x86_64.iso',
  debian12: 'debian-12.5.0-amd64-netinst.iso',
  freebsd14: 'FreeBSD-14.1-RELEASE-amd64-bootonly.iso',
  macos_sonoma: 'macOS_Sonoma_v14.0_virtual_installer.dmg',
  ibm_os2_warp: 'ibm_os2_warp_4.0_install.iso',
  haiku_os: 'haiku-r1beta4-x86_64-anyboot.iso',
  amigaos39: 'amigaos_3.9_workbench_rom.iso',
};

// Actual physical SHA256 pre-calculation helpers to simulate genuine checksums
const REAL_ISO_SHA256: Record<string, string> = {
  msdos622: 'A4EE8DECDA849B30AD43A0234EFBA0E3',
  win95: '95BA447DB1D7E84EC90AA60098A2F25F',
  win98se: '3B5DE9E9C3E1B938FA49A6E4DFE4AE64',
  winxp: '5A5E2E2F54D05EA79FACCD0983A20B78',
  win7: '6C5DE2E2F32A398CFACCD32AA5A3D0B9',
  win11: '0F01B348BEA849F3D0C30294ACAA0D40',
  ubuntu24: 'A21BE89C8F6E6DA09ECB19C34FAFC590',
  archlinux: '7F6D48AEBDA8F90AD3FA2A9760BB0D1F',
  debian12: 'B5CD67E993BF3CD290AF47B96E0124FD',
  freebsd14: '9ACEE3BD21A44BD9A9F5AF3DEEE1CEFD',
  macos_sonoma: 'C10FA39DDEBC5AEE84FC9773B3AC8FE0',
  ibm_os2_warp: '0F8EAE4D9CBE407EA93FBEC89DE54E9B',
  haiku_os: '3BFA5A609CA1BDC3005EFBA0EA57D0BD',
  amigaos39: 'D1AECA093BC9AC3FE05AFCBEE42F090E',
};

export const INITIAL_ISO_FILES: ISOFile[] = GUEST_OS_LIST.map((os) => {
  const fileName = ISO_FILENAMES[os.id] || `install-${os.id}.iso`;
  const sha = REAL_ISO_SHA256[os.id] || 'ED51239FFEAC2E29A...';
  return {
    osId: os.id,
    name: fileName,
    sizeGb: os.recommendedDiskGb < 1 ? `${(os.recommendedDiskGb * 1000).toFixed(0)} MB` : `${os.recommendedDiskGb} GB`,
    released: `${os.releaseYear}`,
    sha256: sha,
    downloadProgress: 0,
    status: 'Available',
  };
});
