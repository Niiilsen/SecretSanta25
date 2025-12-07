import React from 'react';

export default function MiniCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  if (!value) return null;
  return (
    <div className="bg-white/60 rounded-lg p-3 flex flex-col justify-center h-full">
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-slate-500 mb-1 tracking-wider">
        {icon} {label}
      </div>
      <div className="text-slate-800 text-sm font-medium leading-tight">{value}</div>
    </div>
  );
}

