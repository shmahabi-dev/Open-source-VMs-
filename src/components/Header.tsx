import { Monitor, Smartphone, Settings, Database, Cpu, HelpCircle, Code } from 'lucide-react';
import { HostDevice, AppTheme } from '../types';

interface HeaderProps {
  hostDevice: HostDevice;
  setHostDevice: (device: HostDevice) => void;
  activeTab: 'dashboard' | 'iso-servers' | 'settings';
  setActiveTab: (tab: 'dashboard' | 'iso-servers' | 'settings') => void;
  theme: AppTheme;
}

export default function Header({
  hostDevice,
  setHostDevice,
  activeTab,
  setActiveTab,
  theme,
}: HeaderProps) {
  return (
    <header className="bg-[#16191F] border-b border-slate-800 sticky top-0 z-40 shadow-lg shadow-black/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo & Branding */}
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg text-white ${theme.primaryClass} transition-colors duration-300 shadow-lg shadow-blue-500/10`}>
              <Cpu className="h-5 w-5" id="header-logo-icon" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-sans font-extrabold text-sm uppercase tracking-wider text-slate-100 italic">
                  OpenVM <span className="text-[#3b82f6] not-italic font-normal">Core</span>
                </span>
                <span className="text-[9px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded-sm bg-slate-800 text-slate-400 border border-slate-700">
                  Open Source
                </span>
              </div>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">ISO Mirror Network</p>
            </div>
          </div>

          {/* Host Platform Selector (Mac vs iPad/iPhone) */}
          <div className="hidden md:flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setHostDevice('Mac')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                hostDevice === 'Mac'
                  ? `bg-[#16191F] text-slate-100 shadow-md border border-slate-700/60`
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Mac Mode (Supports Windows 1 to Windows 11)"
            >
              <Monitor className="h-3.5 w-3.5 text-blue-400" />
              <span>Mac Host (Win 1-11)</span>
            </button>
            <button
              onClick={() => setHostDevice('iPad/iPhone')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                hostDevice === 'iPad/iPhone'
                  ? `bg-[#16191F] text-slate-100 shadow-md border border-slate-700/60`
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="iPad/iPhone Mode (Supports Windows 1 to Windows 10/7 only)"
            >
              <Smartphone className="h-3.5 w-3.5 text-blue-400" />
              <span>iPad/iPhone Host (Win 1-10)</span>
            </button>
          </div>

          {/* Main Navigation Tabs */}
          <nav className="flex space-x-1.5">
            <button
              id="tab-dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-1.5 px-4.5 py-2 rounded-lg text-xs font-bold tracking-wider uppercase transition-all duration-150 ${
                activeTab === 'dashboard'
                  ? `${theme.primaryClass} text-white shadow-md shadow-blue-500/15`
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </button>
            
            <button
              id="tab-iso-servers"
              onClick={() => setActiveTab('iso-servers')}
              className={`flex items-center space-x-1.5 px-4.5 py-2 rounded-lg text-xs font-bold tracking-wider uppercase transition-all duration-150 ${
                activeTab === 'iso-servers'
                  ? `${theme.primaryClass} text-white shadow-md shadow-blue-500/15`
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              <span>ISO Servers</span>
            </button>

            <button
              id="tab-settings"
              onClick={() => setActiveTab('settings')}
              className={`flex items-center space-x-1.5 px-4.5 py-2 rounded-lg text-xs font-bold tracking-wider uppercase transition-all duration-150 ${
                activeTab === 'settings'
                  ? `${theme.primaryClass} text-white shadow-md shadow-blue-500/15`
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        {/* Mobile Sub-banner for platform switching */}
        <div className="md:hidden flex items-center justify-between py-2 border-t border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Host profile:</span>
          <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-800">
            <button
              onClick={() => setHostDevice('Mac')}
              className={`flex items-center space-x-1 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all ${
                hostDevice === 'Mac' ? 'bg-[#16191F] text-slate-100 border border-slate-850' : 'text-slate-500'
              }`}
            >
              <Monitor className="h-2.5 w-2.5" />
              <span>Mac</span>
            </button>
            <button
              onClick={() => setHostDevice('iPad/iPhone')}
              className={`flex items-center space-x-1 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all ${
                hostDevice === 'iPad/iPhone' ? 'bg-[#16191F] text-slate-100 border border-slate-850' : 'text-slate-500'
              }`}
            >
              <Smartphone className="h-2.5 w-2.5" />
              <span>iOS</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
