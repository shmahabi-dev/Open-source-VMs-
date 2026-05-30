import React from 'react';
import { VM, GuestOS, AppTheme, HostDevice } from '../types';
import { GUEST_OS_LIST } from '../data/operatingSystems';
import { Play, Square, Pause, Terminal, Info, Trash2, Cpu, HardDrive, Layers, AlertCircle, Laptop } from 'lucide-react';

interface VmCardProps {
  key?: string;
  vm: VM;
  onStartVm: (id: string) => void;
  onStopVm: (id: string) => void;
  onDeleteVm: (id: string) => void;
  onSelectConsole: (vm: VM) => void;
  hostDevice: HostDevice;
  theme: AppTheme;
}

export default function VmCard({
  vm,
  onStartVm,
  onStopVm,
  onDeleteVm,
  onSelectConsole,
  hostDevice,
  theme,
}: VmCardProps) {
  const os = GUEST_OS_LIST.find((o) => o.id === vm.osId) || GUEST_OS_LIST[0];
  const isRunning = vm.status === 'Running' || vm.status === 'Booting';
  const isIosIncompatible = hostDevice === 'iPad/iPhone' && os.id === 'win11';

  return (
    <div className="bg-[#16191F] rounded-2xl border border-slate-800 p-5 shadow-lg hover:shadow-xl hover:border-slate-700 transition-all duration-200 flex flex-col justify-between space-y-4">
      {/* OS Stamp & Header Details */}
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-slate-900 border border-slate-850 shadow-inner">
            {os.vintageLevel === 'retro' ? '💾' : os.vintageLevel === 'classic' ? '💿' : '💻'}
          </div>
          <div>
            <span className="font-bold text-sm text-slate-100 font-sans block leading-snug">{vm.name}</span>
            <span className="text-xs text-slate-400 font-medium">{os.name} ({os.releaseYear})</span>
          </div>
        </div>

        {/* Delete VM shortcut */}
        {!isRunning && (
          <button
            onClick={() => onDeleteVm(vm.id)}
            title="Delete this virtual machine allocation"
            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-950/40 transition-colors cursor-pointer"
          >
            <Trash2 className="h-4.5 w-4.5" />
          </button>
        )}
      </div>

      {/* Resource Allocation List info grid */}
      <div className="grid grid-cols-3 gap-2 bg-slate-900/80 p-3 rounded-xl border border-slate-850 text-slate-300 font-mono text-[10px] uppercase font-semibold text-center select-none">
        <div className="space-y-0.5">
          <span className="text-slate-500 block text-[9px] font-bold">Memory RAM</span>
          <span className="text-slate-200 block text-xs font-bold">
            {vm.ramMb >= 1024 ? `${(vm.ramMb / 1024).toFixed(0)} GB` : `${vm.ramMb} MB`}
          </span>
        </div>
        <div className="border-x border-slate-800 space-y-0.5">
          <span className="text-slate-500 block text-[9px] font-bold">Processors</span>
          <span className="text-slate-200 block text-xs font-bold">{vm.cores} vCPU</span>
        </div>
        <div className="space-y-0.5">
          <span className="text-slate-500 block text-[9px] font-bold">Storage SSD</span>
          <span className="text-slate-200 block text-xs font-bold">
            {vm.diskGb >= 1 ? `${vm.diskGb.toFixed(0)} GB` : `${(vm.diskGb * 1000).toFixed(0)} MB`}
          </span>
        </div>
      </div>

      {/* CPU Silicon Info badge */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#0F1115]/60 rounded-xl border border-slate-850 text-[10px] font-mono select-none">
        <span className="text-slate-500 font-bold uppercase">Emulation Core</span>
        <span className="text-[#3b82f6] font-bold tracking-tight">{vm.cpuProcessor || 'Apple M4 Ultra / Silicon Core'}</span>
      </div>

      {/* Compatibility Warn / Block */}
      {isIosIncompatible ? (
        <div className="flex items-start space-x-2 bg-red-950/40 text-red-200 border border-red-900/40 p-3 rounded-xl text-xs">
          <AlertCircle className="h-4.5 w-4.5 shrink-0 text-red-400" />
          <p className="leading-normal">
            <strong>iOS Blocked:</strong> Guest system requires Mac Host environment to boot.
          </p>
        </div>
      ) : !vm.isoDownloaded ? (
        <div className="flex items-start space-x-2 bg-amber-950/40 text-amber-200 border border-amber-900/40 p-3 rounded-xl text-[11px] leading-relaxed">
          <AlertCircle className="h-4.5 w-4.5 shrink-0 text-amber-400" />
          <div>
            <strong>Missing CD-ROM Drive:</strong> Download ISO from the <strong>ISO Servers</strong> tab to boot.
          </div>
        </div>
      ) : null}

      {/* Launch Actions */}
      <div className="pt-2 border-t border-slate-850 flex items-center justify-between gap-2.5">
        <div className="flex items-center space-x-1.5">
          <span className={`w-2 h-2 rounded-full ${
            vm.status === 'Running' ? 'bg-green-500 animate-pulse' :
            vm.status === 'Booting' ? 'bg-amber-500 animate-pulse' :
            'bg-slate-700'
          }`}></span>
          <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wide font-mono">
            {vm.status}
          </span>
        </div>

        <div className="flex items-center space-x-1.5">
          {vm.status === 'Stopped' ? (
            <button
              onClick={() => onStartVm(vm.id)}
              disabled={isIosIncompatible || !vm.isoDownloaded}
              className={`inline-flex items-center space-x-1 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs ${
                isIosIncompatible || !vm.isoDownloaded
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-800 shadow-none'
                  : `text-white ${theme.primaryClass} hover:opacity-95 cursor-pointer`
              }`}
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Boot VM</span>
            </button>
          ) : (
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => onSelectConsole(vm)}
                className="inline-flex items-center space-x-1 px-3 py-2 border border-slate-850 text-slate-300 hover:bg-slate-800 hover:text-white rounded-xl text-xs font-semibold shadow-xs bg-slate-900 cursor-pointer"
              >
                <Terminal className="h-3.5 w-3.5 text-slate-400" />
                <span>Console</span>
              </button>

              <button
                onClick={() => onStopVm(vm.id)}
                title="Power off immediately (unclean shutdown)"
                className="p-2 bg-red-950/60 border border-red-900/50 hover:bg-red-900/60 rounded-xl text-red-400 transition-colors cursor-pointer"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
