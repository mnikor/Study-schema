import React, { useState, useRef } from 'react';
import { Upload, FileText, Loader2, Wand2, AlertCircle } from 'lucide-react';

declare global {
  interface Window {
    mammoth: any;
  }
}

interface StudyInputProps {
  onGenerate: (text: string, fileBase64?: string, mimeType?: string) => Promise<void>;
  isLoading: boolean;
}

const MAX_FILE_SIZE_MB = 10;

export const StudyInput: React.FC<StudyInputProps> = ({ onGenerate, isLoading }) => {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalError(null);
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        setLocalError(`File is too large (Max ${MAX_FILE_SIZE_MB}MB)`);
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setLocalError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text && !file) return;
    
    setLocalError(null);
    setIsReading(true);

    let base64 = undefined;
    let mimeType = undefined;
    let extractedText = "";

    try {
      if (file) {
        // Handle DOCX (Client-side extraction)
        if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
          if (window.mammoth) {
             try {
                const arrayBuffer = await file.arrayBuffer();
                const result = await window.mammoth.extractRawText({ arrayBuffer });
                extractedText = `\n\n[Attached Protocol Content from ${file.name}]:\n${result.value}`;
             } catch (mammothError) {
                console.error("Mammoth extraction failed", mammothError);
                throw new Error("Failed to read Word document. Please try converting to PDF or pasting text.");
             }
          } else {
             console.warn("Mammoth library not loaded");
             extractedText = `\n\n[Attached File: ${file.name} (Content extraction failed - Library missing)]`;
          }
        } 
        // Handle Plain Text
        else if (file.type === 'text/plain') {
          const textContent = await file.text();
          extractedText = `\n\n[Attached Protocol Content from ${file.name}]:\n${textContent}`;
        }
        // Handle PDF & Images (Native Multimodal Support)
        else {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          await new Promise<void>((resolve, reject) => {
            reader.onload = () => {
              const result = reader.result as string;
              const base64Data = result.split(',')[1];
              const mime = result.split(';')[0].split(':')[1];
              base64 = base64Data;
              mimeType = mime;
              resolve();
            };
            reader.onerror = (err) => reject(new Error("Failed to read file"));
          });
        }
      }

      // Combine user input with extracted file text
      const finalPrompt = (text + extractedText).trim();
      
      // Stop local reading state before triggering parent loading state
      setIsReading(false);
      
      await onGenerate(finalPrompt, base64, mimeType);
    } catch (err: any) {
      console.error("File processing error:", err);
      setIsReading(false);
      setLocalError(err.message || "Error processing file. Please try again.");
    }
  };

  const isBusy = isLoading || isReading;

  return (
    <div className="w-full max-w-3xl mx-auto bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-slate-100">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-3 bg-indigo-50 text-indigo-600 rounded-xl mb-4">
          <Wand2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Design Your Clinical Study</h2>
        <p className="text-slate-500 mt-2">Describe your protocol or upload a synopsis to generate a schema instantly.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {localError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm text-red-600">
             <AlertCircle className="w-4 h-4" />
             {localError}
          </div>
        )}

        {/* Text Input */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Study Description / Abstract</label>
          <textarea
            className="w-full h-32 p-4 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all resize-none text-slate-700 placeholder-slate-400 bg-slate-50 focus:bg-white"
            placeholder="E.g., A Phase 3, randomized, double-blind study comparing Drug X vs Placebo in patients with Type 2 Diabetes..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>

        {/* Divider */}
        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-slate-200"></div>
          <span className="flex-shrink-0 mx-4 text-slate-400 text-sm">OR UPLOAD</span>
          <div className="flex-grow border-t border-slate-200"></div>
        </div>

        {/* File Input */}
        <div 
          onClick={() => !isBusy && fileInputRef.current?.click()}
          className={`
            border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all
            ${file ? 'border-indigo-400 bg-indigo-50' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'}
            ${isBusy ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept=".pdf,.txt,.docx,.png,.jpg,.jpeg"
            disabled={isBusy}
          />
          
          {file ? (
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-indigo-600" />
              <div className="text-left">
                <p className="font-medium text-slate-900">{file.name}</p>
                <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
              <button 
                type="button"
                disabled={isBusy}
                onClick={(e) => { e.stopPropagation(); handleRemoveFile(); }}
                className="ml-4 text-xs bg-white border border-slate-200 px-2 py-1 rounded hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors disabled:opacity-50"
              >
                Remove
              </button>
            </div>
          ) : (
            <>
              <Upload className="w-8 h-8 text-slate-400 mb-3" />
              <p className="text-sm font-medium text-slate-600">Click to upload Protocol or Synopsis</p>
              <p className="text-xs text-slate-400 mt-1">PDF, DOCX, TXT, or Images supported (Max 10MB)</p>
            </>
          )}
        </div>

        {/* Action Button */}
        <button
          type="submit"
          disabled={isBusy || (!text && !file)}
          className={`
            w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all transform active:scale-[0.99]
            ${isBusy || (!text && !file)
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-indigo-300'}
          `}
        >
          {isReading ? (
             <>
               <Loader2 className="w-6 h-6 animate-spin" />
               Processing File...
             </>
          ) : isLoading ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              Analyzing Protocol...
            </>
          ) : (
            <>
              Generate Schema
              <Wand2 className="w-5 h-5" />
            </>
          )}
        </button>

      </form>
    </div>
  );
};