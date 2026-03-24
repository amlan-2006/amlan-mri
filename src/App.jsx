import { useState } from 'react';
import Header from './Components/Header';
import MRIViewer from './Components/MRIViewer';
import GeminiChat from './Components/GeminiChat';


export default function App() {
  const [image, setImage] = useState(null);
  const [diagnosis, setDiagnosis] = useState("AWAITING_SCAN");
  const [isProcessing, setIsProcessing] = useState(false);

  // This function is triggered by MRIViewer when a result returns from HF
  const handleAnalysis = (imgUrl, resultText) => {
    setImage(imgUrl);
    setDiagnosis(resultText);
    setIsProcessing(false);
  };

  // Helper to determine the "Status" color
  const getStatusColor = () => {
    if (diagnosis.includes("ERROR")) return "text-red-500";
    if (diagnosis === "INITIALIZING_SCAN...") return "text-yellow-400 animate-pulse";
    if (diagnosis === "AWAITING_UPLOAD") return "text-gray-600";
    return "text-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.3)]";
  };

  return (
    <div className="flex h-screen bg-[#050505] text-white selection:bg-cyan-500/30 overflow-hidden">
      
      
      <div className="flex-1 flex flex-col">
        <Header />
        
        <main className="flex-1 flex p-6 gap-6 overflow-hidden relative">
          {/* Background Grid Decorative Layer */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] bg-[size:40px_40px]" />
          
          <div className="flex-[2] flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <div>
                <h2 className="text-[13px] font-mono text-cyan-500/50 uppercase tracking-[0.3em]">
                  MRI Scan Upload/Analysis
                </h2>
                <div className={`text-m font-mono mt-1 flex items-center gap-2 ${getStatusColor()}`}>
                  <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
                  {diagnosis}
                </div>
              </div>
              <div className="text-[11px] font-mono text-gray-600 uppercase">
                ResNet-50-V2 / Keras_v3
              </div>
            </div>

            <MRIViewer 
              image={image} 
              onUpload={handleAnalysis} 
              setLoading={setIsProcessing}
            />
          </div>

          <aside className="flex-1 flex flex-col max-w-sm gap-4">
            {/* CNN Quick Summary Card */}
            <div className="bg-[#0a0a0a] border border-white/5 p-4 rounded-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-[2px] h-full bg-cyan-500" />
              <h3 className="text-[12px] font-black text-gray-500 uppercase tracking-widest mb-2">Inference Logic</h3>
              <p className="text-[17px] font-Inter leading-relaxed text-gray-300">
                {diagnosis === "AWAITING_SCAN" 
                  ? "Standby. Upload MRI imagery to begin automated feature extraction."
                  : `Model identifies features consistent with: ${diagnosis}. Verify with clinical history.`}
              </p>
            </div>

            {/* Gemini Intelligence Panel */}
            <div className="flex-1 overflow-hidden">
              <GeminiChat cnnResult={diagnosis} hasImage={!!image} />
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}