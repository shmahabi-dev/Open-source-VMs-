import React, { useState } from 'react';
import { ISOFile, AppTheme } from '../types';
import { Download, CheckCircle2, CloudLightning, RefreshCw, Trash2, Cpu, FileText, Check } from 'lucide-react';

interface IsoServersProps {
  isoFiles: ISOFile[];
  onDownloadStart: (osId: string) => void;
  onDeleteIso: (osId: string) => void;
  theme: AppTheme;
}

export default function IsoServers({
  isoFiles,
  onDownloadStart,
  onDeleteIso,
  theme,
}: IsoServersProps) {
  const [activeMirror, setActiveMirror] = useState<'mirror-primary' | 'mirror-secondary' | 'mirror-eu'>('mirror-primary');
  
  const mirrors = [
    { id: 'mirror-primary', name: 'Official OpenVM CDN (US East)', speedCat: 'Ultra (10 Gbps)', latency: '12ms' },
    { id: 'mirror-secondary', name: 'OpenSource Community Mirror (Oregon)', speedCat: 'High (1 Gbps)', latency: '42ms' },
    { id: 'mirror-eu', name: 'HEANET Dublin Server Mirror (Europe)', speedCat: 'High (1.2 Gbps)', latency: '89ms' },
  ];

  return (
    <div className="space-y-6">
      {/* Mirror Server Header Status */}
      <div className="bg-[#16191F] rounded-2xl border border-slate-800 p-6 shadow-lg">
        <div className="md:flex md:items-center md:justify-between">
          <div className="space-y-1">
            <h2 className="text-base font-sans font-bold text-slate-100 flex items-center space-x-2">
              <CloudLightning className="h-5 w-5 text-amber-500" />
              <span>Global ISO Distribution Network Mirror Servers</span>
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              OpenVM connects to peer-to-peer mirrors and high-speed cloud repositories to supply authentic installation ISOs. All Windows downloads are unmodified, community-archived open-source standard replicas.
            </p>
          </div>
          
          <div className="mt-4 md:mt-0 flex items-center space-x-2 text-xs">
            <span className="font-semibold font-mono text-slate-500 uppercase tracking-wide">P2P Peer Status:</span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full font-bold bg-green-950/40 text-green-300 border border-green-900/50">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
              942 Peers Seed
            </span>
          </div>
        </div>

        {/* Selected Mirror Node details */}
        <div className="mt-5 pt-5 border-t border-slate-800">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3 font-mono">Select Download Node</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {mirrors.map((m) => (
              <button
                key={m.id}
                onClick={() => setActiveMirror(m.id as any)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  activeMirror === m.id
                    ? `bg-[#0F1115] border-slate-700 shadow-md ring-1 ring-slate-800`
                    : 'bg-[#16191F] border-slate-850 text-slate-400 hover:bg-[#0F1115]/60'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-200">{m.name}</span>
                  {activeMirror === m.id && (
                    <span className={`w-2 h-2 rounded-full ${theme.primaryClass} shrink-0`}></span>
                  )}
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                  <span>Speed: {m.speedCat}</span>
                  <span>Ping: {m.latency}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ISO Catalog Grid */}
      <div className="bg-[#16191F] rounded-2xl border border-slate-800 shadow-lg overflow-hidden">
        <div className="px-6 py-4.5 border-b border-slate-800 bg-[#111418] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-sm font-sans font-bold text-slate-100">ISO Mirror Hub</h3>
            <p className="text-xs text-slate-500">Available original operating system CD-ROM and DVD images.</p>
          </div>
          <div className="text-xs font-mono text-slate-400 bg-slate-900/60 border border-slate-800 rounded-lg px-2.5 py-1">
            Total files indexed: <span className="font-bold text-slate-200">{isoFiles.length}</span>
          </div>
        </div>

        <div className="divide-y divide-slate-800">
          {isoFiles.map((file) => {
            const isDownloading = file.status === 'Downloading';
            const isDownloaded = file.status === 'Downloaded';

            return (
              <div key={file.osId} className="p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 hover:bg-[#0F1115]/40 transition-colors">
                <div className="space-y-1 md:max-w-xl">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-4 w-4 text-slate-500 shrink-0" />
                    <span className="font-sans font-bold text-sm text-slate-100">{file.name}</span>
                    <span className="text-[10px] bg-slate-900 text-slate-300 border border-slate-850 rounded px-1.5 font-mono">
                      {file.sizeGb}
                    </span>
                  </div>
                  
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                    <span>Released: <strong className="font-semibold text-slate-300">{file.released}</strong></span>
                    <span className="font-mono">SHA256: {file.sha256}</span>
                  </div>

                  {/* Streaming live progress bar */}
                  {isDownloading && (
                    <div className="mt-2.5 space-y-1">
                      <div className="flex justify-between text-[11px] font-mono text-slate-400">
                        <span>Connecting via {mirrors.find(m => m.id === activeMirror)?.name}...</span>
                        <span>{file.downloadProgress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${theme.primaryClass} transition-all duration-300 ease-out`}
                          style={{ width: `${file.downloadProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Download / Management Action Button */}
                <div className="flex items-center space-x-2 shrink-0 self-end md:self-center">
                  {isDownloaded ? (
                    <>
                      <span className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-green-950/40 text-green-300 border border-green-900/50">
                        <Check className="h-4 w-4" />
                        <span>Ready & Mounted</span>
                      </span>

                      <button
                        onClick={() => onDeleteIso(file.osId)}
                        title="Delete disk image from local storage"
                        className="p-2 border border-slate-800 rounded-xl text-slate-500 hover:text-red-400 hover:bg-slate-900 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  ) : isDownloading ? (
                    <button
                      disabled
                      className="inline-flex items-center space-x-1 px-4 py-2 border border-slate-800 text-slate-500 bg-slate-900 rounded-xl text-xs font-semibold cursor-not-allowed"
                    >
                      <RefreshCw className="h-4.5 w-4.5 animate-spin text-slate-500 animate-spin" />
                      <span>Downloading ({file.downloadProgress}%)</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => onDownloadStart(file.osId)}
                      className={`inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-bold text-white rounded-xl shadow-xs transition-colors duration-200 cursor-pointer ${theme.primaryClass}`}
                    >
                      <Download className="h-4 w-4" />
                      <span>Download ISO</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
