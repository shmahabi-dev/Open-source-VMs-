import React, { useState, useEffect } from 'react';
import { HostDevice, VM, ISOFile, AppTheme } from './types';
import { GUEST_OS_LIST, INITIAL_ISO_FILES } from './data/operatingSystems';
import { APP_THEMES } from './data/themes';

import Header from './components/Header';
import CreateVmModal from './components/CreateVmModal';
import VmCard from './components/VmCard';
import IsoServers from './components/IsoServers';
import SettingsPanel from './components/SettingsPanel';
import VmConsole from './components/VmConsole';

import { 
  Plus, 
  Database, 
  Cpu, 
  HelpCircle, 
  Monitor, 
  Smartphone, 
  Info, 
  Code,
  AlertCircle,
  X,
  RefreshCw,
  Search
} from 'lucide-react';

export default function App() {
  // --- Persistent Storage Hook initialization ---
  const [hostDevice, setHostDevice] = useState<HostDevice>(() => {
    const saved = localStorage.getItem('openvm_host');
    return (saved as HostDevice) || 'Mac';
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'iso-servers' | 'settings'>('dashboard');

  const [currentTheme, setCurrentTheme] = useState<AppTheme>(() => {
    const saved = localStorage.getItem('openvm_theme');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const match = APP_THEMES.find(t => t.name === parsed.name);
        return match || APP_THEMES[0];
      } catch (e) {
        return APP_THEMES[0];
      }
    }
    return APP_THEMES[0];
  });

  const [isoFiles, setIsoFiles] = useState<ISOFile[]>(() => {
    const saved = localStorage.getItem('openvm_isos');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_ISO_FILES;
      }
    }
    return INITIAL_ISO_FILES;
  });

  const [vms, setVms] = useState<VM[]>(() => {
    const saved = localStorage.getItem('openvm_vms');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [selectedVmForConsole, setSelectedVmForConsole] = useState<VM | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Save states to localStorage
  useEffect(() => {
    localStorage.setItem('openvm_host', hostDevice);
  }, [hostDevice]);

  useEffect(() => {
    localStorage.setItem('openvm_theme', JSON.stringify(currentTheme));
  }, [currentTheme]);

  useEffect(() => {
    localStorage.setItem('openvm_isos', JSON.stringify(isoFiles));
  }, [isoFiles]);

  useEffect(() => {
    localStorage.setItem('openvm_vms', JSON.stringify(vms));
  }, [vms]);

  // Handle device switches and stop incompatible VMs
  useEffect(() => {
    if (hostDevice === 'iPad/iPhone') {
      const updatedVms = vms.map((vm) => {
        const osObj = GUEST_OS_LIST.find(o => o.id === vm.osId);
        if (osObj && !osObj.maxIsOnIos && (vm.status === 'Running' || vm.status === 'Booting')) {
          return { ...vm, status: 'Stopped' as const };
        }
        return vm;
      });
      setVms(updatedVms);

      // If active console is an incompatible VM, dismiss console view
      if (selectedVmForConsole) {
        const osObj = GUEST_OS_LIST.find(o => o.id === selectedVmForConsole.osId);
        if (osObj && !osObj.maxIsOnIos) {
          setSelectedVmForConsole(null);
        }
      }
    }
  }, [hostDevice]);

  // Keep selected console state in sync with core vm records
  useEffect(() => {
    if (selectedVmForConsole) {
      const match = vms.find((v) => v.id === selectedVmForConsole.id);
      if (match) {
        setSelectedVmForConsole(match);
      } else {
        setSelectedVmForConsole(null);
      }
    }
  }, [vms]);

  // VM Management Actions
  const handleCreateVm = (vmData: Omit<VM, 'id' | 'status' | 'bootProgress' | 'activeTab' | 'uptimeSeconds'>) => {
    const newVm: VM = {
      ...vmData,
      id: Math.random().toString(36).substring(2, 9),
      status: 'Stopped',
      bootProgress: 0,
      activeTab: 'console',
      uptimeSeconds: 0,
    };
    setVms((prev) => [...prev, newVm]);
  };

  const handleDeleteVm = (id: string) => {
    setVms((prev) => prev.filter((v) => v.id !== id));
    if (selectedVmForConsole?.id === id) {
      setSelectedVmForConsole(null);
    }
  };

  const handleStartVm = (id: string) => {
    setVms((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: 'Booting' } : v))
    );
  };

  const handleStopVm = (id: string) => {
    setVms((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: 'Stopped' } : v))
    );
  };

  const handleUpdateVm = (updatedVm: VM) => {
    setVms((prev) => prev.map((v) => (v.id === updatedVm.id ? updatedVm : v)));
  };

  // ISO Mirror Server Actions
  const handleDownloadIso = (osId: string) => {
    // Check if already downloading
    const target = isoFiles.find((i) => i.osId === osId);
    if (!target || target.status === 'Downloading') return;

    // Start download process simulation
    setIsoFiles((prev) =>
      prev.map((i) => (i.osId === osId ? { ...i, status: 'Downloading', downloadProgress: 0 } : i))
    );

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 8) + 4; // increment 4 to 12 percent
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        
        setIsoFiles((prev) =>
          prev.map((i) =>
            i.osId === osId
              ? { ...i, status: 'Downloaded', downloadProgress: 100 }
              : i
          )
        );

        // Auto-update standard VM iso status tags
        setVms((prev) =>
          prev.map((v) => (v.osId === osId ? { ...v, isoDownloaded: true } : v))
        );
      } else {
        setIsoFiles((prev) =>
          prev.map((i) =>
            i.osId === osId ? { ...i, downloadProgress: currentProgress } : i
          )
        );
      }
    }, 180);
  };

  const handleDeleteIso = (osId: string) => {
    setIsoFiles((prev) =>
      prev.map((i) =>
        i.osId === osId ? { ...i, status: 'Available', downloadProgress: 0 } : i
      )
    );

    // Disable ISO status for existing VMs
    setVms((prev) =>
      prev.map((v) => (v.osId === osId ? { ...v, isoDownloaded: false } : v))
    );
  };

  const downloadedIsoIds = isoFiles
    .filter((i) => i.status === 'Downloaded')
    .map((i) => i.osId);

  const filteredVms = vms.filter((v) => {
    const os = GUEST_OS_LIST.find((o) => o.id === v.osId);
    const osName = os ? os.name.toLowerCase() : '';
    const vmName = v.name.toLowerCase();
    const query = searchQuery.toLowerCase();
    return vmName.includes(query) || osName.includes(query);
  });

  return (
    <div className="min-h-screen bg-[#0F1115] text-slate-200 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      <Header
        hostDevice={hostDevice}
        setHostDevice={setHostDevice}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        theme={currentTheme}
      />

      {/* Primary Workspace container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            
            {/* Split view when console is open beside dashboard */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Grid Side: Workspace items list */}
              <div className={`${selectedVmForConsole ? 'lg:col-span-5 xl:col-span-4' : 'lg:col-span-12'} space-y-6`}>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h1 className="text-xl font-heading font-extrabold text-slate-100 tracking-tight flex items-center space-x-2">
                      <span>Virtual Hardware Sandbox Dashboard</span>
                    </h1>
                    <p className="text-[11px] uppercase tracking-wider font-mono text-slate-400 mt-1">Configure, start, and remote-control hyper-light micro VM OS instances.</p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      id="btn-create-vm"
                      onClick={() => setIsCreateOpen(true)}
                      className={`inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-xs filter hover:brightness-95 transition-all cursor-pointer ${currentTheme.primaryClass}`}
                    >
                      <Plus className="h-4 w-4" />
                      <span>Create VM</span>
                    </button>
                  </div>
                </div>

                {/* Filters Row */}
                <div className="flex bg-[#16191F] rounded-xl border border-slate-800 p-2.5 shadow-2xs items-center gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search virtual machines by name or system..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-xs rounded-lg border-none bg-slate-900/80 text-slate-200 placeholder:text-slate-500 focus:outline-hidden focus:bg-slate-900 font-medium"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-3.5 top-2.5 p-0.5 rounded-full hover:bg-slate-800 text-slate-500 hover:text-slate-300"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Virtual Machine Array Grid */}
                {filteredVms.length === 0 ? (
                  <div className="border border-dashed border-slate-800 rounded-2xl bg-[#16191F] p-8 sm:p-12 text-center max-w-xl mx-auto space-y-4">
                    <span className="text-5xl block animate-bounce">📦</span>
                    <div className="space-y-1">
                      <h3 className="text-sm font-sans font-extrabold text-slate-200">No logical VM machines found</h3>
                      <p className="text-xs text-slate-450 leading-relaxed max-w-sm mx-auto">
                        {searchQuery
                          ? `No matches for "${searchQuery}". Try altering your filter parameters.`
                          : 'Get started by deploying your very first virtual machine. Configure custom RAM caches and boot authentic Windows versions.'}
                      </p>
                    </div>
                    {!searchQuery && (
                      <button
                        onClick={() => setIsCreateOpen(true)}
                        className={`inline-flex items-center space-x-1 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs cursor-pointer ${currentTheme.primaryClass}`}
                      >
                        <Plus className="h-4 w-4" />
                        <span>Provision VM</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className={`grid grid-cols-1 ${selectedVmForConsole ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-3'} gap-4`}>
                    {filteredVms.map((vm) => (
                      <VmCard
                        key={vm.id}
                        vm={vm}
                        onStartVm={handleStartVm}
                        onStopVm={handleStopVm}
                        onDeleteVm={handleDeleteVm}
                        onSelectConsole={setSelectedVmForConsole}
                        hostDevice={hostDevice}
                        theme={currentTheme}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Right Side Grid: Dynamic Interactive Console Screen */}
              {selectedVmForConsole && (
                <div className="lg:col-span-7 xl:col-span-8 space-y-4 sticky top-24">
                  <div className="bg-[#16191F] rounded-2xl border border-slate-800 p-4.5 flex items-center justify-between shadow-2xs">
                    <div>
                      <h3 className="font-bold text-sm text-slate-100 font-sans">Active Monitor Interface</h3>
                      <p className="text-[11px] text-slate-400">Showing remote workspace feed for "{selectedVmForConsole.name}"</p>
                    </div>
                    <button
                      onClick={() => setSelectedVmForConsole(null)}
                      className="p-1.5 border border-slate-800 rounded-xl hover:bg-slate-800 transition-colors text-slate-400 hover:text-slate-200 flex items-center space-x-1 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                      <span className="text-[10px] font-bold uppercase pr-1">Hide feed</span>
                    </button>
                  </div>

                  <VmConsole
                    vm={selectedVmForConsole}
                    onUpdateVm={handleUpdateVm}
                    onStopVm={handleStopVm}
                    theme={currentTheme}
                  />
                </div>
              )}
            </div>

            {/* Quick Helper Tips Panel */}
            <div className="bg-[#16191F] border border-slate-800 p-4.5 rounded-2xl flex items-start space-x-3 text-xs text-slate-400 max-w-4xl shadow-md">
              <Info className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-200">OpenVM Platform Design Insights</p>
                <p className="mt-1 leading-relaxed">
                  OpenVM operates on local isolated sandbox boundaries using custom standard virtual machines. The state for files written under target notepad environments automatically mirrors values securely inside key-value state storages. To configure themes or change app colors, click the top <strong>Settings</strong> menu tab panel options.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB: ISO Server repositories */}
        {activeTab === 'iso-servers' && (
          <IsoServers
            isoFiles={isoFiles}
            onDownloadStart={handleDownloadIso}
            onDeleteIso={handleDeleteIso}
            theme={currentTheme}
          />
        )}

        {/* TAB: Custom settings & color chooser */}
        {activeTab === 'settings' && (
          <SettingsPanel
            currentTheme={currentTheme}
            onThemeChange={setCurrentTheme}
            hostDevice={hostDevice}
            setHostDevice={setHostDevice}
            vmCount={vms.length}
            downloadedIsoCount={downloadedIsoIds.length}
          />
        )}
      </main>

      {/* Deploy config Modal window */}
      <CreateVmModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreate={handleCreateVm}
        hostDevice={hostDevice}
        downloadedIsoIds={downloadedIsoIds}
        theme={currentTheme}
      />

      {/* Persistent platform footer */}
      <footer className="border-t border-slate-850 bg-[#111418] text-slate-500 py-3 text-center text-xs font-mono uppercase tracking-widest mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>OpenVM Manager Core | Local Sandbox Environment</span>
          <span>Status: Secure Active Gateway</span>
        </div>
      </footer>
    </div>
  );
}
