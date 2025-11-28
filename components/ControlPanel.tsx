import React from 'react';
import { AppSettings, ImageMetadata } from '../types';
import { Layout, Type, Calendar, Camera, Info, Aperture, PenLine, RotateCcw } from 'lucide-react';

interface ControlPanelProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  metadata: ImageMetadata;
  setMetadata: React.Dispatch<React.SetStateAction<ImageMetadata>>;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ settings, setSettings, metadata, setMetadata }) => {
  
  const toggle = (key: keyof AppSettings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRange = (key: keyof AppSettings, value: string) => {
    setSettings(prev => ({ ...prev, [key]: Number(value) }));
  };

  const handleMetadataChange = (key: keyof ImageMetadata, value: string) => {
    setMetadata(prev => ({ ...prev, [key]: value }));
  };

  const handleClearMetadata = () => {
      setMetadata({
          camera: '',
          lens: '',
          focalLength: '',
          aperture: '',
          shutterSpeed: '',
          iso: '',
          date: ''
      });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-4 border-b bg-gray-50">
        <h2 className="text-sm font-semibold text-gray-900">Customization</h2>
      </div>
      
      <div className="p-5 space-y-6">
        
        {/* Layout Section */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
            <Layout className="w-3 h-3" /> Layout
          </label>
          
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Border Width</span>
              <span className="text-gray-500">{settings.borderWidth}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="20" 
              value={settings.borderWidth} 
              onChange={(e) => handleRange('borderWidth', e.target.value)}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Bottom Padding</span>
              <span className="text-gray-500">{settings.bottomPadding}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="30" 
              value={settings.bottomPadding} 
              onChange={(e) => handleRange('bottomPadding', e.target.value)}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

           <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Font Size Scale</span>
              <span className="text-gray-500">{settings.fontSize}%</span>
            </div>
            <input 
              type="range" 
              min="50" 
              max="200" 
              value={settings.fontSize} 
              onChange={(e) => handleRange('fontSize', e.target.value)}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* Colors */}
         <div className="space-y-3">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
            <Layout className="w-3 h-3" /> Colors
          </label>
          <div className="flex gap-4">
             <div className="flex-1">
                <label className="text-xs text-gray-600 mb-1 block">Background</label>
                <div className="flex items-center gap-2">
                    <input 
                        type="color" 
                        value={settings.backgroundColor}
                        onChange={(e) => setSettings(s => ({...s, backgroundColor: e.target.value}))}
                        className="h-8 w-8 rounded cursor-pointer border-0 p-0"
                    />
                    <span className="text-xs text-gray-400 font-mono">{settings.backgroundColor}</span>
                </div>
             </div>
             <div className="flex-1">
                <label className="text-xs text-gray-600 mb-1 block">Text</label>
                <div className="flex items-center gap-2">
                    <input 
                        type="color" 
                        value={settings.textColor}
                        onChange={(e) => setSettings(s => ({...s, textColor: e.target.value}))}
                        className="h-8 w-8 rounded cursor-pointer border-0 p-0"
                    />
                    <span className="text-xs text-gray-400 font-mono">{settings.textColor}</span>
                </div>
             </div>
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* Data Editing Section */}
        <div className="space-y-3">
           <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                    <PenLine className="w-3 h-3" /> Metadata Editor
                </label>
                <button 
                    onClick={handleClearMetadata}
                    className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors"
                >
                    <RotateCcw className="w-3 h-3" /> Clear
                </button>
           </div>
           
           <div className="grid grid-cols-1 gap-2">
             <div className="space-y-1">
                <label className="text-xs text-gray-500">Camera Model</label>
                <input 
                  type="text" 
                  value={metadata.camera} 
                  onChange={(e) => handleMetadataChange('camera', e.target.value)}
                  className="w-full text-xs p-1.5 border border-gray-200 rounded focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. Fujifilm X100V"
                />
             </div>
             <div className="space-y-1">
                <label className="text-xs text-gray-500">Lens</label>
                <input 
                  type="text" 
                  value={metadata.lens} 
                  onChange={(e) => handleMetadataChange('lens', e.target.value)}
                  className="w-full text-xs p-1.5 border border-gray-200 rounded focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. 23mm F2"
                />
             </div>
             
             <div className="grid grid-cols-2 gap-2">
               <div className="space-y-1">
                  <label className="text-xs text-gray-500">Focal Length</label>
                  <input 
                    type="text" 
                    value={metadata.focalLength} 
                    onChange={(e) => handleMetadataChange('focalLength', e.target.value)}
                    className="w-full text-xs p-1.5 border border-gray-200 rounded focus:border-indigo-500 outline-none"
                    placeholder="23mm"
                  />
               </div>
               <div className="space-y-1">
                  <label className="text-xs text-gray-500">Aperture</label>
                  <input 
                    type="text" 
                    value={metadata.aperture} 
                    onChange={(e) => handleMetadataChange('aperture', e.target.value)}
                    className="w-full text-xs p-1.5 border border-gray-200 rounded focus:border-indigo-500 outline-none"
                    placeholder="f/2.8"
                  />
               </div>
               <div className="space-y-1">
                  <label className="text-xs text-gray-500">Shutter</label>
                  <input 
                    type="text" 
                    value={metadata.shutterSpeed} 
                    onChange={(e) => handleMetadataChange('shutterSpeed', e.target.value)}
                    className="w-full text-xs p-1.5 border border-gray-200 rounded focus:border-indigo-500 outline-none"
                    placeholder="1/125s"
                  />
               </div>
               <div className="space-y-1">
                  <label className="text-xs text-gray-500">ISO</label>
                  <input 
                    type="text" 
                    value={metadata.iso} 
                    onChange={(e) => handleMetadataChange('iso', e.target.value)}
                    className="w-full text-xs p-1.5 border border-gray-200 rounded focus:border-indigo-500 outline-none"
                    placeholder="ISO 200"
                  />
               </div>
             </div>

             <div className="space-y-1">
                <label className="text-xs text-gray-500">Date</label>
                <input 
                  type="text" 
                  value={metadata.date} 
                  onChange={(e) => handleMetadataChange('date', e.target.value)}
                  className="w-full text-xs p-1.5 border border-gray-200 rounded focus:border-indigo-500 outline-none"
                  placeholder="2023-10-15"
                />
             </div>
           </div>
        </div>

        <hr className="border-gray-100" />

        {/* Visibility Toggles */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
            <Info className="w-3 h-3" /> Visibility
          </label>
          
          <div className="space-y-2">
            <Toggle label="Show Camera Model" checked={settings.showCamera} onChange={() => toggle('showCamera')} icon={<Camera className="w-4 h-4"/>} />
            <Toggle label="Show Lens Info" checked={settings.showLens} onChange={() => toggle('showLens')} icon={<Aperture className="w-4 h-4"/>} />
            <Toggle label="Show Shooting Settings" checked={settings.showSettings} onChange={() => toggle('showSettings')} icon={<Type className="w-4 h-4"/>} />
            <Toggle label="Show Date" checked={settings.showDate} onChange={() => toggle('showDate')} icon={<Calendar className="w-4 h-4"/>} />
          </div>
        </div>
      </div>
    </div>
  );
};

const Toggle = ({ label, checked, onChange, icon }: { label: string, checked: boolean, onChange: () => void, icon: React.ReactNode }) => (
  <label className="flex items-center justify-between cursor-pointer group">
    <div className="flex items-center gap-2 text-sm text-gray-700 group-hover:text-gray-900">
      <span className="text-gray-400">{icon}</span>
      {label}
    </div>
    <div className="relative inline-block w-10 h-5 align-middle select-none transition duration-200 ease-in">
      <input type="checkbox" checked={checked} onChange={onChange} className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer border-gray-300 checked:right-0 checked:border-indigo-600 transition-all duration-200" style={{ right: checked ? '0' : 'auto', left: checked ? 'auto' : '0' }}/>
      <div className={`toggle-label block overflow-hidden h-5 rounded-full cursor-pointer transition-colors duration-200 ${checked ? 'bg-indigo-600' : 'bg-gray-300'}`}></div>
    </div>
  </label>
);