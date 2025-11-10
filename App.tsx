
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { Page, ScanResult } from './types';
import { getSecurityTip } from './services/geminiService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// --- Icon Components ---

const HomeIcon = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
);
const HistoryIcon = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
);
const SettingsIcon = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
);
const LightbulbIcon = ({ className }: { className?: string }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.311a7.5 7.5 0 0 1-7.5 0c-1.421-.612-2.5-1.73-2.5-3.111v-1.5a2.25 2.25 0 0 1 2.25-2.25h10.5a2.25 2.25 0 0 1 2.25 2.25v1.5c0 1.381-1.079 2.5-2.5 3.111ZM12 6.75a2.25 2.25 0 1 1 0 4.5 2.25 2.25 0 0 1 0-4.5Z" /></svg>
);

const ShieldCheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.944a11.955 11.955 0 019-2.606 11.955 11.955 0 019 2.606 12.02 12.02 0 00-2.382-9.008z" /></svg>
);
const ShieldAlertIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.618 5.984A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.944a11.955 11.955 0 019-2.606 11.955 11.955 0 019 2.606 12.02 12.02 0 00-2.382-9.008zM12 9v4m0 4h.01" /></svg>
);

// --- UI Components ---

const SplashScreen = () => (
    <div className="flex flex-col items-center justify-center h-screen w-screen bg-black bg-grid text-cyan-300 overflow-hidden">
        <div className="relative flex items-center justify-center text-6xl md:text-8xl font-black font-orbitron animate-pulse">
            <span className="text-green-400 mr-2 text-7xl md:text-9xl">🔰</span>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-cyan-400">QR Shield</span>
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-white/50 blur-md animate-scan-light"></div>
            </div>
        </div>
        <p className="mt-4 text-xl md:text-2xl text-cyan-400 tracking-widest">Scan Smart. Stay Secure.</p>
    </div>
);

const NavBar = ({ page, setPage }: { page: Page, setPage: (p: Page) => void }) => {
    const navItems = [
        { id: 'home', icon: HomeIcon, label: 'Home' },
        { id: 'history', icon: HistoryIcon, label: 'History' },
        { id: 'settings', icon: SettingsIcon, label: 'Settings' },
    ];
    return (
        <nav className="fixed bottom-0 left-0 right-0 h-20 bg-black/50 backdrop-blur-md border-t border-cyan-500/30 flex justify-around items-center z-50">
            {navItems.map(item => (
                <button key={item.id} onClick={() => setPage(item.id as Page)} className={`flex flex-col items-center justify-center w-24 transition-all duration-300 ${page === item.id ? 'text-green-400' : 'text-cyan-400 hover:text-green-300'}`}>
                    <item.icon className={`h-8 w-8 transition-transform duration-300 ${page === item.id ? 'scale-110' : ''}`} />
                    <span className={`text-xs mt-1 font-orbitron ${page === item.id ? 'font-bold' : ''}`}>{item.label}</span>
                </button>
            ))}
        </nav>
    );
};

const HomeScreen = ({ onScanClick, onUploadClick }: { onScanClick: () => void, onUploadClick: () => void }) => {
    const hiddenFileInput = React.useRef<HTMLInputElement>(null);

    const handleUpload = () => {
        hiddenFileInput.current?.click();
    };
    
    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <h1 className="text-5xl font-black font-orbitron bg-clip-text text-transparent bg-gradient-to-br from-green-300 to-cyan-400 mb-8">QR Shield</h1>
            <button onClick={onScanClick} className="relative flex items-center justify-center w-52 h-52 rounded-full border-4 border-cyan-400 bg-cyan-400/10 text-cyan-300 font-bold text-2xl transition-all duration-300 ease-in-out hover:scale-105 hover:border-green-400 hover:text-green-300 animate-pulse hover:animate-none group">
                <div className="absolute inset-0 rounded-full glow-blue group-hover:glow-green transition-all duration-300"></div>
                SCAN QR
            </button>
            <button onClick={handleUpload} className="mt-8 text-cyan-300 hover:text-green-400 underline transition-colors duration-300">
                Upload QR from Gallery
            </button>
             <input type="file" ref={hiddenFileInput} onChange={onUploadClick} className="hidden" accept="image/*" />
        </div>
    );
};

