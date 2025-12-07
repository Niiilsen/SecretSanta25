import React from 'react';

export default function CompactInfoItem({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  if (!value) return null;
  return (
    <div className="bg-white/60 rounded-lg p-3">
      <div className="flex items-center gap-2 mb-1 text-[10px] font-bold uppercase text-slate-500 tracking-wider">
        {icon} {label}
      </div>
      <div className="text-slate-800 font-medium text-sm">{value}</div>
    </div>
  );
}

