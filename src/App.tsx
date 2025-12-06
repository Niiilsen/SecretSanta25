import React, { useState, useEffect } from 'react';
import './App.css';
import { initializeApp } from 'firebase/app';
import {
    getAuth,
    signInAnonymously,
    onAuthStateChanged,
} from 'firebase/auth';
import {
    getFirestore,
    doc,
    getDoc,
    setDoc,
    collection,
    getDocs,
    deleteDoc
} from 'firebase/firestore';

// --- Firebase Initialization ---
// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCrQJDoyg1vTTOvgYUpnThyHR91dO12PsE",
    authDomain: "secretsanta25-47c8c.firebaseapp.com",
    projectId: "secretsanta25-47c8c",
    storageBucket: "secretsanta25-47c8c.firebasestorage.app",
    messagingSenderId: "561196423120",
    appId: "1:561196423120:web:c5df9ac95e4d7db055cbd5"
};
console.log(firebaseConfig);

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'secret-santa-25';

// --- Types ---
interface GiftData {
    // Core Info
    targetName: string;
    passcode: string; // Storing code inside doc for easier listing

    // Section 1: General
    aboutMe: string;
    likes: string;
    dislikes: string;
    otherGeneral: string;

    // Section 2: Favorites
    favMovies: string;
    favSeries: string;
    favSnacks: string;
    favDrinks: string;
    favCandy: string;
    favOther: string;
}

interface ModalState {
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm?: () => void;
    confirmLabel?: string;
    isAlertOnly?: boolean;
}

