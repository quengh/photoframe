import React, { useState, useRef } from 'react';
import { Upload, Download, Wand2, Image as ImageIcon, Settings, Trash2, Aperture, AlertCircle } from 'lucide-react';
import { ImageMetadata, AppSettings } from './types';
import { extractExifData } from './services/exifService';
import { generateImageCaption } from './services/geminiService';
import { PreviewCanvas } from './components/PreviewCanvas';
import { ControlPanel } from './components/ControlPanel';

const INITIAL_SETTINGS: AppSettings = {
  borderWidth: 5, // % of image width
  bottomPadding: 15, // % of image height
  showCamera: true,
  showLens: true,
  showSettings: true,
  showDate: true,
  showCaption: true,
  fontSize: 100, // Scale factor
  backgroundColor: '#ffffff',
  textColor: '#000000',
  caption: '',
};

const INITIAL_METADATA: ImageMetadata = {
  camera: '',
  lens: '',
  focalLength: '',
  aperture: '',
  shutterSpeed: '',
  iso: '',
  date: ''
};

// Placeholders used when real EXIF data is missing
const PLACEHOLDERS = {
  camera: 'Camera Model',
  lens: 'Lens Name',
  focalLength: '35mm',
  aperture: 'f/2.8',
  shutterSpeed: '1/250s',
  iso: 'ISO 100',
  date: new Date().toISOString().split('T')[0]
};

export default function App() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<ImageMetadata>(INITIAL_METADATA);
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);
  const [isGeneratingCaption, setIsGeneratingCaption] = useState(false);
  const [captionError, setCaptionError] = useState<string | null>(null);
  
  // Ref to the canvas component to trigger download
  const canvasRef = useRef<{ download: () => void }>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Reset state for new file
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    
    const url = URL.createObjectURL(file);
    setImageFile(file);
    setImageUrl(url);
    
    setSettings(prev => ({ 
        ...prev, 
        caption: '' 
    }));
    setCaptionError(null);
    setMetadata(INITIAL_METADATA);

    try {
      const data = await extractExifData(file);
      
      // Auto-fill placeholders for missing data so the UI isn't empty
      setMetadata({
        camera: data.camera || PLACEHOLDERS.camera,
        lens: data.lens || PLACEHOLDERS.lens,
        focalLength: data.focalLength || PLACEHOLDERS.focalLength,
        aperture: data.aperture || PLACEHOLDERS.aperture,
        shutterSpeed: data.shutterSpeed || PLACEHOLDERS.shutterSpeed,
        iso: data.iso || PLACEHOLDERS.iso,
        date: data.date || PLACEHOLDERS.date,
      });
      
    } catch (err) {
      console.error("Failed to extract EXIF", err);
      // Fallback to all placeholders
      setMetadata(PLACEHOLDERS);
    }
  };

  const handleGenerateCaption = async () => {
    if (!imageFile || !imageUrl) return;

    setIsGeneratingCaption(true);
    setCaptionError(null);
    try {
      const caption = await generateImageCaption(imageFile);
      setSettings(prev => ({ ...prev, caption }));
    } catch (error) {
      setCaptionError("Could not generate caption. Check API Key or try again.");
      console.error(error);
    } finally {
      setIsGeneratingCaption(false);
    }
  };

  const handleReset = () => {
    setImageFile(null);
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(null);
    setMetadata(INITIAL_METADATA);
    setSettings(INITIAL_SETTINGS);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Aperture className="w-6 h-6 text-indigo-600" />
            <h1 className="text-xl font-bold tracking-tight">LensLog AI</h1>
          </div>
          <div className="flex items-center gap-4">
             {imageFile && (
                <button
                  onClick={() => canvasRef.current?.download()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Download</span>
                </button>
             )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Preview Area */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full min-h-[500px]">
            <div className="flex-1 bg-gray-100 relative flex items-center justify-center p-4 md:p-8 overflow-auto">
              {!imageFile ? (
                <div className="text-center p-12">
                   <div className="w-20 h-20 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
                     <ImageIcon className="w-10 h-10" />
                   </div>
                   <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload a Photo</h3>
                   <p className="text-gray-500 max-w-md mx-auto mb-6 text-sm">
                     Drag and drop or select an image to add aesthetic borders and EXIF metadata.
                   </p>
                   <label className="cursor-pointer inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors">
                     <Upload className="w-5 h-5 mr-2" />
                     Select Image
                     <input type="file" className="hidden" accept="image/jpeg,image/png,image/webp,image/heic" onChange={handleFileUpload} />
                   </label>
                </div>
              ) : (
                <PreviewCanvas 
                  ref={canvasRef}
                  imageUrl={imageUrl} 
                  metadata={metadata} 
                  settings={settings} 
                />
              )}
            </div>
            {imageFile && (
              <div className="p-4 border-t bg-white flex justify-between items-center">
                 <div className="text-sm text-gray-500 truncate">
                   {imageFile.name} ({(imageFile.size / 1024 / 1024).toFixed(2)} MB)
                 </div>
                 <button 
                  onClick={handleReset}
                  className="text-red-600 hover:text-red-700 text-sm font-medium flex items-center gap-1"
                 >
                   <Trash2 className="w-4 h-4" />
                   Remove
                 </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Controls */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {imageFile && (
            <>
              {/* AI Section */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                <h2 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Wand2 className="w-4 h-4 text-purple-500" />
                  AI Enhancement
                </h2>
                
                <div className="space-y-3">
                   <p className="text-xs text-gray-500">
                     Generate a creative caption based on the image content using Gemini.
                   </p>
                   <div className="flex gap-2">
                     <button
                        onClick={handleGenerateCaption}
                        disabled={isGeneratingCaption}
                        className="flex-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 py-2 px-3 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                     >
                       {isGeneratingCaption ? (
                         <div className="animate-spin h-4 w-4 border-2 border-purple-700 border-t-transparent rounded-full" />
                       ) : (
                         <Wand2 className="w-4 h-4" />
                       )}
                       {isGeneratingCaption ? "Thinking..." : "Generate Caption"}
                     </button>
                   </div>
                   {captionError && (
                     <div className="flex items-start gap-2 text-xs text-red-600 bg-red-50 p-2 rounded">
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{captionError}</span>
                     </div>
                   )}
                   {settings.caption && (
                     <textarea 
                        value={settings.caption}
                        onChange={(e) => setSettings(s => ({...s, caption: e.target.value}))}
                        className="w-full text-sm p-2 border rounded-md focus:ring-2 focus:ring-purple-500 focus:outline-none min-h-[80px]"
                        placeholder="Caption..."
                     />
                   )}
                </div>
              </div>

              {/* General Controls */}
              <ControlPanel 
                settings={settings} 
                setSettings={setSettings} 
                metadata={metadata}
                setMetadata={setMetadata}
              />
            </>
          )}
          
          {!imageFile && (
             <div className="bg-white p-6 rounded-xl border border-gray-200 text-center text-gray-500 text-sm">
               <Settings className="w-8 h-8 mx-auto mb-2 text-gray-300" />
               <p>Upload an image to access customization controls.</p>
             </div>
          )}
        </div>

      </main>
    </div>
  );
}