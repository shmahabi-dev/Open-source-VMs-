import React, { useState, useEffect, useRef } from 'react';
import { VM, GuestOS, AppTheme } from '../types';
import { GUEST_OS_LIST } from '../data/operatingSystems';
import { Terminal, Laptop, Play, Square, Pause, RefreshCw, X, Monitor, Paintbrush } from 'lucide-react';

interface VmConsoleProps {
  vm: VM;
  onUpdateVm: (updatedVm: VM) => void;
  onStopVm: (id: string) => void;
  theme: AppTheme;
}

const getTerminalPrefix = (osId: string): string => {
  if (osId === 'msdos622') return 'C:\\>';
  if (osId === 'ibm_os2_warp') return '[C:\\]';
  if (['ubuntu24', 'archlinux', 'debian12'].includes(osId)) return 'guest@openvm-sandbox:~$';
  if (osId === 'freebsd14') return 'guest@freebsd-node:~ %';
  if (osId === 'macos_sonoma') return 'openvm-macbook:~ guest$';
  if (osId === 'haiku_os') return '~> ';
  if (osId === 'amigaos39') return '1.Workbench:> ';
  if (['winxp', 'win7', 'win11'].includes(osId)) return 'C:\\Windows\\System32>';
  return 'C:\\>';
};

function getBootLogsForOs(os: GuestOS, cores: number, ramMb: number, diskGb: number, cpu: string): string[] {
  const common = [
    'Booting BIOS Virtual EFI ROM Ver 1.455.9b...',
    `Determining Core Hardware allocation...`,
    `Host CPU Silicon: ${cpu}`,
    `Intel Core microarchitecture: [BANNED - REFUSED BY POLICY]`,
    `Allocated: ${cores} vCPUs @ 3.40 GHz Vector Core`,
    `Allocated RAM Memory: ${ramMb} MB Single-Channel`,
    `Mounted Host ISO Drive: install-${os.id}.iso`,
  ];

  if (os.id === 'msdos622') {
    return [
      ...common,
      'Loading MS-DOS real mode drivers...',
      'HIMEM: DOS XMS Driver, Version 3.10 - 05/26/94',
      'HIMEM: Extension memory detected & mapped as conventional high paging RAM.',
      'EMM386: Version 4.49 - Active shadow paging on segment E000-E3FF.',
      'Mounting FAT16 logical cluster on primary channel...',
      'Starting MS-DOS shell sequence...',
    ];
  } else if (['ubuntu24', 'archlinux', 'debian12'].includes(os.id)) {
    const osClean = os.name.split(' (')[0];
    return [
      ...common,
      'GRUB loading stage 2...',
      `Loading Linux 6.8.x-generic kernel for ${osClean}...`,
      'Loading initial ramdisk...',
      '[/dev/sda1] Mounted ext4 filesystem with ordered data mode.',
      'systemd[1]: Starting system node daemon services...',
      'systemd[1]: Reached target Graphical Multi-User Desktop Session.',
    ];
  } else if (os.id === 'freebsd14') {
    return [
      ...common,
      'BTX loader 1.00 BTX version is 1.02',
      'Loading /boot/defaults/loader.conf',
      'Loading kernel...',
      'G-Plink CPU: Features list - SSE, SSE2, AVX512 (Intel host units ignored)',
      'ada0 at ata0 bus 0 target 0 lun 0',
      'ada0: 300.000MB/s transfers (SATA 2.x, UDMA6, PIO 8192bytes)',
      'Mounting root from ufs:/dev/ada0s1a [rw]...',
    ];
  } else if (os.id === 'macos_sonoma') {
    return [
      ...common,
      'boot.efi: Preparing modern APFS memory containers...',
      'AppleIntelCPUPowerManagement: ready (Core-Bypassed)',
      'VT-d: active on PCIe system topology',
      'Darwin Kernel Version 23.0.0: root:xnu-10089.41.2~1/RELEASE_X86_64',
      'apfs_sys_mount:652: mounted volume OS_Sonoma (read-only)',
      'launchd: starting modern launch agent frameworks...',
    ];
  } else if (os.id === 'ibm_os2_warp') {
    return [
      ...common,
      'OS/2 is loading...',
      'Loading HPFS.IFS (High Performance File System)...',
      'Detecting dynamic link libraries (DOSCALLS.DLL)...',
      'Initializing Workplace Shell desktop engine...',
    ];
  } else if (os.id === 'haiku_os') {
    return [
      ...common,
      'Haiku Loader Ver 2.45',
      'Searching for partition nodes...',
      'Loading kernel_x86_64...',
      'Creating virtual memory translation directories...',
      'Starting BeOS runtime emulator compatibility wrappers...',
    ];
  } else if (os.id === 'amigaos39') {
    return [
      ...common,
      'Kickstart ROM version 45.057 loaded successfully.',
      'Mounting Workbench environment...',
      'Loading workbench.library and icon.library into fast RAM...',
      'Executing S:User-Startup script...',
    ];
  } else {
    return [
      ...common,
      'MBR Loaded. Loading Microsoft Kernel System Executables...',
      'Checking storage partition size ' + diskGb + ' GB... OK.',
      'HAL: Hardware Abstraction Layer initialized.',
      'Registry parameters parsed from SYSTEM hive.',
      'Opening operating system shell system files...',
      'Boot sequence complete. Welcome to ' + os.name + '!',
    ];
  }
}