// --- Icons (Inline SVGs to prevent dependency errors) ---
const Icons = {
    Snowflake: ({ className }: { className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 20-4-4"/><path d="m4 4 4 4"/><path d="m4 20 4-4"/><path d="m20 4-4 4"/></svg>
    ),
    Gift: ({ className }: { className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></svg>
    ),
    Lock: ({ className }: { className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
    ),
    User: ({ className }: { className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
    ),
    Heart: ({ className }: { className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
    ),
    Ban: ({ className }: { className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/></svg>
    ),
    Film: ({ className }: { className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M3 7.5h4"/><path d="M3 12h18"/><path d="M3 16.5h4"/><path d="M17 3v18"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/></svg>
    ),
    Tv: ({ className }: { className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="15" x="2" y="7" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/></svg>
    ),
    Cookie: ({ className }: { className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/><path d="M8.5 8.5v.01"/><path d="M16 15.5v.01"/><path d="M12 12v.01"/><path d="M11 17v.01"/><path d="M7 14v.01"/></svg>
    ),
    Coffee: ({ className }: { className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="6" y1="2" y2="4"/><line x1="10" x2="10" y1="2" y2="4"/><line x1="14" x2="14" y1="2" y2="4"/></svg>
    ),
    Candy: ({ className }: { className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m9 11-6 6v3h9l3-3"/><path d="m8 8-5 5"/><path d="m11 11-2 2"/><path d="m13 8 5-5"/><path d="m19 2-2 2 5 5"/><path d="m16 11 2-2"/><path d="m13 16 3-3"/></svg>
    ),
    More: ({ className }: { className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
    ),
    Check: ({ className }: { className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="20 6 9 17 4 12"/></svg>
    ),
    Trash: ({ className }: { className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
    ),
    Refresh: ({ className }: { className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>
    )
};


export default function SecretSantaApp() {
    const [user, setUser] = useState<any>(null);
    const [view, setView] = useState<'landing' | 'reveal' | 'admin' | 'admin-dashboard'>('landing');

    // User State
    const [passcode, setPasscode] = useState('');
    const [revealData, setRevealData] = useState<GiftData | null>(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Admin State
    const [adminPass, setAdminPass] = useState('');
    const [entries, setEntries] = useState<GiftData[]>([]);
    const [formData, setFormData] = useState<GiftData>({
        targetName: '',
        passcode: '',
        aboutMe: '',
        likes: '',
        dislikes: '',
        otherGeneral: '',
        favMovies: '',
        favSeries: '',
        favSnacks: '',
        favDrinks: '',
        favCandy: '',
        favOther: ''
    });
    const [saveStatus, setSaveStatus] = useState('');
    const [activeTab, setActiveTab] = useState<'form' | 'list'>('form');

    // Modal State
    const [modal, setModal] = useState<ModalState>({
        isOpen: false,
        title: '',
        message: '',
        isAlertOnly: false
    });

    // --- Auth & Setup ---
    useEffect(() => {
        const initAuth = async () => {
            // Simply sign in anonymously for local dev
            await signInAnonymously(auth);
        };
        initAuth();
        const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
        return () => unsubscribe();
    }, []);

    // --- Actions ---

    const closeModal = () => {
        setModal(prev => ({ ...prev, isOpen: false }));
    };

    const handleUserLookup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!passcode.trim() || !user) return;

        setLoading(true);
        setError('');

        try {
            const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'matches', `santa-matches-${passcode.trim()}`);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                setRevealData(docSnap.data() as GiftData);
                setView('reveal');
            } else {
                setError('Å nei! Den koden finnes ikke. Vennligst sjekk stavingen.');
            }
        } catch (err) {
            console.error(err);
            setError('En liten nisse spiste ledningen. Vennligst prøv igjen.');
        } finally {
            setLoading(false);
        }
    };

    const handleAdminLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (adminPass === 'hohoho') {
            setView('admin-dashboard');
            setError('');
            fetchEntries();
        } else {
            setError('Feil administratorpassord.');
        }
    };

    const fetchEntries = async () => {
        if (!user) return;
        try {
            const querySnapshot = await getDocs(collection(db, 'artifacts', appId, 'public', 'data', 'matches'));
            const loadedEntries: GiftData[] = [];
            querySnapshot.forEach((doc) => {
                if (doc.id.startsWith('santa-matches-')) {
                    loadedEntries.push(doc.data() as GiftData);
                }
            });
            setEntries(loadedEntries);
        } catch (err) {
            console.error("Error loading entries:", err);
        }
    };

    const handleSaveEntry = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !formData.passcode) return;

        setLoading(true);
        try {
            const docId = `santa-matches-${formData.passcode.trim()}`;
            const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'matches', docId);

            await setDoc(docRef, formData);

            setSaveStatus(`Lagret match for kode: ${formData.passcode}`);
            setFormData({
                targetName: '', passcode: '', aboutMe: '', likes: '', dislikes: '', otherGeneral: '',
                favMovies: '', favSeries: '', favSnacks: '', favDrinks: '', favCandy: '', favOther: ''
            });
            fetchEntries(); // Refresh list
            setTimeout(() => setSaveStatus(''), 3000);
        } catch (err) {
            console.error(err);
            setSaveStatus('Feil ved lagring av data.');
        } finally {
            setLoading(false);
        }
    };

    const initiateDelete = (code: string) => {
        setModal({
            isOpen: true,
            title: 'Slett oppføring?',
            message: `Er du sikker på at du vil slette oppføringen for kode "${code}"? Dette kan ikke angres.`,
            confirmLabel: 'Slett',
            onConfirm: () => executeDelete(code)
        });
    };

    const executeDelete = async (code: string) => {
        try {
            await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'matches', `santa-matches-${code}`));
            fetchEntries();
            closeModal();
        } catch(err) {
            console.error(err);
        }
    };

    const initiateSeed = () => {
        setModal({
            isOpen: true,
            title: 'Generere eksempeldata?',
            message: 'Dette vil legge til 3 eksempelbrukere (Michael, Dwight, Pam) i databasen. Du kan slette dem senere.',
            confirmLabel: 'Generer',
            onConfirm: executeSeed
        });
    };

    const executeSeed = async () => {
        closeModal(); // Close confirm modal
        setLoading(true);

        const sampleUsers: GiftData[] = [
            {
                targetName: "Michael Scott",
                passcode: "boss-001",
                aboutMe: "Regional Manager at Dunder Mifflin. World's Best Boss.",
                likes: "Jokes, Magic, Jeans",
                dislikes: "Toby, HR",
                otherGeneral: "I love inside jokes. I'd love to be a part of one someday.",
                favMovies: "Threat Level Midnight",
                favSeries: "The Office (UK version is worse)",
                favSnacks: "Pretzels with everything",
                favDrinks: "Orange Vodka",
                favCandy: "Anything except what Toby brings",
                favOther: "Dundies"
            },
            {
                targetName: "Dwight Schrute",
                passcode: "beet-farm",
                aboutMe: "Assistant to the Regional Manager. Beet Farmer.",
                likes: "Bears, Beets, Battlestar Galactica",
                dislikes: "Jim's pranks, Identity theft",
                otherGeneral: "Black belt in karate.",
                favMovies: "The Crow",
                favSeries: "Anything sci-fi",
                favSnacks: "Dried Beet Chips",
                favDrinks: "Beet Juice",
                favCandy: "Rock Candy",
                favOther: "Survival gear"
            },
            {
                targetName: "Pam Beesly",
                passcode: "art-school",
                aboutMe: "Receptionist turned Sales turned Office Administrator.",
                likes: "Art, Pranking Dwight",
                dislikes: "Roy",
                otherGeneral: "I won the Whitest Sneakers Award.",
                favMovies: "Legally Blonde",
                favSeries: "Survivor",
                favSnacks: "Mixed Berry Yogurt",
                favDrinks: "Tea (no sugar)",
                favCandy: "Jelly beans",
                favOther: "Watercolors"
            }
        ];

        try {
            for (const u of sampleUsers) {
                await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'matches', `santa-matches-${u.passcode}`), u);
            }
            await fetchEntries();

            setModal({
                isOpen: true,
                title: 'Suksess!',
                message: 'Eksempeldata lagt til! Prøv kodene: boss-001, beet-farm, art-school',
                isAlertOnly: true
            });
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    // --- Views ---

    if (!user) return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
            <div className="animate-pulse flex flex-col items-center">
                <Icons.Snowflake className="w-12 h-12 mb-4 text-cyan-300" />
                <p>Kobler til Nordpolens database...</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-900 via-slate-900 to-green-900 font-sans text-slate-100 selection:bg-red-500/30">

            {/* Decorative Background Elements */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-10 left-10 text-white/5 animate-spin-slow"><Icons.Snowflake className="w-32 h-32" /></div>
                <div className="absolute bottom-20 right-20 text-white/5 animate-bounce-slow"><Icons.Gift className="w-24 h-24" /></div>
            </div>

            <div className="relative max-w-4xl mx-auto p-4 md:p-6 pt-12">

                {/* Header */}
                <header className="text-center mb-12">
                    <div className="flex justify-center gap-2 mb-2">
                        <Icons.Snowflake className="text-cyan-300 w-6 h-6 animate-pulse" />
                        <Icons.Snowflake className="text-white w-6 h-6 animate-pulse delay-75" />
                        <Icons.Snowflake className="text-cyan-300 w-6 h-6 animate-pulse delay-150" />
                    </div>
                    <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-white to-green-400 tracking-tight drop-shadow-lg">
                        Secret Santa
                    </h1>
                    <p className="text-slate-400 mt-2 font-medium tracking-wide">OFFISIELL GAVEUTVEKSLING</p>
                </header>

                {/* --- LANDING VIEW --- */}
                {view === 'landing' && (
                    <div className="max-w-xl mx-auto bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6 text-center">Skriv inn din hemmelige kode</h2>

                        <form onSubmit={handleUserLookup} className="space-y-6">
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
                            <button
                                onClick={() => setView('admin')}
                                className="text-xs text-slate-500 hover:text-slate-300 underline transition-colors"
                            >
                                Arrangørinnlogging
                            </button>
                        </div>
                    </div>
                )}

                {/* --- REVEAL VIEW (COMPACT DESIGN) --- */}
                {view === 'reveal' && revealData && (
                    <div className="animate-in zoom-in-95 duration-500">
                        <div className="bg-white text-slate-900 rounded-3xl p-1 shadow-2xl overflow-hidden relative">

                            {/* Confetti-ish background inside card */}
                            <div className="absolute top-0 left-0 w-full h-2 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#ef4444_10px,#ef4444_20px)]"></div>

                            <div className="p-6 md:p-8 max-h-[85vh] overflow-y-auto custom-scrollbar">

                                {/* Compact Header */}
                                <div className="text-center mb-6 border-b border-slate-100 pb-6">
                                    <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 text-green-600 rounded-full mb-3 shadow-sm">
                                        <Icons.Gift className="w-6 h-6" />
                                    </div>
                                    <h2 className="text-xs text-slate-400 uppercase tracking-widest font-bold">Du skal kjøpe gave til</h2>
                                    <h3 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight mt-1">{revealData.targetName}</h3>
                                </div>

                                {/* Main Content Grid */}
                                <div className="space-y-6">

                                    {/* Hero Section: About Me */}
                                    {revealData.aboutMe && (
                                        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 shadow-sm">
                                            <h3 className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-2">
                                                <Icons.User className="w-4 h-4" /> Om meg
                                            </h3>
                                            <p className="text-slate-700 text-base leading-relaxed">{revealData.aboutMe}</p>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        {/* Left Column: Preferences */}
                                        <div className="space-y-4">
                                            <div className="bg-red-50/50 rounded-xl p-5 border border-red-100 h-full">
                                                <h3 className="text-xs font-bold text-red-800 uppercase mb-4 flex items-center gap-2">
                                                    <Icons.Heart className="w-4 h-4" /> Preferanser
                                                </h3>
                                                <div className="space-y-4">
                                                    <CompactInfoItem label="Liker" value={revealData.likes} icon={<Icons.Check className="text-green-500 w-4 h-4" />} />
                                                    <CompactInfoItem label="Liker IKKE" value={revealData.dislikes} icon={<Icons.Ban className="text-red-500 w-4 h-4" />} />
                                                    <CompactInfoItem label="Annet" value={revealData.otherGeneral} icon={<Icons.More className="text-blue-500 w-4 h-4" />} />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right Column: Favorites Grid */}
                                        <div className="bg-blue-50/50 rounded-xl p-5 border border-blue-100">
                                            <h3 className="text-xs font-bold text-blue-800 uppercase mb-4 flex items-center gap-2">
                                                <Icons.Gift className="w-4 h-4" /> Favoritter
                                            </h3>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <MiniCard label="Filmer" value={revealData.favMovies} icon={<Icons.Film className="w-3 h-3"/>} />
                                                <MiniCard label="Serier" value={revealData.favSeries} icon={<Icons.Tv className="w-3 h-3"/>} />
                                                <MiniCard label="Snacks" value={revealData.favSnacks} icon={<Icons.Cookie className="w-3 h-3"/>} />
                                                <MiniCard label="Drikke" value={revealData.favDrinks} icon={<Icons.Coffee className="w-3 h-3"/>} />
                                                <MiniCard label="Julegodt" value={revealData.favCandy} icon={<Icons.Candy className="w-3 h-3"/>} />
                                                <MiniCard label="Annet" value={revealData.favOther} icon={<Icons.More className="w-3 h-3"/>} />
                                            </div>
                                        </div>
                                    </div>

                                </div>

                                <div className="mt-8 text-center">
                                    <button
                                        onClick={() => {
                                            setView('landing');
                                            setPasscode('');
                                            setRevealData(null);
                                        }}
                                        className="bg-slate-800 hover:bg-slate-700 text-white py-3 px-8 rounded-full font-bold transition-colors inline-flex items-center gap-2 text-sm shadow-lg shadow-slate-200"
                                    >
                                        Lukk og Lås <Icons.Lock className="w-4 h-4" />
                                    </button>
                                    <p className="text-xs text-slate-400 mt-2">Husk å lukke vinduet for å holde hemmeligheten trygg!</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* --- ADMIN LOGIN --- */}
                {view === 'admin' && (
                    <div className="bg-slate-800 border border-slate-700 rounded-3xl p-8 shadow-2xl max-w-md mx-auto">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <Icons.Lock className="text-red-400 w-5 h-5" /> Arrangørtilgang
                        </h2>
                        <form onSubmit={handleAdminLogin} className="space-y-4">
                            <input
                                type="password"
                                placeholder="Skriv passord (standard: hohoho)"
                                value={adminPass}
                                onChange={(e) => setAdminPass(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 outline-none focus:border-red-400"
                            />
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setView('landing')}
                                    className="flex-1 bg-slate-700 hover:bg-slate-600 py-3 rounded-lg transition-colors"
                                >
                                    Avbryt
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-red-600 hover:bg-red-500 py-3 rounded-lg font-bold transition-colors"
                                >
                                    Gå videre
                                </button>
                            </div>
                        </form>
                        {error && <p className="text-red-400 mt-4 text-sm text-center">{error}</p>}
                    </div>
                )}

                {/* --- ADMIN DASHBOARD --- */}
                {view === 'admin-dashboard' && (
                    <div className="bg-white text-slate-800 rounded-3xl shadow-2xl overflow-hidden min-h-[600px] flex flex-col">
                        <div className="bg-slate-100 p-4 border-b border-slate-200 flex justify-between items-center sticky top-0 z-10">
                            <div className="flex gap-4">
                                <button
                                    onClick={() => setActiveTab('form')}
                                    className={`px-4 py-2 rounded-lg font-bold text-sm ${activeTab === 'form' ? 'bg-white shadow text-red-600' : 'text-slate-500 hover:text-slate-800'}`}
                                >
                                    + Legg til ny
                                </button>
                                <button
                                    onClick={() => setActiveTab('list')}
                                    className={`px-4 py-2 rounded-lg font-bold text-sm ${activeTab === 'list' ? 'bg-white shadow text-red-600' : 'text-slate-500 hover:text-slate-800'}`}
                                >
                                    Se alle ({entries.length})
                                </button>
                            </div>
                            <button onClick={() => setView('landing')} className="text-sm text-red-600 hover:underline">
                                Avslutt
                            </button>
                        </div>

                        <div className="p-6 md:p-8 flex-1 overflow-y-auto">

                            {activeTab === 'form' && (
                                <div className="max-w-3xl mx-auto">
                                    <div className="flex justify-between items-center mb-6">
                                        <h2 className="font-bold text-xl">Registrer deltaker</h2>
                                        <button onClick={initiateSeed} className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 transition-colors">
                                            Generer testdata
                                        </button>
                                    </div>

                                    <form onSubmit={handleSaveEntry} className="space-y-8">
                                        {/* Core Info */}
                                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                            <h3 className="text-sm font-bold uppercase text-slate-400 mb-4">Innlogging</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-1">
                                                    <label className="text-xs font-bold text-slate-600">Hemmelig kode</label>
                                                    <input required value={formData.passcode} onChange={e => setFormData({...formData, passcode: e.target.value})} className="w-full border rounded p-2" placeholder="f.eks. alv-99" />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-xs font-bold text-slate-600">Navn på person</label>
                                                    <input required value={formData.targetName} onChange={e => setFormData({...formData, targetName: e.target.value})} className="w-full border rounded p-2" placeholder="f.eks. Ola Nordmann" />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Section 1 */}
                                        <div className="space-y-4">
                                            <h3 className="text-sm font-bold uppercase text-slate-400 border-b pb-2">1. Personlige detaljer</h3>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-600">Om meg / hva jeg liker</label>
                                                <textarea value={formData.aboutMe} onChange={e => setFormData({...formData, aboutMe: e.target.value})} className="w-full border rounded p-2 h-20" />
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <label className="text-xs font-bold text-slate-600">Jeg liker ting som er</label>
                                                    <input value={formData.likes} onChange={e => setFormData({...formData, likes: e.target.value})} className="w-full border rounded p-2" />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs font-bold text-slate-600">Ting jeg IKKE liker</label>
                                                    <input value={formData.dislikes} onChange={e => setFormData({...formData, dislikes: e.target.value})} className="w-full border rounded p-2" />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-600">Annet</label>
                                                <input value={formData.otherGeneral} onChange={e => setFormData({...formData, otherGeneral: e.target.value})} className="w-full border rounded p-2" />
                                            </div>
                                        </div>

                                        {/* Section 2 */}
                                        <div className="space-y-4">
                                            <h3 className="text-sm font-bold uppercase text-slate-400 border-b pb-2">2. Favoritter</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <InputGroup label="Filmer" val={formData.favMovies} setter={v => setFormData({...formData, favMovies: v})} />
                                                <InputGroup label="Serier" val={formData.favSeries} setter={v => setFormData({...formData, favSeries: v})} />
                                                <InputGroup label="Snacks" val={formData.favSnacks} setter={v => setFormData({...formData, favSnacks: v})} />
                                                <InputGroup label="Drikke" val={formData.favDrinks} setter={v => setFormData({...formData, favDrinks: v})} />
                                                <InputGroup label="Julegodt" val={formData.favCandy} setter={v => setFormData({...formData, favCandy: v})} />
                                                <InputGroup label="Andre favoritter" val={formData.favOther} setter={v => setFormData({...formData, favOther: v})} />
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl shadow-lg flex items-center justify-center gap-2"
                                        >
                                            {loading ? 'Lagrer...' : <><Icons.Check className="w-5 h-5" /> Lagre i databasen</>}
                                        </button>

                                        {saveStatus && (
                                            <div className="p-3 bg-green-100 text-green-700 rounded-lg text-center">{saveStatus}</div>
                                        )}
                                    </form>
                                </div>
                            )}

                            {activeTab === 'list' && (
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <h2 className="font-bold text-xl">Databaseoversikt</h2>
                                        <button onClick={fetchEntries} className="text-slate-500 hover:text-slate-800"><Icons.Refresh className="w-5 h-5"/></button>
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
                                                            <button
                                                                onClick={() => initiateDelete(entry.passcode)}
                                                                className="text-red-400 hover:text-red-600 p-2 rounded hover:bg-red-50"
                                                            >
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
                )}

                {/* --- GLOBAL MODAL --- */}
                {modal.isOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="bg-white text-slate-800 rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-in zoom-in-95 duration-200">
                            <h3 className="text-xl font-bold mb-2">{modal.title}</h3>
                            <p className="text-slate-600 mb-6">{modal.message}</p>

                            <div className="flex gap-3 justify-end">
                                {!modal.isAlertOnly && (
                                    <button
                                        onClick={closeModal}
                                        className="px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-lg font-medium transition-colors"
                                    >
                                        Avbryt
                                    </button>
                                )}
                                <button
                                    onClick={modal.isAlertOnly ? closeModal : modal.onConfirm}
                                    className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold shadow-lg shadow-red-200 transition-colors"
                                >
                                    {modal.isAlertOnly ? 'Lukk' : (modal.confirmLabel || 'Bekreft')}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}

// --- Helper Components for Compact Design ---

function CompactInfoItem({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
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

function MiniCard({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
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

function InputGroup({label, val, setter}: {label: string, val: string, setter: (v: string) => void}) {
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