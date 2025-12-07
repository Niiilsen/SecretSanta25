export default function InputGroup({ label, val, setter }: { label: string; val: string; setter: (v: string) => void }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-bold text-slate-600">{label}</label>
      <input
        value={val}
        onChange={(e) => setter(e.target.value)}
        className="w-full bg-white border border-slate-300 rounded-lg p-2 outline-none focus:border-blue-500"
      />
    </div>
  );
}