const ScannerScreen = ({ onScanComplete }: { onScanComplete: (result: ScanResult) => void }) => {
    const [isScanning, setIsScanning] = useState(false);

    const startScan = useCallback(() => {
        setIsScanning(true);
        setTimeout(() => {
            const isAuthentic = Math.random() > 0.3; // 70% chance of authentic
            const result: ScanResult = {
                id: `qr_${Date.now()}`,
                data: isAuthentic ? `https://verified-site.com/product/${Date.now()}` : `http://malicious-phishing-site.net/login?redirect`,
                isAuthentic,
                timestamp: Date.now(),
            };
            onScanComplete(result);
            setIsScanning(false);
        }, 3000); // Simulate 3 second scan
    }, [onScanComplete]);
    
    useEffect(() => {
       startScan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="flex flex-col items-center justify-center h-full p-4">
            <div className="relative w-full max-w-sm aspect-square bg-gray-900/50 rounded-lg overflow-hidden border-2 border-cyan-500">
                <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
                    <p className="text-gray-400">Camera View Unavailable</p>
                </div>
                {/* Scanner Frame */}
                <div className="absolute top-4 left-4 border-t-4 border-l-4 border-green-400 h-12 w-12"></div>
                <div className="absolute top-4 right-4 border-t-4 border-r-4 border-green-400 h-12 w-12"></div>
                <div className="absolute bottom-4 left-4 border-b-4 border-l-4 border-green-400 h-12 w-12"></div>
                <div className="absolute bottom-4 right-4 border-b-4 border-r-4 border-green-400 h-12 w-12"></div>

                {isScanning && (
                    <div className="absolute top-0 left-0 w-full h-full">
                        <div className="absolute top-0 left-0 w-full h-1 bg-green-400 glow-green animate-scan-light"></div>
                    </div>
                )}
            </div>
            <p className="mt-6 text-xl text-cyan-300 animate-pulse">
                {isScanning ? 'Detecting...' : 'Initializing Scanner...'}
            </p>
        </div>
    );
};

const ResultScreen = ({ result, onContinue }: { result: ScanResult, onContinue: () => void }) => {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-8">
            {result.isAuthentic ? (
                <div className="flex flex-col items-center animate-fade-in">
                    <div className="relative p-4 rounded-full bg-green-500/10">
                         <div className="absolute inset-0 rounded-full glow-green"></div>
                        <ShieldCheckIcon />
                    </div>
                    <h2 className="mt-6 text-3xl font-bold text-green-400">Safe and Verified</h2>
                    <p className="mt-2 text-cyan-300 max-w-xs">This QR Code appears to be authentic.</p>
                    <button onClick={onContinue} className="mt-8 px-8 py-3 bg-green-500/20 border border-green-500 text-green-400 rounded-lg hover:bg-green-500/40 transition-colors">View Details</button>
                </div>
            ) : (
                <div className="flex flex-col items-center animate-fade-in">
                    <div className="relative p-4 rounded-full bg-red-500/10 animate-pulse-red">
                         <div className="absolute inset-0 rounded-full glow-red"></div>
                        <ShieldAlertIcon />
                    </div>
                    <h2 className="mt-6 text-3xl font-bold text-red-500">Potential Threat!</h2>
                    <p className="mt-2 text-cyan-300 max-w-xs">This QR Code may be fake or malicious.</p>
                    <button onClick={onContinue} className="mt-8 px-8 py-3 bg-red-500/20 border border-red-500 text-red-400 rounded-lg hover:bg-red-500/40 transition-colors">Report QR</button>
                </div>
            )}
        </div>
    );
};

const HistoryScreen = ({ history, setHistory }: { history: ScanResult[], setHistory: (h: ScanResult[]) => void }) => {
    const analyticsData = useMemo(() => {
        const authentic = history.filter(h => h.isAuthentic).length;
        const fake = history.length - authentic;
        return [
            { name: 'Authentic', count: authentic, fill: '#4ade80' },
            { name: 'Fake', count: fake, fill: '#f87171' },
        ];
    }, [history]);
    
    const deleteHistoryItem = (id: string) => {
      setHistory(history.filter(item => item.id !== id));
    }

    return (
        <div className="p-4 pt-8 pb-24 text-white overflow-y-auto h-full">
            <h1 className="text-3xl font-bold mb-6 text-center text-cyan-300">Scan History & Analytics</h1>
            
            {history.length > 0 ? (
                <>
                <div className="mb-8 p-4 bg-black/30 rounded-lg border border-cyan-500/20">
                    <h2 className="text-xl font-semibold mb-4 text-green-400">Scan Analytics</h2>
                    <div className="h-48">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analyticsData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <XAxis dataKey="name" stroke="#06b6d4" />
                                <YAxis stroke="#06b6d4" allowDecimals={false} />
                                <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #0891b2' }} />
                                <Bar dataKey="count" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div>
                    {history.map(item => (
                        <div key={item.id} className="flex items-center justify-between p-3 mb-3 bg-gray-800/50 rounded-lg border border-gray-700">
                            <div className="flex items-center">
                                {item.isAuthentic ? <span className="text-green-400 text-2xl">✅</span> : <span className="text-red-500 text-2xl">❌</span>}
                                <div className="ml-4">
                                    <p className={`font-semibold ${item.isAuthentic ? 'text-green-400' : 'text-red-500'}`}>{item.isAuthentic ? 'Authentic' : 'Fake'}</p>
                                    <p className="text-xs text-gray-400 truncate max-w-[150px] md:max-w-xs">{item.data}</p>
                                    <p className="text-xs text-gray-500">{new Date(item.timestamp).toLocaleString()}</p>
                                </div>
                            </div>
                             <button onClick={() => deleteHistoryItem(item.id)} className="text-gray-500 hover:text-red-500 transition-colors p-2">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                        </div>
                    ))}
                </div>
                </>
            ) : (
                <p className="text-center text-gray-500 mt-20">No scan history yet.</p>
            )}
        </div>
    );
};

