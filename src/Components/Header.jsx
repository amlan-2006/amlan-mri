import {Brain, Activity } from 'lucide-react';

export default function Header() {
  return (
    <header className="h-16 bg-[#0a0a0a] border-b border-white/5 px-6 flex items-center justify-between z-50">
      <div className="flex items-center gap-4">
        <div className="p-2 bg-cyan-500/10 rounded-lg">
          <Brain className="text-cyan-400" size={20} />
        </div>
        <span className="text-xl font-black text-white tracking-tighter uppercase">
          MRI <span className="text-cyan-400">Analysis</span>
        </span>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full">
          <Activity size={14} className="text-emerald-400" />
          <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest">Neural Link: Active</span>
        </div>
        </div>
    </header>
  );
}