import React, { useState } from 'react';
import { Upload, Maximize2, Crosshair, Loader2 } from 'lucide-react';
import { Client } from "@gradio/client";

export default function MRIViewer({ image, onUpload }) {
  const [loading, setLoading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // 1. Show the image locally immediately for UI responsiveness
    const localUrl = URL.createObjectURL(file);
    onUpload(localUrl, "INITIALIZING_SCAN...");
    setLoading(true);

    try {
      // 2. Connect to your Hugging Face Space
      // REPLACE THE STRING BELOW WITH YOUR ACTUAL SPACE ID
      const app = await Client.connect("amlan06/amlan-mri");
      
      // 3. Request prediction
      // The '/predict' endpoint matches the function in your app.py
      const result = await app.predict("/predict", { 
        img: file 
      });

      // 4. Parse the Gradio output
      // Gradio Label components usually return an object with 'confidences'
      if (result.data && result.data[0]) {
        const topResult = result.data[0].confidences[0];
        const diagnosisString = `${topResult.label.toUpperCase()} (${(topResult.confidence * 100).toFixed(2)}%)`;
        
        // Send the result back to App.jsx
        onUpload(localUrl, diagnosisString);
      }
    } catch (error) {
      console.error("Neural Engine Error:", error);
      onUpload(localUrl, "ERROR: INFERENCE_FAILED");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 bg-black relative flex flex-col items-center justify-center border border-white/5 overflow-hidden group">
      {/* Decorative HUD Corners */}
      <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-cyan-500/30" />
      <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-cyan-500/30" />

      {!image ? (
        <label className="flex flex-col items-center gap-4 cursor-pointer group">
          <div className="w-16 h-16 rounded-full border-2 border-dashed border-white/10 flex items-center justify-center group-hover:border-cyan-500/50 transition-all">
            <Upload className="text-gray-600 group-hover:text-cyan-400" />
          </div>
          <p className="text-[10px] font-mono text-gray-500 tracking-[0.2em] uppercase">Initialize Scan Upload</p>
          <input type="file" className="hidden" onChange={handleFile} accept="image/*" />
        </label>
      ) : (
        <div className="relative w-full h-full flex items-center justify-center p-4">
          {/* Scanning Animation - Only shows when loading */}
          {loading && (
            <div className="absolute inset-0 pointer-events-none z-10">
              <div className="w-full h-[2px] bg-cyan-400/60 shadow-[0_0_20px_rgba(34,211,238,0.8)] animate-scan" />
              <div className="absolute inset-0 bg-cyan-500/5 animate-pulse" />
            </div>
          )}

          <img 
            src={image} 
            alt="MRI Scan" 
            className={`max-h-full max-w-full object-contain transition-opacity duration-500 ${loading ? 'opacity-40' : 'opacity-90'}`} 
          />
          
          <div className="absolute top-6 right-6 flex gap-3">
             {loading ? (
               <div className="flex items-center gap-2 bg-black/80 border border-cyan-500/50 px-3 py-1">
                 <Loader2 size={14} className="text-cyan-400 animate-spin" />
                 <span className="text-[10px] font-mono text-cyan-400 uppercase">Processing...</span>
               </div>
             ) : (
               <>
               </>
             )}
          </div>
        </div>
      )}
    </div>
  );
}