const SettingsScreen = ({ theme, setTheme }: { theme: 'dark' | 'light', setTheme: (t: 'dark' | 'light') => void }) => {
    return (
        <div className="p-4 pt-8 text-white">
            <h1 className="text-3xl font-bold mb-6 text-center text-cyan-300">Settings</h1>
            <div className="space-y-4 max-w-md mx-auto">
                <div className="flex justify-between items-center p-4 bg-gray-800/50 rounded-lg">
                    <span className="font-semibold text-cyan-200">Dark Mode</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={theme === 'dark'} onChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="sr-only peer" />
                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                    </label>
                </div>
                 <div className="flex justify-between items-center p-4 bg-gray-800/50 rounded-lg">
                    <span className="font-semibold text-cyan-200">AI Smart Detection</span>
                     <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" defaultChecked className="sr-only peer" />
                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                    </label>
                </div>
                <div className="p-4 bg-gray-800/50 rounded-lg text-cyan-200">
                    <h2 className="font-semibold text-lg mb-2">About QR Shield</h2>
                    <p className="text-sm text-gray-400">Version 1.0.0<br />Protecting your digital world, one scan at a time.</p>
                </div>
            </div>
        </div>
    );
};

const AIAssistant = () => {
    const [tip, setTip] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showTip, setShowTip] = useState(false);

    const fetchTip = useCallback(async () => {
        setIsLoading(true);
        setShowTip(true);
        const fetchedTip = await getSecurityTip();
        setTip(fetchedTip);
        setIsLoading(false);
    }, []);

    return (
        <div className="fixed bottom-24 right-4 z-50">
            {showTip && (
                 <div className="absolute bottom-16 right-0 w-64 p-3 bg-gray-900 border border-cyan-500 rounded-lg shadow-lg text-sm text-cyan-200" onClick={() => setShowTip(false)}>
                    {isLoading ? 'Thinking...' : tip}
                </div>
            )}
            <button onClick={fetchTip} className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-cyan-500 text-white flex items-center justify-center glow-blue hover:scale-110 transition-transform">
                <LightbulbIcon className="w-8 h-8" />
            </button>
        </div>
    )
}

// --- Main App Component ---
export default function App() {
    const [isAppLoading, setIsAppLoading] = useState(true);
    const [page, setPage] = useState<Page>('home');
    const [scanHistory, setScanHistory] = useState<ScanResult[]>([]);
    const [currentResult, setCurrentResult] = useState<ScanResult | null>(null);
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');

    useEffect(() => {
        setTimeout(() => setIsAppLoading(false), 3000);
    }, []);

    useEffect(() => {
        const storedHistory = localStorage.getItem('qrShieldHistory');
        if (storedHistory) {
            setScanHistory(JSON.parse(storedHistory));
        }
    }, []);

    useEffect(() => {
        if (scanHistory.length > 0) {
            localStorage.setItem('qrShieldHistory', JSON.stringify(scanHistory));
        }
    }, [scanHistory]);
    
    useEffect(() => {
      document.documentElement.className = theme;
    }, [theme]);

    const handleScanComplete = useCallback((result: ScanResult) => {
        setScanHistory(prev => [result, ...prev]);
        setCurrentResult(result);
        setPage('result');
    }, []);

    const handleUploadClick = () => {
        // This is a placeholder for actual upload logic
        // For now, it just triggers a scan simulation
        setPage('scanner');
    };

    const renderPage = () => {
        switch (page) {
            case 'scanner':
                return <ScannerScreen onScanComplete={handleScanComplete} />;
            case 'result':
                return currentResult && <ResultScreen result={currentResult} onContinue={() => setPage('home')} />;
            case 'history':
                return <HistoryScreen history={scanHistory} setHistory={setScanHistory} />;
            case 'settings':
                return <SettingsScreen theme={theme} setTheme={setTheme} />;
            case 'home':
            default:
                return <HomeScreen onScanClick={() => setPage('scanner')} onUploadClick={handleUploadClick} />;
        }
    };
    
    if (isAppLoading) {
        return <SplashScreen />;
    }

    return (
        <main className={`${theme} font-orbitron`}>
            <div className="h-screen w-screen overflow-hidden bg-gray-900 text-white dark:bg-black bg-grid transition-colors duration-500">
                <div className="h-full w-full bg-gradient-to-br from-black/50 via-transparent to-black/50">
                    <div className="h-[calc(100%-5rem)] w-full overflow-y-auto">
                        {renderPage()}
                    </div>
                    {page !== 'scanner' && page !== 'result' && <NavBar page={page} setPage={setPage} />}
                    {page !== 'scanner' && page !== 'result' && <AIAssistant />}
                </div>
            </div>
        </main>
    );
}