export default function VmConsole({
  vm,
  onUpdateVm,
  onStopVm,
  theme,
}: VmConsoleProps) {
  const os = GUEST_OS_LIST.find((o) => o.id === vm.osId) || GUEST_OS_LIST[0];
  const [activeApp, setActiveApp] = useState<'notepad' | 'cmd' | 'paint' | 'calc' | null>(null);
  const [bootLogs, setBootLogs] = useState<string[]>([]);
  const [cmdInput, setCmdInput] = useState('');
  const [cmdLogs, setCmdLogs] = useState<string[]>([]);

  // Dynamically configure starting command shell history based on authentic operating system selected
  useEffect(() => {
    const isUnix = ['ubuntu24', 'archlinux', 'debian12', 'freebsd14', 'macos_sonoma', 'haiku_os'].includes(os.id);
    let banner: string[] = [];
    
    if (os.id === 'msdos622') {
      banner = [
        'Starting MS-DOS...',
        '',
        'MS-DOS Version 6.22',
        '(C) Copyright Microsoft Corp 1981-1994.',
        '',
        'C:\\>LH /L:0,3FA72 C:\\DOS\\SMARTDRV.EXE /X',
        'C:\\>PATH C:\\DOS;C:\\WINDOWS',
        'C:\\>PROMPT $P$G',
        'Type "help" for support commands.',
        '',
      ];
    } else if (['ubuntu24', 'archlinux', 'debian12'].includes(os.id)) {
      const osLabel = os.id === 'ubuntu24' ? 'Ubuntu 24.04 LTS' : os.id === 'archlinux' ? 'Arch Linux (GNU/Linux Rolling)' : 'Debian GNU/Linux 12 (Bookworm)';
      banner = [
        `Welcome to ${osLabel} (kernel 6.8.0-generic x86_64)`,
        ' * Documentation:  https://docs.openvm.real',
        ' * Support:        Active open-source container framework',
        ` * System load:    0.05 | CPU Core allocations: ${vm.cores} Cores`,
        '',
        'Last login: Mon May 25 22:52:06 2026 from 192.168.1.15',
        'Type "help" for a list of emulator commands.',
        '',
      ];
    } else if (os.id === 'freebsd14') {
      banner = [
        'FreeBSD 14.1-RELEASE (GENERIC) #0 r376511: Mon May 25 22:52:06 UTC 2026',
        'Welcome to FreeBSD!',
        '',
        'Type "help" for command guide, "ls" for folders.',
        '',
      ];
    } else if (os.id === 'macos_sonoma') {
      banner = [
        'The default interactive shell is now zsh (macOS Sonoma).',
        'To update your account to use zsh, please run `chsh -s /bin/zsh`.',
        'For more details, please visit https://support.apple.com/kb/HT208050.',
        'openvm-macbook:~ guest$',
        'Type "help" or "sysinfo" to investigate resources.',
        '',
      ];
    } else if (os.id === 'ibm_os2_warp') {
      banner = [
        'Operating System/2 Version 4.00',
        '(C) Copyright IBM Corp. 1981, 1996.',
        'Type "help" for Workplace Shell commands.',
        '',
      ];
    } else if (os.id === 'haiku_os') {
      banner = [
        'Welcome to the Haiku Shell.',
        'Type "help" or "uname" for guide.',
        '',
      ];
    } else if (os.id === 'amigaos39') {
      banner = [
        'AmigaOS 3.9 Workbench Shell',
        'Release 3.9 (Kickstart 45.057)',
        'Type "help" to list instructions.',
        '',
      ];
    } else {
      banner = [
        `Microsoft ${os.name} NT Shell [Version ${os.releaseYear === 2021 ? '10.0.22631' : os.releaseYear === 2015 ? '10.0.19045' : '5.1.2600'}]`,
        `(C) Copyright Microsoft Corp 1985-${os.releaseYear}. All rights reserved.`,
        'Type "help" for system shell commands.',
        '',
      ];
    }

    setCmdLogs(banner);
  }, [vm.id, os.id]);

  // Paint state (Mini 10x10 drawing grid)
  const initialPaintGrid = Array(12 * 12).fill('#ffffff');
  const [paintGrid, setPaintGrid] = useState<string[]>(initialPaintGrid);
  const [selectedPaintColor, setSelectedPaintColor] = useState('#ef4444');

  // Calculator State
  const [calcInput, setCalcInput] = useState('');

  // Auto-run boot screen
  useEffect(() => {
    if (vm.status === 'Booting') {
      const logs = getBootLogsForOs(
        os,
        vm.cores,
        vm.ramMb,
        vm.diskGb,
        vm.cpuProcessor || 'Apple M4 Ultra / Silicon Core'
      );

      setBootLogs([]);
      let index = 0;
      const interval = setInterval(() => {
        if (index < logs.length) {
          setBootLogs((prev) => [...prev, logs[index]]);
          index++;
        } else {
          clearInterval(interval);
          onUpdateVm({ ...vm, status: 'Running' });
        }
      }, 400);

      return () => clearInterval(interval);
    }
  }, [vm.status]);

  // Terminal actions
  const handleCmdSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmdInput.trim()) return;

    const query = cmdInput.trim().toLowerCase();
    const parts = query.split(' ');
    const firstWord = parts[0];
    let response = '';

    const isUnix = ['ubuntu24', 'archlinux', 'debian12', 'freebsd14', 'macos_sonoma', 'haiku_os'].includes(os.id);

    if (firstWord === 'help' || firstWord === 'man') {
      if (isUnix) {
        response = 'Available CLI commands:\n  help/man  - List help instructions\n  uname     - Print kernel architecture details\n  sysinfo   - View hypervisor hardware layout\n  ls        - List directory contents in shell path\n  clear     - Empty console state\n  sysfault  - Generate core dump crash crash';
      } else {
        response = 'Available CLI commands:\n  help      - Lists console system commands\n  ver       - Prints operating system emulation version\n  sysinfo   - Lists virtual machine resource settings\n  dir       - Lists directories in C:\\\n  cls       - Empties terminal activity contents\n  sysfault  - Simulates a Blue Screen of Death (BSOD)';
      }
    } else if (firstWord === 'ver' || firstWord === 'uname') {
      if (isUnix) {
        response = `${os.name} openvm-kernel 6.8.0-generic x86_64 #${os.releaseYear} SMP PREEMPT`;
      } else {
        response = `${os.name} running on VM Core Hypervisor v1.455.9b-opensource (${os.vintageLevel} kernel)`;
      }
    } else if (firstWord === 'sysinfo' || firstWord === 'neofetch') {
      const art = 
        os.id === 'macos_sonoma' ? ' macOS' :
        ['ubuntu24', 'archlinux', 'debian12'].includes(os.id) ? '🐧 Linux' :
        os.id === 'freebsd14' ? '😈 FreeBSD' : '💾 IBM/PC';
      response = `----------------------------------------\n   ${art} Sandbox Core Environment\n----------------------------------------\nHypervisor Platform : OpenVM Core OS Engine\nGuest Processor     : ${vm.cpuProcessor || 'Apple M4 Ultra / Silicon Core'}\nCore allocations    : ${vm.cores} cores vCPUs\nActive Memory Size  : ${vm.ramMb} MB\nStorage allocations : ${vm.diskGb} GB virtual drive space\nVintage Level       : ${os.vintageLevel.toUpperCase()}`;
    } else if (firstWord === 'dir' || firstWord === 'ls') {
      if (isUnix) {
        response = `total 24\ndrwxr-xr-x  4 guest guest 4096 May 25 22:52 .\ndrwxr-xr-x  3 root  root  4096 May 25 22:52 ..\n-rwxr-xr-x  1 guest guest  840 May 25 22:52 openvm-boot.sh\n-rw-r--r--  1 guest guest   44 May 25 22:52 .bash_config\ndrwxr-xr-x  2 guest guest 4096 May 25 22:52 Documents\ndrwxr-xr-x  2 guest guest 4096 May 25 22:52 Downloads`;
      } else if (os.id === 'msdos622') {
        response = ` Volume in drive C has no label.\n Volume Serial Number is 1F2D-EF45\n Directory of C:\\DOS\n\nCOMMAND  COM       140,512 05-26-94  06:22a\nAUTOEXEC BAT           142 05-26-94  06:22a\nCONFIG   SYS            86 05-26-94  06:22a\nHIMEM    SYS        54,233 05-26-94  06:22a\n        4 File(s)        194,973 bytes\n        0 Dir(s)      10,240,512 bytes free`;
      } else {
        response = ` Directory of C:\\SYSTEM\\SYSTEM32\n\n05/26/2026  12:00 PM    <DIR>          .\n05/26/2026  12:00 PM    <DIR>          ..\n05/26/2026  12:00 PM             1,455 BIOS_HAL.DLL\n05/26/2026  12:00 PM               312 BOOT.INI\n05/26/2026  12:00 PM                42 GUEST_CONFIG.SYS\n05/26/2026  12:00 PM            12,492 EXPLORER.EXE\n               4 File(s)         14,301 bytes`;
      }
    } else if (firstWord === 'cls' || firstWord === 'clear') {
      setCmdLogs([]);
      setCmdInput('');
      return;
    } else if (firstWord === 'sysfault' || firstWord === 'panic') {
      if (isUnix) {
        response = 'Kernel Panic - not syncing: Fatal exception in interrupt handlers!\nBacktrace: [<001f3c8a>] [panic_handler+0x14/0x30]\nHalting core execution node.';
      } else {
        response = 'FATAL KERNEL TRAP EXCEPTION: 0x000000D1 DRIVER_IRQL_NOT_LESS_OR_EQUAL\nSaving physical memory dump to flash disk... System shutting down.';
      }
      onStopVm(vm.id);
    } else {
      if (isUnix) {
        response = `bash: ${cmdInput}: command not found. Type "help" or "man" for instruction guides.`;
      } else {
        response = `'${cmdInput}' is not recognized as an internal or external command, operable program or batch file. Type 'help' for support commands.`;
      }
    }

    const currentPrompt = getTerminalPrefix(os.id);
    setCmdLogs((prev) => [...prev, `${currentPrompt} ${cmdInput}`, ...response.split('\n'), '']);
    setCmdInput('');
  };

  // Paint handlers
  const handlePixelClick = (index: number) => {
    const updatedGrid = [...paintGrid];
    updatedGrid[index] = selectedPaintColor;
    setPaintGrid(updatedGrid);
  };

  const clearPaintGrid = () => {
    setPaintGrid(initialPaintGrid);
  };

  // Calculator inputs
  const handleCalcButton = (char: string) => {
    if (char === 'C') {
      setCalcInput('');
    } else if (char === '=') {
      try {
        // Simple expression runner
        const val = eval(calcInput.replace(/[^0-9+\-*/.]/g, ''));
        setCalcInput(String(val === undefined ? '0' : val));
      } catch (err) {
        setCalcInput('Error');
      }
    } else {
      setCalcInput((prev) => prev + char);
    }
  };

  // Icon representations
  const getAvatarForOs = () => {
    switch (os.vintageLevel) {
      case 'retro':
        return '💾';
      case 'classic':
        return '💿';
      case 'modern':
      default:
        return '💻';
    }
  };

  return (
    <div className="bg-[#13161c] rounded-3xl overflow-hidden border border-slate-800 shadow-2xl text-slate-100 flex flex-col md:h-[650px]">
      {/* Console Top Header Panel */}
      <div className="bg-[#111418] px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="text-xl">{getAvatarForOs()}</div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-sm tracking-tight text-white">{vm.name}</span>
              <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${
                vm.status === 'Running' ? 'bg-green-500/20 text-green-400' :
                vm.status === 'Booting' ? 'bg-amber-500/20 text-amber-400 animate-pulse' :
                'bg-slate-800 text-slate-400'
              }`}>
                {vm.status}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono">Guest OS Environment: {os.name}</p>
          </div>
        </div>

        {/* Hypervisor control buttons */}
        <div className="flex items-center space-x-2 bg-[#16191F] border border-slate-800 rounded-xl p-1.5">
          <button
            onClick={() => onStopVm(vm.id)}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-[11px] font-bold tracking-wide rounded-lg bg-red-950/40 text-red-400 hover:bg-red-900/30 transition-colors cursor-pointer"
          >
            <Square className="w-3.5 h-3.5" />
            <span>Power Off</span>
          </button>
        </div>
      </div>

      {/* Main Simulation Sandbox Frame */}
      <div className="flex-1 bg-[#0F1115] relative flex overflow-hidden min-h-[400px]">
        {/* Loading Boot Phase */}
        {vm.status === 'Booting' && (
          <div className="absolute inset-0 bg-black font-mono text-emerald-400 p-6 flex flex-col justify-between overflow-y-auto leading-relaxed text-xs">
            <div className="space-y-1.5">
              {bootLogs.map((log, i) => (
                <div key={i} className="flex items-center space-x-1">
                  <span className="text-slate-500 font-mono mr-2">&gt;_</span>
                  <span>{log}</span>
                </div>
              ))}
              <div className="w-3 h-4 bg-emerald-400 animate-pulse inline-block mt-2"></div>
            </div>
            
            <div className="pt-4 border-t border-slate-800 text-slate-500 flex items-center justify-between">
              <span>Hypervisor Host Layer Virtual EFI Engine</span>
              <span className="animate-spin text-emerald-500">
                <RefreshCw className="h-4 w-4" />
              </span>
            </div>
          </div>
        )}

        {/* Running OS Environment Desktop Mockup */}
        {vm.status === 'Running' && (
          <div className={`absolute inset-0 flex flex-col justify-between ${os.bgGradient} relative transition-colors duration-500 overflow-hidden`}>
            {/* Desktop Icons area */}
            <div className="p-4 grid grid-cols-1 gap-4 w-28 absolute left-3 top-3 z-10 shrink-0">
              {/* Notepad Icon */}
              <button
                onClick={() => setActiveApp('notepad')}
                className="group flex flex-col items-center space-y-1 p-2 rounded-xl text-white text-center hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 bg-slate-100/10 backdrop-blur-md rounded-xl flex items-center justify-center text-xl shadow-xs group-hover:scale-105 transition-transform border border-white/5">
                  📝
                </div>
                <span className="text-[10px] font-semibold drop-shadow-md tracking-medium text-slate-100">Notepad</span>
              </button>

              {/* CMD Icon */}
              <button
                onClick={() => setActiveApp('cmd')}
                className="group flex flex-col items-center space-y-1 p-2 rounded-xl text-white text-center hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 bg-slate-100/10 backdrop-blur-md rounded-xl flex items-center justify-center text-xl shadow-xs group-hover:scale-105 transition-transform border border-white/5">
                  💻
                </div>
                <span className="text-[10px] font-semibold drop-shadow-md tracking-medium text-slate-100">Command Prompt</span>
              </button>

              {/* Paint Icon (Retro drawing palette selector) */}
              <button
                onClick={() => setActiveApp('paint')}
                className="group flex flex-col items-center space-y-1 p-2 rounded-xl text-white text-center hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 bg-slate-100/10 backdrop-blur-md rounded-xl flex items-center justify-center text-xl shadow-xs group-hover:scale-105 transition-transform border border-white/5">
                  🎨
                </div>
                <span className="text-[10px] font-semibold drop-shadow-md tracking-medium text-slate-100">Paint Brush</span>
              </button>

              {/* Calculator Icon */}
              <button
                onClick={() => setActiveApp('calc')}
                className="group flex flex-col items-center space-y-1 p-2 rounded-xl text-white text-center hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 bg-slate-100/10 backdrop-blur-md rounded-xl flex items-center justify-center text-xl shadow-xs group-hover:scale-105 transition-transform border border-white/5">
                  🧮
                </div>
                <span className="text-[10px] font-semibold drop-shadow-md tracking-medium text-slate-100">Calculator</span>
              </button>
            </div>

            {/* Inner App Modals */}
            {activeApp && (
              <div className="inset-x-0 bottom-12 top-0 absolute flex items-center justify-center p-4 z-20">
                <div className="bg-[#16191F] text-slate-100 rounded-xl border border-slate-800 min-w-[280px] max-w-sm w-full shadow-2xl flex flex-col overflow-hidden max-h-[85%]">
                  {/* Miniature App Title Bar */}
                  <div className="bg-[#111418] px-4 py-2 border-b border-slate-800 flex items-center justify-between shrink-0">
                    <span className="text-xs font-bold font-sans flex items-center space-x-1.5">
                      <span>{activeApp === 'notepad' ? '📝 Notepad.exe' : activeApp === 'cmd' ? '💻 Prompt.cmd' : activeApp === 'paint' ? '🎨 PaintStudio.exe' : '🧮 Calculator.exe'}</span>
                    </span>
                    <button
                      onClick={() => setActiveApp(null)}
                      className="text-slate-400 hover:text-white hover:bg-white/10 p-0.5 rounded transition-colors cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* App Inner Body */}
                  <div className="flex-1 overflow-y-auto p-4 flex flex-col">
                    {/* Notepad Emul */}
                    {activeApp === 'notepad' && (
                      <div className="flex-1 flex flex-col h-full space-y-3">
                        <textarea
                          placeholder="Type notes here... State persists during VM boot on local heap files."
                          value={vm.notepadText || ''}
                          onChange={(e) => onUpdateVm({ ...vm, notepadText: e.target.value })}
                          className="flex-1 w-full bg-slate-950 text-slate-100 placeholder:text-slate-600 text-xs p-3 rounded-lg border border-slate-800 focus:outline-hidden font-mono min-h-[140px]"
                        ></textarea>
                        <p className="text-[10px] text-slate-500 text-right font-mono">Draft is live cached</p>
                      </div>
                    )}

                    {/* Paint App Emul */}
                    {activeApp === 'paint' && (
                      <div className="flex-1 flex flex-col items-center justify-between text-center space-y-3">
                        <div className="flex items-center space-x-2 pb-1.5 border-b border-slate-800 w-full justify-between">
                          <span className="text-[10px] font-semibold text-slate-300">Color Palette:</span>
                          <div className="flex items-center space-x-1">
                            {['#ef4444', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#1e293b'].map((color) => (
                              <button
                                key={color}
                                onClick={() => setSelectedPaintColor(color)}
                                className={`w-3.5 h-3.5 rounded-full border border-white/20 transition-all cursor-pointer ${
                                  selectedPaintColor === color ? 'scale-125 ring-2 ring-white/50' : ''
                                }`}
                                style={{ backgroundColor: color }}
                              ></button>
                            ))}
                          </div>
                        </div>

                        {/* Pixel drawing arena */}
                        <div className="grid grid-cols-12 gap-0.5 border border-slate-800 p-1 rounded-md bg-slate-905">
                          {paintGrid.map((bg, idx) => (
                            <button
                              key={idx}
                              onClick={() => handlePixelClick(idx)}
                              className="w-4 h-4 rounded-xs shrink-0 transition-colors cursor-pointer"
                              style={{ backgroundColor: bg }}
                            ></button>
                          ))}
                        </div>

                        <div className="flex items-center justify-between w-full mt-2">
                          <span className="text-[9px] text-slate-500 font-mono">Click squares above to draw</span>
                          <button
                            onClick={clearPaintGrid}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-semibold text-slate-200 cursor-pointer text-xs"
                          >
                            Clear Screen
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Calculator Emul */}
                    {activeApp === 'calc' && (
                      <div className="space-y-3 flex-1 flex flex-col justify-center">
                        <div className="bg-slate-950 p-2.5 rounded-lg font-mono text-right text-sm font-bold text-white border border-slate-800">
                          {calcInput || '0'}
                        </div>
                        <div className="grid grid-cols-4 gap-2 text-xs font-mono font-bold">
                          {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', 'C', '0', '=', '+'].map((char) => (
                            <button
                              key={char}
                              onClick={() => handleCalcButton(char)}
                              className={`py-2 rounded-lg cursor-pointer ${
                                char === '=' ? 'bg-blue-500 hover:bg-blue-400 text-white' :
                                char === 'C' ? 'bg-red-500/80 hover:bg-red-550 text-white' :
                                ['/', '*', '-', '+'].includes(char) ? 'bg-[#111418] hover:bg-slate-800 text-white border border-slate-800' :
                                'bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-850'
                              } transition-colors`}
                            >
                              {char}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Terminal CMD Emul */}
                    {activeApp === 'cmd' && (
                      <div className="flex-1 flex flex-col space-y-2 h-full text-left font-mono text-[10px] text-green-400 bg-slate-950 border border-slate-800 p-3 rounded-lg">
                        <div className="flex-1 overflow-y-auto max-h-[160px] space-y-1">
                          {cmdLogs.map((log, i) => (
                            <div key={i}>{log}</div>
                          ))}
                        </div>

                        <form onSubmit={handleCmdSubmit} className="flex border-t border-slate-850 pt-2 shrink-0">
                          <span className="text-slate-500 pr-1.5 shrink-0">{getTerminalPrefix(os.id)}</span>
                          <input
                            type="text"
                            value={cmdInput}
                            onChange={(e) => setCmdInput(e.target.value)}
                            placeholder="Type command..."
                            className="bg-transparent text-green-400 outline-hidden border-none p-0 flex-1 text-[10px] font-mono"
                          />
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Empty Center Backdrop graphic */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-white/50 select-none max-w-xs mx-auto">
              <span className="block text-4xl mb-2 filter drop-shadow opacity-90">🖼️</span>
              <p className="font-bold text-xs capitalize text-white tracking-wide drop-shadow-md">
                {os.name} Active Sandbox Desktop
              </p>
              <p className="text-[10px] leading-relaxed text-white/60 mt-1.5 drop-shadow-sm/80">
                Click file shortcuts on the left to fire mock operating system applications. System colors adapt to your vintage theme.
              </p>
            </div>

            {/* Bottom OS Taskbar */}
            <div className="h-12 bg-slate-950/80 backdrop-blur-md px-4 flex items-center justify-between border-t border-white/5 shrink-0 z-15">
              <div className="flex items-center space-x-2">
                {/* Simulated Windows Logo Start Button */}
                <button
                  onClick={() => {
                    const nextApps: ('notepad' | 'cmd' | 'paint' | 'calc')[] = ['notepad', 'cmd', 'paint', 'calc'];
                    const curIdx = activeApp ? nextApps.indexOf(activeApp) : -1;
                    const nextApp = nextApps[(curIdx + 1) % nextApps.length];
                    setActiveApp(nextApp);
                  }}
                  className={`px-3 py-1 bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-600 hover:to-indigo-600 transition-colors rounded-lg font-sans font-bold text-[11px] text-white tracking-wide active:scale-95 cursor-pointer`}
                >
                  Start
                </button>

                {/* Open Apps indicator */}
                <div className="hidden sm:flex items-center space-x-1 text-[10px]">
                  <span className={`px-2 py-0.5 rounded ${activeApp === 'notepad' ? 'bg-white/20 text-white font-bold' : 'text-slate-400'}`}>notepad</span>
                  <span className={`px-2 py-0.5 rounded ${activeApp === 'cmd' ? 'bg-white/20 text-white font-bold' : 'text-slate-400'}`}>command</span>
                </div>
              </div>

              {/* System Tray Date Clock */}
              <div className="text-right text-[11px] text-slate-300 font-mono tracking-medium">
                <span>12:00 PM</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
