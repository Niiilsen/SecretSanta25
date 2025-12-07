import React from 'react';
import Icons from './Icons';

export default function LandingView({ passcode, setPasscode, loading, error, onSubmit, goAdmin }: {
  passcode: string;
  setPasscode: (v: string) => void;
  loading: boolean;
  error: string;
  onSubmit: (e: React.FormEvent) => void;
  goAdmin: () => void;
}) {
  return (
    <div className="max-w-xl mx-auto bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">
      <h2 className="text-2xl font-bold mb-6 text-center">Skriv inn din hemmelige kode</h2>
      <form onSubmit={onSubmit} className="space-y-6">
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            <Icons.Lock className="w-5 h-5" />
          </div>
          <input
            type="text"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="f.eks. sjef-001"
            className="w-full bg-slate-800/50 border border-slate-600 focus:border-red-400 focus:ring-2 focus:ring-red-400/50 rounded-xl py-4 pl-12 pr-4 text-lg placeholder:text-slate-500 transition-all outline-none"
          />
        </div>
        <button
          disabled={loading}
          className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-red-900/50 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? <span className="animate-spin">❄️</span> : <><Icons.Gift className="w-5 h-5" /> Avslør min match</>}
        </button>
      </form>
      {error && (
        <div className="mt-6 p-4 bg-red-500/20 border border-red-500/50 rounded-xl flex items-center gap-3 text-red-200 animate-in fade-in slide-in-from-top-2">
          <p>{error}</p>
        </div>
      )}
      <div className="mt-12 text-center">
        <button onClick={goAdmin} className="text-xs text-slate-500 hover:text-slate-300 underline transition-colors">
          Arrangørinnlogging
        </button>
      </div>
    </div>
  );
}

