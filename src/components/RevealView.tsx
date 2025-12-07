import Icons from './Icons';
import CompactInfoItem from './CompactInfoItem';
import MiniCard from './MiniCard';
import type { GiftData } from './types';

export default function RevealView({ data, onClose }: { data: GiftData; onClose: () => void }) {
  return (
    <div className="animate-in zoom-in-95 duration-500">
      <div className="bg-white text-slate-900 rounded-3xl p-1 shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-2 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#ef4444_10px,#ef4444_20px)]"></div>
        <div className="p-6 md:p-8 max-h-[85vh] overflow-y-auto custom-scrollbar">
          <div className="text-center mb-6 border-b border-slate-100 pb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 text-green-600 rounded-full mb-3 shadow-sm">
              <Icons.Gift className="w-6 h-6" />
            </div>
            <h2 className="text-xs text-slate-400 uppercase tracking-widest font-bold">Du skal kjøpe gave til</h2>
            <h3 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight mt-1">{data.targetName}</h3>
          </div>
          <div className="space-y-6">
            {data.aboutMe && (
              <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 shadow-sm">
                <h3 className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-2">
                  <Icons.User className="w-4 h-4" /> Om meg
                </h3>
                <p className="text-slate-700 text-base leading-relaxed">{data.aboutMe}</p>
              </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="bg-red-50/50 rounded-xl p-5 border border-red-100 h-full">
                  <h3 className="text-xs font-bold text-red-800 uppercase mb-4 flex items-center gap-2">
                    <Icons.Heart className="w-4 h-4" /> Preferanser
                  </h3>
                  <div className="space-y-4">
                    <CompactInfoItem label="Liker" value={data.likes} icon={<Icons.Check className="text-green-500 w-4 h-4" />} />
                    <CompactInfoItem label="Liker IKKE" value={data.dislikes} icon={<Icons.Ban className="text-red-500 w-4 h-4" />} />
                    <CompactInfoItem label="Annet" value={data.otherGeneral} icon={<Icons.More className="text-blue-500 w-4 h-4" />} />
                  </div>
                </div>
              </div>
              <div className="bg-blue-50/50 rounded-xl p-5 border border-blue-100">
                <h3 className="text-xs font-bold text-blue-800 uppercase mb-4 flex items-center gap-2">
                  <Icons.Gift className="w-4 h-4" /> Favoritter
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <MiniCard label="Filmer" value={data.favMovies} icon={<Icons.Film className="w-3 h-3"/>} />
                  <MiniCard label="Serier" value={data.favSeries} icon={<Icons.Tv className="w-3 h-3"/>} />
                  <MiniCard label="Snacks" value={data.favSnacks} icon={<Icons.Cookie className="w-3 h-3"/>} />
                  <MiniCard label="Drikke" value={data.favDrinks} icon={<Icons.Coffee className="w-3 h-3"/>} />
                  <MiniCard label="Julegodt" value={data.favCandy} icon={<Icons.Candy className="w-3 h-3"/>} />
                  <MiniCard label="Annet" value={data.favOther} icon={<Icons.More className="w-3 h-3"/>} />
                </div>
              </div>
            </div>
          </div>
          <div className="mt-8 text-center">
            <button onClick={onClose} className="bg-slate-800 hover:bg-slate-700 text-white py-3 px-8 rounded-full font-bold transition-colors inline-flex items-center gap-2 text-sm shadow-lg shadow-slate-200">
              Lukk og Lås <Icons.Lock className="w-4 h-4" />
            </button>
            <p className="text-xs text-slate-400 mt-2">Husk å lukke vinduet for å holde hemmeligheten trygg!</p>
          </div>
        </div>
      </div>
    </div>
  );
}

