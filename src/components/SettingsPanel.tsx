import { AppTheme, HostDevice } from '../types';
import { APP_THEMES } from '../data/themes';
import { Palette, Info, Code, ShieldAlert, Cpu, Heart, CheckCircle2 } from 'lucide-react';

interface SettingsPanelProps {
  currentTheme: AppTheme;
  onThemeChange: (theme: AppTheme) => void;
  hostDevice: HostDevice;
  setHostDevice: (device: HostDevice) => void;
  vmCount: number;
  downloadedIsoCount: number;
}

export default function SettingsPanel({
  currentTheme,
  onThemeChange,
  hostDevice,
  setHostDevice,
  vmCount,
  downloadedIsoCount,
}: SettingsPanelProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Settings Navigation Guide */}
      <div className="bg-[#16191F] rounded-2xl border border-slate-800 p-6 shadow-md flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-slate-200">
            <Palette className={`h-5 w-5 ${currentTheme.textClass}`} />
            <span className="font-sans font-bold text-sm">System Color Panel</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Customize the global visual appearance of OpenVM. To modify the primary accent color, browse the color choices beside, click the palette circle, and the theme is instantly applied across all terminal windows, VM indicators, and button controls.
          </p>
          
          <div className="bg-[#0F1115] border border-slate-850 p-3.5 rounded-xl space-y-2">
            <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider font-mono">Instructions:</span>
            <ol className="text-xs text-slate-300 list-decimal pl-4.5 space-y-1">
              <li>Open settings tab</li>
              <li>Move to the <strong className="font-semibold text-slate-200">Color</strong> customization cluster</li>
              <li>Pick your favorite open-source paint color</li>
            </ol>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>Active Accent color</span>
          <span className="font-mono font-bold uppercase" style={{ color: currentTheme.hex }}>
            {currentTheme.hex}
          </span>
        </div>
      </div>

      {/* Main Color Customization Menu */}
      <div className="md:col-span-2 bg-[#16191F] rounded-2xl border border-slate-800 shadow-md overflow-hidden">
        <div className="px-6 py-4.5 border-b border-slate-800 bg-[#111418] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Palette className="h-4.5 w-4.5 text-slate-400" />
            <h3 className="text-sm font-sans font-bold text-slate-100">Settings &gt; Color</h3>
          </div>
          <span className="text-xs text-slate-400 font-medium">Click to select primary color</span>
        </div>

        <div className="p-6 space-y-6">
          {/* Color Palettes Selection */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {APP_THEMES.map((themeOption) => {
              const isSelected = currentTheme.name === themeOption.name;
              return (
                <button
                  key={themeOption.name}
                  onClick={() => onThemeChange(themeOption)}
                  className={`relative p-4 rounded-2xl border text-left transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? `border-[#3b82f6] bg-[#0F1115] shadow-sm ring-1 ring-[#3b82f6]/40`
                      : 'border-slate-850 bg-slate-900/65 hover:bg-[#0F1115]/80 text-slate-300'
                  }`}
                >
                  {/* Theme Circle Indicator */}
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className="w-8 h-8 rounded-xl block shadow-inner border border-slate-800"
                      style={{ backgroundColor: themeOption.hex }}
                    ></span>
                    {isSelected && (
                      <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full ${themeOption.primaryClass} text-white`}>
                        <svg className="w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                    )}
                  </div>

                  <span className="text-xs font-bold block text-slate-100">{themeOption.name}</span>
                  <span className="text-[10px] text-slate-500 block font-mono mt-0.5">{themeOption.hex}</span>
                </button>
              );
            })}
          </div>

          {/* Quick Stats & Environment Info block */}
          <div className="border-t border-slate-800 pt-5 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1 font-mono">
              <Info className="h-4 w-4 text-blue-400" />
              <span>Platform Info &amp; Hardware Statistics</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-[#0F1115] rounded-xl border border-slate-850 flex items-center justify-between">
                <span className="text-slate-400 font-medium">Total Virtual Machines</span>
                <span className="font-bold text-slate-100 font-mono">{vmCount} configured</span>
              </div>
              <div className="p-3 bg-[#0F1115] rounded-xl border border-slate-850 flex items-center justify-between">
                <span className="text-slate-400 font-medium">Cached ISO ROM Files</span>
                <span className="font-bold text-slate-100 font-mono">{downloadedIsoCount} / 13</span>
              </div>
              <div className="p-3 bg-[#0F1115] rounded-xl border border-slate-850 flex items-center justify-between col-span-1 sm:col-span-2">
                <div className="flex items-center space-x-2">
                  <Cpu className="h-4 w-4 text-[#3b82f6]" />
                  <span className="text-slate-400 font-medium">Certified Hypervisor Silicon</span>
                </div>
                <span className="font-mono text-[10px] font-bold text-[#10b981] bg-emerald-950/20 border border-emerald-900/30 px-2 py-0.5 rounded">
                  All Engines OK (Intel Explicitly Banned)
                </span>
              </div>
            </div>

            {/* Simulated hardware warning if iOS selected */}
            {hostDevice === 'iPad/iPhone' && (
              <div className="flex items-start space-x-2.5 bg-indigo-950/40 border border-indigo-900/50 p-3.5 rounded-xl text-indigo-200 text-xs">
                <ShieldAlert className="h-5 w-5 text-indigo-400 shrink-0" />
                <div>
                  <p className="font-semibold">iPad/iPhone Profile Restrictions Active</p>
                  <p className="text-indigo-300 mt-1 leading-relaxed">
                    Under Apple App Store and iOS Sandboxing regulations, nested hypervisor virtualization is limited. OpenVM disables <strong className="font-semibold">Windows 11</strong> VM booting. To bypass, please run OpenVM from a <strong className="font-semibold">Mac Host</strong>.
                  </p>
                </div>
              </div>
            )}
            
            {/* Open Source Info Banner */}
            <div className="flex items-center justify-between p-3.5 bg-[#0F1115] rounded-xl border border-slate-850 text-[11px] text-slate-500 font-mono">
              <div className="flex items-center space-x-2">
                <Code className="h-4 w-4 text-slate-500" />
                <span>GPL v3 license • Contributors are welcome</span>
              </div>
              <div className="flex items-center space-x-1">
                <span>Made with</span>
                <Heart className="h-3 w-3 text-red-500 fill-red-500 animate-pulse" />
                <span>for retro OS sandbox</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
