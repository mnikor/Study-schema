import React, { useState, useEffect } from 'react';
import { extractStudySchema } from './services/gemini';
import { ClinicalStudy, DEFAULT_STUDY } from './types';
import { StudyInput } from './components/StudyInput';
import { SchemaVisualizer } from './components/SchemaVisualizer';
import { Editor } from './components/Editor';
import { Edit3, Download, RefreshCw, LayoutTemplate, ZoomIn, ZoomOut, Maximize, Expand } from 'lucide-react';
import html2canvas from 'html2canvas';

export default function App() {
  const [study, setStudy] = useState<ClinicalStudy | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  
  const visualizerContainerRef = React.useRef<HTMLDivElement>(null);
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);

  // Auto-fit Logic
  useEffect(() => {
    if (study && visualizerContainerRef.current && scrollContainerRef.current) {
      // Small delay to allow rendering
      setTimeout(() => {
        handleAutoFit();
      }, 100);
    }
  }, [study]);

  const handleAutoFit = () => {
    if (visualizerContainerRef.current && scrollContainerRef.current) {
      const contentWidth = visualizerContainerRef.current.scrollWidth;
      const containerWidth = scrollContainerRef.current.clientWidth;
      
      // Calculate fit ratio with some padding
      const padding = 80;
      if (contentWidth > containerWidth - padding) {
         const newZoom = Math.max(0.5, (containerWidth - padding) / contentWidth); 
         setZoom(newZoom);
      } else {
         setZoom(1);
      }
    }
  };

  const handleGenerate = async (text: string, fileBase64?: string, mimeType?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await extractStudySchema(text, fileBase64, mimeType);
      setStudy(data);
    } catch (err: any) {
      setError(err.message || "Failed to generate study schema. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    if (visualizerContainerRef.current) {
      const element = visualizerContainerRef.current;
      
      // Store original styles
      const originalTransform = element.style.transform;
      const originalWidth = element.style.width;
      
      // Reset for capture to ensure full resolution and no clipping
      element.style.transform = 'none';
      element.style.width = 'max-content'; // Force full width

      try {
        const canvas = await html2canvas(element, {
          scale: 2, // High resolution
          backgroundColor: '#ffffff',
          logging: false,
          width: element.scrollWidth + 40, // Ensure full scroll width captured
          height: element.scrollHeight + 40,
          windowWidth: element.scrollWidth + 100, // Ensure window is large enough
        });

        const link = document.createElement('a');
        link.download = `${study?.title || 'study'}-schema.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      } finally {
        // Restore original styles
        element.style.transform = originalTransform;
        element.style.width = originalWidth;
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <LayoutTemplate className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              Clinical<span className="text-indigo-600">Schema</span> AI
            </h1>
          </div>
          {study && (
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setStudy(null)}
                className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
              >
                New Project
              </button>
            </div>
          )}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2">
            <span className="font-bold">Error:</span> {error}
          </div>
        )}

        {/* State 1: Input Form */}
        {!study && (
          <div className="py-12 flex flex-col items-center">
            <StudyInput onGenerate={handleGenerate} isLoading={isLoading} />
            
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center max-w-4xl opacity-70">
              <div className="p-4">
                <h3 className="font-bold text-slate-800 mb-2">Instant Visualization</h3>
                <p className="text-sm text-slate-500">Transform dense protocols into clear, professional visual schemas in seconds.</p>
              </div>
              <div className="p-4">
                 <h3 className="font-bold text-slate-800 mb-2">Structured Data</h3>
                 <p className="text-sm text-slate-500">Extracts N, arms, endpoints, and objectives into editable JSON format.</p>
              </div>
              <div className="p-4">
                 <h3 className="font-bold text-slate-800 mb-2">Export Ready</h3>
                 <p className="text-sm text-slate-500">Download high-res PNGs of your study design for presentations.</p>
              </div>
            </div>
          </div>
        )}

        {/* State 2: Dashboard & Visualization */}
        {study && (
          <div className="space-y-8 animate-fade-in">
            
            {/* Header / Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-wide mb-2">
                  {study.phase}
                </span>
                <h2 className="text-3xl font-bold text-slate-900 leading-tight max-w-2xl">{study.title}</h2>
                <p className="text-slate-500 mt-1 flex items-center gap-2">
                  <span className="font-medium">{study.indication}</span> • {study.randomization.blinding}
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setIsEditorOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit Data
                </button>
                <button 
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200"
                >
                  <Download className="w-4 h-4" />
                  Export Schema
                </button>
              </div>
            </div>

            {/* Main Visual Schema Card */}
            <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
               {/* Schema Header Toolbar */}
               <div className="bg-slate-50/50 px-6 py-3 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <Maximize className="w-3 h-3" />
                    Study Design Schematic
                  </h3>
                  
                  {/* Zoom Controls */}
                  <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg p-1 shadow-sm">
                     <button 
                      onClick={handleAutoFit}
                      className="p-1 hover:bg-slate-100 rounded text-slate-600 border-r border-slate-100 mr-1"
                      title="Fit to Screen"
                    >
                      <Expand className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setZoom(z => Math.max(0.5, z - 0.1))} 
                      className="p-1 hover:bg-slate-100 rounded text-slate-600"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-medium text-slate-600 w-8 text-center">{Math.round(zoom * 100)}%</span>
                    <button 
                      onClick={() => setZoom(z => Math.min(1.5, z + 0.1))} 
                      className="p-1 hover:bg-slate-100 rounded text-slate-600"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </div>
               </div>

               {/* Scrollable Area */}
               <div ref={scrollContainerRef} className="bg-white overflow-auto relative w-full h-[750px] flex items-center justify-center bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
                 <div 
                    ref={visualizerContainerRef}
                    style={{ 
                      transform: `scale(${zoom})`, 
                      transformOrigin: 'center top',
                      marginTop: '40px',
                      marginBottom: '40px',
                      transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)' 
                    }}
                    className="flex-shrink-0"
                 >
                   <SchemaVisualizer study={study} />
                 </div>
               </div>

               <div className="bg-slate-50/50 px-4 py-2 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400">
                  <span>Generated by ClinicalSchema AI</span>
                  <span>{new Date().toLocaleDateString()}</span>
               </div>
            </div>

          </div>
        )}
      </main>

      {/* Editor Modal/Sidebar */}
      {isEditorOpen && study && (
        <Editor 
          study={study} 
          onChange={setStudy} 
          onClose={() => setIsEditorOpen(false)} 
        />
      )}
      
      {/* Overlay for editor */}
      {isEditorOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setIsEditorOpen(false)}
        />
      )}

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}