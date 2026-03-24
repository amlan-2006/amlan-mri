console.log("Key Check:", import.meta.env.VITE_GEMINI_API_KEY ? "DETECTED" : "NOT_FOUND");
import React, { useState, useEffect, useRef } from 'react';
import Markdown from 'react-markdown';
import { Send, Sparkles, Loader2 } from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";
export default function GeminiChat({ cnnResult, hasImage }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  // Initialize Gemini
  const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

  // Auto-scroll to bottom of chat
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = input;
    setInput("");
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsTyping(true);

    try {
      // THE SYSTEM CONTEXT: This tells Gemini it's a doctor and what the CNN found
      const prompt = `
  CNN Finding: ${cnnResult}
  User Query: ${userMessage}
  
  Constraint: Be extremely concise. Use a "Medical Report" style.
  Structure: 
  1. **Diagnosis Overview**: 1-2 sentences max.
  2. **Clinical Path**: 2-3 bullet points for next steps, no need to provide management strategy.
  3. **Query**: Provide the result of whether it is dangerous or not.
  4. **Disclaimer**: Short 1-sentence warning.
  
  Style: Use bolding for key medical terms. No long paragraphs.
`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      setMessages(prev => [...prev, { role: 'ai', text: text }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', text: "SYSTEM_ERROR: Connection to Neural Link severed." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a0a] border border-white/5 rounded-sm overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-cyan-500/5">
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-cyan-400" />
          <span className="text-[20px] font-bold uppercase tracking-[0.05em] text-cyan-400">AI Analysis</span>
        </div>
        {hasImage && <span className="text-[9px] bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full animate-pulse">Data Synced</span>}
      </div>
      
      {/* Chat History */}
      <div className="flex-1 p-4 overflow-y-auto font-mono text-[15px] space-y-3 custom-scrollbar">
        {messages.length === 0 && (
          <div className="p-3 bg-white/5 border-l-2 border-cyan-500 text-gray-400 italic">
            {hasImage ? "Scan data received. Ask me about it." : "Waiting for scan data to initiate diagnostic sequence..."}
          </div>
        )}
        
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {/* Find this section in your messages.map */}
<div className={`max-w-[85%] p-3 ${msg.role === 'user' ? 'bg-cyan-900/20 border-cyan-500/30' : 'bg-white/5 border-white/10 text-gray-300'}`}>
  <span className="block text-[8px] uppercase text-gray-500 mb-5">
    
  </span>
  
  {/* NEW: This part handles the formatting */}
  <div className="prose prose-invert prose-xs max-w-none font-mono leading-relaxed">
    <Markdown>{msg.text}</Markdown>
  </div>
</div>
          </div>
        ))}
        {isTyping && (
          <div className="flex items-center gap-2 text-cyan-500/50 italic">
            <Loader2 size={12} className="animate-spin" /> Processing Response...
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input Field */}
      <form onSubmit={handleSend} className="p-5 bg-black border-t border-white/5">
        <div className="relative">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={hasImage ? "Ask AI about it..." : "Upload scan to begin..."}
            disabled={!hasImage || isTyping}
            className="w-full bg-[#0d0d0d] border border-white/10 p-3 pr-12 text-sm font-mono text-white focus:border-cyan-500/50 outline-none transition-all disabled:opacity-30"
          />
          <button 
            type="submit"
            disabled={!hasImage || isTyping}
            className="absolute right-2 top-2 p-1.5 text-cyan-400 hover:text-white transition-colors disabled:text-gray-700"
          >
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}