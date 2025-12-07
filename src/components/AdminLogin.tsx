import React from 'react';
import Icons from './Icons';

export default function AdminLogin({ adminPass, setAdminPass, error, onSubmit, onCancel }: {
  adminPass: string;
  setAdminPass: (v: string) => void;
  error: string;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-3xl p-8 shadow-2xl max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <Icons.Lock className="text-red-400 w-5 h-5" /> Arrangørtilgang
      </h2>
      <form onSubmit={onSubmit} className="space-y-4">
        <input
          type="password"
          placeholder="Skriv passord"
          value={adminPass}
          onChange={(e) => setAdminPass(e.target.value)}
          className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 outline-none focus:border-red-400"
        />
        <div className="flex gap-3">
          <button type="button" onClick={onCancel} className="flex-1 bg-slate-700 hover:bg-slate-600 py-3 rounded-lg transition-colors">
            Avbryt
          </button>
          <button type="submit" className="flex-1 bg-red-600 hover:bg-red-500 py-3 rounded-lg font-bold transition-colors">
            Gå videre
          </button>
        </div>
      </form>
      {error && <p className="text-red-400 mt-4 text-sm text-center">{error}</p>}
    </div>
  );
}

