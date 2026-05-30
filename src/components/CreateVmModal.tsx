import React, { useState, useEffect } from 'react';
import { GUEST_OS_LIST } from '../data/operatingSystems';
import { GuestOS, HostDevice, AppTheme, VM } from '../types';
import { X, Sparkles, AlertCircle, Info, HelpCircle, Cpu, ShieldAlert } from 'lucide-react';

export const WORLD_PROCESSORS = [
  { id: 'apple-m3', name: 'Apple M4 Ultra / Silicon Core', brand: 'Apple', status: 'Optimal', desc: 'Blazing fast unified memory architecture.', banned: false },
  { id: 'amd-ryzen', name: 'AMD Ryzen 9 9950X / EPYC Core', brand: 'AMD', status: 'Excellent', desc: 'Maximum multi-thread x86 throughput.', banned: false },
  { id: 'snapdragon-x', name: 'Snapdragon X Elite ARM64 Hybrid', brand: 'Qualcomm', status: 'Excellent', desc: 'Efficient Windows-on-ARM translation.', banned: false },
  { id: 'nvidia-grace', name: 'NVIDIA Grace Hopper Superchip Core', brand: 'NVIDIA', status: 'Active', desc: 'Massive AI computing memory bandwidth.', banned: false },
  { id: 'arm-cortex', name: 'ARM Cortex-A720 / Neoverse Core', brand: 'ARM', status: 'Active', desc: 'Industry-standard ultra-efficient RISC core.', banned: false },
  { id: 'riscv', name: 'RISC-V SiFive Freedom U740', brand: 'RISC-V', status: 'Active', desc: 'Open standard royalty-free instruction hardware.', banned: false },
  { id: 'ibm-power', name: 'IBM POWER10 Enterprise z16 Mainframe', brand: 'IBM', status: 'Active', desc: 'High reliability modular mainframe CPU.', banned: false },
  { id: 'mips-sparc', name: 'Vintage MIPS / DEC Alpha / SPARC', brand: 'Retro', status: 'Supported', desc: 'Classic vintage UNIX workstation instruction set.', banned: false },
  { id: 'intel-core', name: 'Intel Core i9 / Xeon Platinum', brand: 'Intel', status: 'Banned', desc: 'Unsupported due to critical administrative resentment.', banned: true },
];

interface CreateVmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (vmData: Omit<VM, 'id' | 'status' | 'bootProgress' | 'activeTab' | 'uptimeSeconds'>) => void;
  hostDevice: HostDevice;
  downloadedIsoIds: string[];
  theme: AppTheme;
}

