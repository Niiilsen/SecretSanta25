import React from 'react';
import Icons from './Icons';
import InputGroup from './InputGroup';
import type { GiftData } from './types';

export default function AdminDashboard({
  entries,
  activeTab,
  setActiveTab,
  formData,
  setFormData,
  loading,
  saveStatus,
  onSeed,
  onSave,
  onRefresh,
  onExit,
  onDelete
}: {
  entries: GiftData[];
  activeTab: 'form' | 'list';
  setActiveTab: (t: 'form' | 'list') => void;
  formData: GiftData;
  setFormData: (d: GiftData) => void;
  loading: boolean;
  saveStatus: string;
  onSeed: () => void;
  onSave: (e: React.FormEvent) => void;
  onRefresh: () => void;
  onExit: () => void;
  onDelete: (code: string) => void;
}) {
  return (
    <div className="bg-white text-slate-800 rounded-3xl shadow-2xl overflow-hidden min-h-[600px] flex flex-col">
      <div className="bg-slate-100 p-4 border-b border-slate-200 flex justify-between items-center sticky top-0 z-10">
        <div className="flex gap-4">
          <button onClick={() => setActiveTab('form')} className={`px-4 py-2 rounded-lg font-bold text-sm ${activeTab === 'form' ? 'bg-white shadow text-red-600' : 'text-slate-500 hover:text-slate-800'}`}>
            + Legg til ny
          </button>
          <button onClick={() => setActiveTab('list')} className={`px-4 py-2 rounded-lg font-bold text-sm ${activeTab === 'list' ? 'bg-white shadow text-red-600' : 'text-slate-500 hover:text-slate-800'}`}>
            Se alle ({entries.length})
          </button>
        </div>
        <button onClick={onExit} className="text-sm text-red-600 hover:underline">
          Avslutt
        </button>
      </div>
      <div className="p-6 md:p-8 flex-1 overflow-y-auto">
        {activeTab === 'form' && (
          <div className="max-w-3xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-bold text-xl">Registrer deltaker</h2>
              <button onClick={onSeed} className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 transition-colors">
                Generer testdata
              </button>
            </div>
            <form onSubmit={onSave} className="space-y-8">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h3 className="text-sm font-bold uppercase text-slate-400 mb-4">Innlogging</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">Hemmelig kode</label>
                    <input required value={formData.passcode} onChange={(e) => setFormData({ ...formData, passcode: e.target.value })} className="w-full border rounded p-2" placeholder="f.eks. alv-99" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">Navn på person</label>
                    <input required value={formData.targetName} onChange={(e) => setFormData({ ...formData, targetName: e.target.value })} className="w-full border rounded p-2" placeholder="f.eks. Ola Nordmann" />
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase text-slate-400 border-b pb-2">1. Personlige detaljer</h3>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600">Om meg / hva jeg liker</label>
                  <textarea value={formData.aboutMe} onChange={(e) => setFormData({ ...formData, aboutMe: e.target.value })} className="w-full border rounded p-2 h-20" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600">Jeg liker ting som er</label>
                    <input value={formData.likes} onChange={(e) => setFormData({ ...formData, likes: e.target.value })} className="w-full border rounded p-2" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600">Ting jeg IKKE liker</label>
                    <input value={formData.dislikes} onChange={(e) => setFormData({ ...formData, dislikes: e.target.value })} className="w-full border rounded p-2" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600">Annet</label>
                  <input value={formData.otherGeneral} onChange={(e) => setFormData({ ...formData, otherGeneral: e.target.value })} className="w-full border rounded p-2" />
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase text-slate-400 border-b pb-2">2. Favoritter</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputGroup label="Filmer" val={formData.favMovies} setter={(v) => setFormData({ ...formData, favMovies: v })} />
                  <InputGroup label="Serier" val={formData.favSeries} setter={(v) => setFormData({ ...formData, favSeries: v })} />
                  <InputGroup label="Snacks" val={formData.favSnacks} setter={(v) => setFormData({ ...formData, favSnacks: v })} />
                  <InputGroup label="Drikke" val={formData.favDrinks} setter={(v) => setFormData({ ...formData, favDrinks: v })} />
                  <InputGroup label="Julegodt" val={formData.favCandy} setter={(v) => setFormData({ ...formData, favCandy: v })} />
                  <InputGroup label="Andre favoritter" val={formData.favOther} setter={(v) => setFormData({ ...formData, favOther: v })} />
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl shadow-lg flex items-center justify-center gap-2">
                {loading ? 'Lagrer...' : <><Icons.Check className="w-5 h-5" /> Lagre i databasen</>}
              </button>
              {saveStatus && <div className="p-3 bg-green-100 text-green-700 rounded-lg text-center">{saveStatus}</div>}
            </form>
          </div>
        )}
        {activeTab === 'list' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-xl">Databaseoversikt</h2>
              <button onClick={onRefresh} className="text-slate-500 hover:text-slate-800"><Icons.Refresh className="w-5 h-5"/></button>
            </div>
            {entries.length === 0 ? (
              <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-xl">
                <p>Ingen oppføringer funnet.</p>
                <button onClick={() => setActiveTab('form')} className="text-blue-500 underline mt-2">Opprett en?</button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200">
                      <th className="p-3 font-bold text-slate-600">Kode</th>
                      <th className="p-3 font-bold text-slate-600">Person</th>
                      <th className="p-3 font-bold text-slate-600">Handling</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((entry) => (
                      <tr key={entry.passcode} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="p-3 font-mono text-blue-600">{entry.passcode}</td>
                        <td className="p-3 font-medium">{entry.targetName}</td>
                        <td className="p-3">
                          <button onClick={() => onDelete(entry.passcode)} className="text-red-400 hover:text-red-600 p-2 rounded hover:bg-red-50">
                            <Icons.Trash className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

