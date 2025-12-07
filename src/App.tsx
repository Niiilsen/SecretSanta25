import React, { useState, useEffect } from 'react';
import './App.css';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, collection, getDocs, deleteDoc } from 'firebase/firestore';
import Icons from './components/Icons';
import LandingView from './components/LandingView';
import RevealView from './components/RevealView';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import Modal from './components/Modal';
import type { GiftData, ModalState } from './components/types';

// --- Firebase Initialization ---
const firebaseConfig = {
    apiKey: "AIzaSyCrQJDoyg1vTTOvgYUpnThyHR91dO12PsE",
    authDomain: "secretsanta25-47c8c.firebaseapp.com",
    projectId: "secretsanta25-47c8c",
    storageBucket: "secretsanta25-47c8c.firebasestorage.app",
    messagingSenderId: "561196423120",
    appId: "1:561196423120:web:c5df9ac95e4d7db055cbd5"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'secret-santa-25';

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
                    <LandingView passcode={passcode} setPasscode={setPasscode} loading={loading} error={error} onSubmit={handleUserLookup} goAdmin={() => setView('admin')} />
                )}

                {/* --- REVEAL VIEW (COMPACT DESIGN) --- */}
                {view === 'reveal' && revealData && (
                    <RevealView data={revealData} onClose={() => { setView('landing'); setPasscode(''); setRevealData(null); }} />
                )}

                {/* --- ADMIN LOGIN --- */}
                {view === 'admin' && (
                    <AdminLogin adminPass={adminPass} setAdminPass={setAdminPass} error={error} onSubmit={handleAdminLogin} onCancel={() => setView('landing')} />
                )}

                {/* --- ADMIN DASHBOARD --- */}
                {view === 'admin-dashboard' && (
                    <AdminDashboard
                        entries={entries}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                        formData={formData}
                        setFormData={setFormData}
                        loading={loading}
                        saveStatus={saveStatus}
                        onSeed={initiateSeed}
                        onSave={handleSaveEntry}
                        onRefresh={fetchEntries}
                        onExit={() => setView('landing')}
                        onDelete={initiateDelete}
                    />
                )}

                {/* --- GLOBAL MODAL --- */}
                {modal.isOpen && (
                    <Modal modal={modal} onCancel={closeModal} onConfirm={modal.isAlertOnly ? closeModal : (modal.onConfirm || closeModal)} />
                )}
            </div>
        </div>
    );
}