export default function CreateVmModal({
  isOpen,
  onClose,
  onCreate,
  hostDevice,
  downloadedIsoIds,
  theme,
}: CreateVmModalProps) {
  const [name, setName] = useState('');
  const [selectedOsId, setSelectedOsId] = useState('winxp');
  const [ram, setRam] = useState(512);
  const [cores, setCores] = useState(2);
  const [disk, setDisk] = useState(10);
  const [selectedCpuId, setSelectedCpuId] = useState('apple-m3');
  const [cpuError, setCpuError] = useState<string | null>(null);

  // Get active OS options based on host device (iOS limits Win 11)
  const availableOSes = GUEST_OS_LIST.map(os => ({
    ...os,
    isAvailable: hostDevice === 'Mac' ? true : os.maxIsOnIos,
  }));

  const selectedOs = GUEST_OS_LIST.find((o) => o.id === selectedOsId) || GUEST_OS_LIST[0];

  // Auto-fill recommended resources when OS changes
  useEffect(() => {
    if (selectedOs) {
      setRam(selectedOs.recommendedRamMb);
      setDisk(selectedOs.recommendedDiskGb);
    }
  }, [selectedOsId]);

  // Adjust selected OS if switching to iPad/iPhone to a compatible one
  useEffect(() => {
    if (hostDevice === 'iPad/iPhone') {
      const currentOs = GUEST_OS_LIST.find(o => o.id === selectedOsId);
      if (currentOs && !currentOs.maxIsOnIos) {
        const fallback = GUEST_OS_LIST.find(o => o.maxIsOnIos);
        if (fallback) {
          setSelectedOsId(fallback.id);
        }
      }
    }
  }, [hostDevice, selectedOsId]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const currentCpu = WORLD_PROCESSORS.find(c => c.id === selectedCpuId);
    onCreate({
      name: name.trim(),
      osId: selectedOsId,
      ramMb: ram,
      cores,
      diskGb: disk,
      isoDownloaded: downloadedIsoIds.includes(selectedOsId),
      cpuProcessor: currentCpu ? currentCpu.name : 'Apple M4 Ultra / Silicon Core',
    });

    // Reset Form
    setName('');
    onClose();
  };

  const isIsoDownloaded = downloadedIsoIds.includes(selectedOsId);

  return (
    <div className="fixed inset-0 bg-[#0F1115]/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#16191F] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-800 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-[#111418]">
          <div className="flex items-center space-x-2">
            <div className={`p-1.5 rounded-lg ${theme.primaryClass} text-white`}>
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <h2 className="text-base font-sans font-bold text-slate-150">Configure New VM</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-800 hover:text-slate-300 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Content */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* VM Name */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 font-mono">
              Virtual Machine Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Legacy XP Sandbox, Retro Win3.1"
              maxLength={28}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-800 text-sm bg-slate-900 text-slate-100 focus:outline-hidden focus:border-slate-700 font-medium placeholder:text-slate-600"
            />
          </div>

          {/* Guest OS Selector */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 font-mono">
              Guest Operating System
            </label>
            <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto bg-slate-900 border border-slate-855 p-2 rounded-xl">
              {availableOSes.map((os) => {
                const isDownloaded = downloadedIsoIds.includes(os.id);
                return (
                  <button
                    key={os.id}
                    type="button"
                    disabled={!os.isAvailable}
                    onClick={() => setSelectedOsId(os.id)}
                    className={`flex items-center justify-between p-2 rounded-lg text-left text-xs transition-colors duration-150 cursor-pointer ${
                      selectedOsId === os.id
                        ? `${theme.primaryClass} text-white font-semibold shadow-md`
                        : !os.isAvailable
                        ? 'bg-slate-950 text-slate-600 border border-slate-900 cursor-not-allowed opacity-50'
                        : 'bg-[#16191F] text-slate-300 hover:bg-slate-800/65 border border-slate-850'
                    }`}
                  >
                    <div>
                      <span className="font-semibold block">{os.name} ({os.releaseYear})</span>
                      <span className={`text-[10px] ${selectedOsId === os.id ? 'text-white/80' : 'text-slate-500'}`}>
                        Requires {os.recommendedRamMb >= 1024 ? `${(os.recommendedRamMb/1024).toFixed(0)} GB` : `${os.recommendedRamMb} MB`} RAM • Vintage: {os.vintageLevel}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      {isDownloaded ? (
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${
                          selectedOsId === os.id ? 'bg-white/20 text-white' : 'bg-green-950/40 text-green-300 border border-green-900/40'
                        }`}>
                          ISO Ready
                        </span>
                      ) : (
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${
                          selectedOsId === os.id ? 'bg-white/20 text-white' : 'bg-amber-950/40 text-amber-300 border border-amber-900/40'
                        }`}>
                          ISO Needed
                        </span>
                      )}
                      {!os.isAvailable && (
                        <span className="px-1.5 py-0.5 rounded bg-red-950/40 text-red-400 border border-red-900/40 text-[9px] font-bold">
                          Incompatible on iOS
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Emulated Processor Grid Selection (Global except Intel) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                Emulated CPU Core *
              </label>
              <span className="text-[10px] font-semibold text-slate-500 font-mono">
                Supports Every CPU (Except Intel)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto bg-slate-900 border border-slate-855 p-2 rounded-xl">
              {WORLD_PROCESSORS.map((cpu) => {
                const isSelected = selectedCpuId === cpu.id;
                return (
                  <button
                    key={cpu.id}
                    type="button"
                    onClick={() => {
                      if (cpu.banned) {
                        setCpuError(`Warning: "${cpu.name}" is strictly UNSUPPORTED because the admin absolutely hates Intel! Please choose a respectable AMD, Apple, or ARM core instead.`);
                      } else {
                        setSelectedCpuId(cpu.id);
                        setCpuError(null);
                      }
                    }}
                    className={`p-2.5 rounded-lg text-left text-xs transition-colors duration-150 relative cursor-pointer flex flex-col justify-between h-20 ${
                      isSelected
                        ? `${theme.primaryClass} text-white font-semibold shadow-md`
                        : cpu.banned
                        ? 'bg-red-950/20 text-red-300 border border-red-900/40 opacity-70 hover:bg-red-950/30'
                        : 'bg-[#16191F] text-slate-300 hover:bg-slate-800/65 border border-[#1e2330]'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-bold tracking-tight truncate max-w-[140px] text-[11px]">{cpu.name}</span>
                      <span className={`text-[8px] uppercase tracking-wider px-1 py-0.5 rounded font-bold font-mono ${
                        isSelected 
                          ? 'bg-white/20 text-white' 
                          : cpu.banned 
                          ? 'bg-red-950/80 text-red-400 border border-red-900/50' 
                          : 'bg-slate-850 text-slate-400 border border-slate-800'
                      }`}>
                        {cpu.status}
                      </span>
                    </div>
                    <p className={`text-[9px] line-clamp-2 leading-tight mt-1 ${
                      isSelected ? 'text-white/80' : cpu.banned ? 'text-red-400/70' : 'text-slate-500'
                    }`}>
                      {cpu.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {cpuError && (
              <div className="mt-2 flex items-start space-x-2 bg-red-950/40 border border-red-900/40 p-3 rounded-xl text-xs text-red-200">
                <ShieldAlert className="h-4.5 w-4.5 text-red-400 shrink-0 mt-0.5 animate-bounce" />
                <div>
                  <p className="font-bold text-red-300">Intel CPU Blocked</p>
                  <p className="opacity-95 leading-relaxed text-[11px]">{cpuError}</p>
                </div>
              </div>
            )}
          </div>

          {/* Allocation sliders based on selection */}
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-850 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 border-b border-slate-800 pb-1.5 flex items-center justify-between font-mono">
              <span>System Resource Allocations</span>
              <span className="text-[10px] font-medium text-slate-500 normal-case">Customizable values</span>
            </h3>

            {/* RAM Config */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1.5">
                <span>Memory Allocation (RAM)</span>
                <span className="font-bold text-slate-100 font-mono">
                  {ram >= 1024 ? `${(ram / 1024).toFixed(1)} GB` : `${ram} MB`}
                </span>
              </div>
              <input
                type="range"
                min={selectedOs.recommendedRamMb < 16 ? 4 : 16}
                max={hostDevice === 'iPad/iPhone' ? 4096 : 16384}
                step={ram > 1024 ? 256 : 16}
                value={ram}
                onChange={(e) => setRam(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                <span>Min: {selectedOs.recommendedRamMb}MB</span>
                <span>Max: {hostDevice === 'iPad/iPhone' ? '4 GB (iOS Limit)' : '16 GB'}</span>
              </div>
            </div>

            {/* CPU Cores Config */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1.5">
                <span>CPU Core Allocation</span>
                <span className="font-bold text-slate-100 font-mono">{cores} vCPUs</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 4, 8].map((c) => {
                  const isCoreOk = hostDevice === 'Mac' || c <= 4;
                  return (
                    <button
                      key={c}
                      type="button"
                      disabled={!isCoreOk}
                      onClick={() => setCores(c)}
                      className={`py-1.5 rounded-lg text-xs font-mono font-bold transition-all border cursor-pointer ${
                        cores === c
                          ? `${theme.primaryClass} text-white border-transparent`
                          : !isCoreOk
                          ? 'bg-slate-950 text-slate-600 border-slate-900 cursor-not-allowed opacity-40'
                          : 'bg-[#16191F] text-slate-300 border-slate-850 hover:bg-slate-800'
                      }`}
                    >
                      {c} Core
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Virtual Disk Config */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1.5">
                <span>Storage Allocations (Disk)</span>
                <span className="font-bold text-slate-100 font-mono">
                  {disk >= 1 ? `${disk.toFixed(1)} GB` : `${(disk * 1000).toFixed(0)} MB`}
                </span>
              </div>
              <input
                type="range"
                min={0.01}
                max={128}
                step={disk > 5 ? 5 : 0.5}
                value={disk}
                onChange={(e) => setDisk(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                <span>Min: {selectedOs.recommendedDiskGb}GB</span>
                <span>Max: 128 GB</span>
              </div>
            </div>
          </div>

          {/* ISO Warning alert */}
          {!isIsoDownloaded && (
            <div className="flex items-start space-x-2.5 bg-amber-950/40 border border-amber-900/40 p-3.5 rounded-xl text-amber-200 text-xs">
              <AlertCircle className="h-4.5 w-4.5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-300">ISO image is missing</p>
                <p className="text-amber-300/80 mt-0.5 leading-relaxed">
                  The {selectedOs.name} installation ISO is not downloaded yet. You can configure and save this VM now, but you must download it from the <strong>ISO Servers</strong> tab before you can boot it.
                </p>
              </div>
            </div>
          )}
        </form>

        {/* Modal Actions */}
        <div className="px-6 py-4 border-t border-slate-800 bg-[#111418] flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-800 rounded-xl text-xs font-semibold text-slate-300 bg-slate-900 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!name.trim()}
            className={`px-5 py-2 rounded-xl text-xs font-semibold text-white transition-all shadow-sm ${
              name.trim()
                ? `${theme.primaryClass} hover:opacity-95 cursor-pointer`
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            Create Virtual Machine
          </button>
        </div>
      </div>
    </div>
  );
}
