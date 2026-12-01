import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function Toast({ message }) {
  if (!message) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 pointer-events-none flex items-center gap-2.5 bg-[#18181b] text-zinc-100 font-medium px-3.5 py-2.5 rounded-xl border border-white/[0.12] shadow-[0_12px_32px_rgba(0,0,0,0.6)] animate-fade-in">
      <CheckCircle2 className="w-4 h-4 text-[#e5b85b] shrink-0" />
      <span className="text-xs">{message}</span>
    </div>
  );
}
