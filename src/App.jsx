import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import { 
  Zap, Shield, Phone, Sparkles, Check, Play, RefreshCw, Power, 
  MapPin, DollarSign, Clock, Star, Compass, AlertCircle, 
  ThumbsUp, UserCheck, ShieldAlert, Award, Volume2, VolumeX,
  History, BarChart3, Settings, Grid, Bell, Radio, Network, Wifi
} from 'lucide-react';

// Utilities & Components
import MiniMap from './components/MiniMap';
import Timeline from './components/Timeline';
import SimulationPanel from './components/SimulationPanel';
import MobileFrame from './components/MobileFrame';
import * as audio from './utils/audio';

export default function App() {
  // Screens: 'auth' | 'sync' | 'dashboard'
  const [screen, setScreen] = useState('auth');
  
  // Auth Form State
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+91');

  // Sync / Onboarding Progress State
  const [syncStep, setSyncStep] = useState(0);
  const syncTimerRef = useRef(null);

  // Global Driver Status State
  const [masterOnline, setMasterOnline] = useState(false);
  const [breakActive, setBreakActive] = useState(false);
  const [networkState, setNetworkState] = useState('5G'); // '5G' | 'Weak' | 'Offline'

  // Mutex / Provider Statuses State
  // Statuses: 'OFFLINE' | 'AVAILABLE' | 'ALERT' | 'ON RIDE' | 'AUTO PAUSED'
  const [providers, setProviders] = useState({
    Ola: { status: 'OFFLINE', acceptance: 97, trips: 4, earnings: 420, waitTime: '2 min' },
    Uber: { status: 'OFFLINE', acceptance: 99, trips: 5, earnings: 680, waitTime: '3 min' },
    Rapido: { status: 'OFFLINE', acceptance: 95, trips: 3, earnings: 320, waitTime: '5 min' }
  });

  // Ride Request Simulation State
  const [incomingRequest, setIncomingRequest] = useState(null); // { provider, pickup, drop, fare, duration, eta }
  const [activeRide, setActiveRide] = useState(null); // { provider, fare, pickup, drop }
  const [showCompletionModal, setShowCompletionModal] = useState(false);

  // Automation Log timeline & Right Activity feed
  const [logs, setLogs] = useState([]);
  const [activityFeed, setActivityFeed] = useState([
    { id: 1, text: 'Smart Sync Engine Online', time: '10 mins ago', type: 'info' },
    { id: 2, text: 'All integrations verified (Ola, Uber, Rapido)', time: '8 mins ago', type: 'success' },
    { id: 3, text: 'Distraction shield standby initialized', time: '5 mins ago', type: 'warning' }
  ]);

  // Active Presentation Mode State (Scripted Demo)
  const [presActive, setPresActive] = useState(false);
  const [presProgress, setPresProgress] = useState('');
  const presTimeoutRef = useRef([]);

  // Dynamic stat numbers (for animated counting on dashboard load)
  const [stats, setStats] = useState({
    timeSaved: 0,
    earnings: 0,
    trips: 0,
    duration: '0h 0m',
    acceptance: 0,
    rating: 0,
    autoSwitches: 0
  });

  // Sequential onboarding sync checkpoints
  const syncStepsList = [
    "Driver profile detected",
    "Reading installed applications",
    "Connecting to Ola",
    "Connecting to Uber",
    "Connecting to Rapido",
    "Synchronizing ride platforms",
    "Smart Automation Engine initialized",
    "Mutex Engine ready",
    "You're ready to drive"
  ];

  // Haptic feedback & logs
  const triggerHaptic = (pattern = [100]) => {
    if (navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  };

  const addLog = (title, desc = '', type = 'info') => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [...prev, { id: Math.random(), time: timeStr, title, desc, type }]);
  };

  const pushActivity = (text, type = 'info') => {
    const timeStr = 'Just now';
    setActivityFeed(prev => [
      { id: Math.random(), text, time: timeStr, type },
      ...prev.slice(0, 7) // keep last 8 items
    ]);
  };

  // Auth Submit -> Sync onboarding
  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (phoneNumber.length < 10) {
      toast.error("Please enter a valid phone number.");
      return;
    }
    audio.playClick();
    triggerHaptic([50]);
    setScreen('sync');
    startSyncSequence();
  };

  // Sync Sequencer
  const startSyncSequence = () => {
    setSyncStep(0);
    let step = 0;
    
    syncTimerRef.current = setInterval(() => {
      step += 1;
      if (step < syncStepsList.length) {
        setSyncStep(step);
        audio.playClick();
        triggerHaptic([30]);
      } else {
        clearInterval(syncTimerRef.current);
        toast.success("Profiles synchronized successfully!");
        audio.playSuccess();
        setTimeout(() => {
          setScreen('dashboard');
        }, 800);
      }
    }, 450);
  };

  // Count-up stats animation upon going ONLINE
  useEffect(() => {
    if (screen === 'dashboard' && masterOnline) {
      setStats({
        timeSaved: 43,
        earnings: 1420,
        trips: 12,
        duration: '4h 12m',
        acceptance: 98,
        rating: 4.9,
        autoSwitches: 18
      });
    } else {
      setStats({
        timeSaved: 0,
        earnings: 0,
        trips: 0,
        duration: '0h 0m',
        acceptance: 0,
        rating: 0,
        autoSwitches: 0
      });
    }
  }, [screen, masterOnline]);

  // Master Switch ONLINE / OFFLINE
  const toggleMasterOnline = () => {
    if (breakActive) {
      setBreakActive(false);
      addLog("Driver Break Completed", "Platforms reactivating", "info");
    }

    if (!masterOnline) {
      setMasterOnline(true);
      audio.playSuccess();
      triggerHaptic([80, 50, 80]);
      
      setProviders(prev => ({
        Ola: { ...prev.Ola, status: 'AVAILABLE' },
        Uber: { ...prev.Uber, status: 'AVAILABLE' },
        Rapido: { ...prev.Rapido, status: 'AVAILABLE' }
      }));

      toast.success("Focus Mode Enabled. Smart Sync Active.");
      addLog("System Status: ONLINE", "Console connected back to driver feeds", "complete");
      pushActivity("Smart Automation engine initialized", "success");
      pushActivity("Distraction locks active", "info");
    } else {
      setMasterOnline(false);
      audio.playClick();
      triggerHaptic([100]);
      audio.stopAlertLoop();

      setProviders(prev => ({
        Ola: { ...prev.Ola, status: 'OFFLINE' },
        Uber: { ...prev.Uber, status: 'OFFLINE' },
        Rapido: { ...prev.Rapido, status: 'OFFLINE' }
      }));
      setIncomingRequest(null);
      setActiveRide(null);
      
      toast.error("Console Offline. Distraction protection disabled.");
      addLog("System Status: OFFLINE", "Driver account paused globally", "pause");
      pushActivity("System console turned OFFLINE", "warning");
    }
  };

  // Take Driver Break
  const handleDriverBreak = () => {
    if (!masterOnline) return;
    if (breakActive) {
      setBreakActive(false);
      setProviders(prev => ({
        Ola: { ...prev.Ola, status: 'AVAILABLE' },
        Uber: { ...prev.Uber, status: 'AVAILABLE' },
        Rapido: { ...prev.Rapido, status: 'AVAILABLE' }
      }));
      toast.success("Returned from Break. Apps online.");
      addLog("Driver status: Active", "Resumed standby availability", "info");
      pushActivity("Driver returned from break", "success");
    } else {
      setBreakActive(true);
      audio.stopAlertLoop();
      setIncomingRequest(null);
      setProviders(prev => ({
        Ola: { ...prev.Ola, status: 'AUTO PAUSED' },
        Uber: { ...prev.Uber, status: 'AUTO PAUSED' },
        Rapido: { ...prev.Rapido, status: 'AUTO PAUSED' }
      }));
      toast("Break Active. Platforms paused.");
      addLog("Driver on Break", "Paused availability automatically", "pause");
      pushActivity("Driver initiated temporary break", "warning");
    }
  };

  // Simulate incoming ride request
  const handleSimulateRide = (providerName) => {
    if (!masterOnline || activeRide || breakActive || networkState === 'Offline') return;

    audio.startAlertLoop();
    triggerHaptic([200, 100, 200, 100, 200]);

    const fares = { Ola: 185, Uber: 240, Rapido: 120 };
    const durations = { Ola: '22 mins', Uber: '28 mins', Rapido: '15 mins' };
    const request = {
      provider: providerName,
      pickup: 'Koramangala Block 4',
      drop: 'Indiranagar Metro Station',
      fare: fares[providerName],
      duration: durations[providerName],
      eta: '4 mins away'
    };

    setIncomingRequest(request);
    
    setProviders(prev => ({
      ...prev,
      [providerName]: { ...prev[providerName], status: 'ALERT' }
    }));

    addLog(`Ride Request Received (${providerName})`, `Fare: ₹${request.fare} | Pick: ${request.pickup}`, 'alert');
    pushActivity(`New incoming request from ${providerName}`, "warning");
  };

  // Decline ride request
  const handleDeclineRide = () => {
    if (!incomingRequest) return;
    audio.stopAlertLoop();
    audio.playClick();
    
    const prov = incomingRequest.provider;
    setIncomingRequest(null);

    setProviders(prev => ({
      ...prev,
      [prov]: { ...prev[prov], status: 'AVAILABLE' }
    }));

    addLog(`Ride Request Declined (${prov})`, "Platform returned to standby pool", "info");
    pushActivity(`Declined request on ${prov}`, "info");
    toast("Request declined. Standby active.");
  };

  // Accept ride request (MUTEX LOCK LOGIC)
  const handleAcceptRide = () => {
    if (!incomingRequest) return;
    audio.stopAlertLoop();
    audio.playSuccess();
    triggerHaptic([150]);

    const activeProvider = incomingRequest.provider;

    setProviders(prev => {
      const updated = {};
      Object.keys(prev).forEach(key => {
        if (key === activeProvider) {
          updated[key] = { 
            ...prev[key], 
            status: 'ON RIDE',
            trips: prev[key].trips + 1,
            earnings: prev[key].earnings + incomingRequest.fare
          };
        } else {
          updated[key] = { 
            ...prev[key], 
            status: 'AUTO PAUSED' 
          };
        }
      });
      return updated;
    });

    setActiveRide({
      provider: activeProvider,
      fare: incomingRequest.fare,
      pickup: incomingRequest.pickup,
      drop: incomingRequest.drop
    });
    setIncomingRequest(null);

    // Event Logs
    addLog(`Mutex Lock Executed (${activeProvider})`, "Mutex Lock locked active ride", "mutex");
    addLog("Uber Auto Paused", "Distraction prevention lock engaged", "pause");
    addLog("Rapido Auto Paused", "Distraction prevention lock engaged", "pause");
    addLog("Navigation Route Started", "Tracking destination paths on MiniMap", "navigation");

    pushActivity(`Accepted ride on ${activeProvider} (₹${incomingRequest.fare})`, "success");
    pushActivity("Uber app automatically PAUSED", "warning");
    pushActivity("Rapido app automatically PAUSED", "warning");

    // Dynamic Mutex Execution Toast
    toast.custom((t) => (
      <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full glass-panel shadow-lg rounded-2xl pointer-events-auto flex p-4 border border-indigo-500/25`}>
        <div className="flex-1 w-0">
          <div className="flex items-start">
            <div className="flex-shrink-0 pt-0.5">
              <Shield className="h-9 w-9 text-indigo-400 fill-indigo-500/10" />
            </div>
            <div className="ml-3 flex-1 text-left">
              <p className="text-xs font-bold text-slate-100 font-display">Smart Automation Executed</p>
              <p className="text-[10px] text-indigo-300 font-medium mt-0.5">✓ {activeProvider} Ride Accepted</p>
              <p className="text-[10px] text-slate-400 mt-1">Uber and Rapido automatically paused. Distraction lock engaged.</p>
            </div>
          </div>
        </div>
      </div>
    ), { duration: 4000 });
  };

  // Complete Active Ride
  const handleCompleteRide = () => {
    if (!activeRide) return;
    audio.playCompletion();
    triggerHaptic([100, 50, 100]);

    setShowCompletionModal(true);
  };

  // Close Completion Modal & Restore Standby
  const handleCloseCompletionModal = () => {
    setShowCompletionModal(false);
    
    setProviders(prev => ({
      Ola: { ...prev.Ola, status: 'AVAILABLE' },
      Uber: { ...prev.Uber, status: 'AVAILABLE' },
      Rapido: { ...prev.Rapido, status: 'AVAILABLE' }
    }));
    
    const completedProvider = activeRide.provider;
    const completedFare = activeRide.fare;
    setActiveRide(null);

    setStats(prev => ({
      ...prev,
      earnings: prev.earnings + completedFare,
      trips: prev.trips + 1,
      timeSaved: prev.timeSaved + 8,
      autoSwitches: prev.autoSwitches + 2
    }));

    addLog(`Ride Completed (${completedProvider})`, `Earned ₹${completedFare}. Restoring platforms...`, "complete");
    addLog("Ola standby restored", "Availability sync enabled", "info");
    addLog("Uber standby restored", "Availability sync enabled", "info");
    addLog("Rapido standby restored", "Availability sync enabled", "info");

    pushActivity(`Ride completed on ${completedProvider} (Earned ₹${completedFare})`, "success");
    pushActivity("Ola availability restored", "info");
    pushActivity("Uber availability restored", "info");
    pushActivity("Rapido availability restored", "info");

    toast.success("Other platforms restored to Available!");
  };

  // Network pipelines
  const handleNetworkChange = (state) => {
    setNetworkState(state);
    
    if (state === 'Offline') {
      audio.stopAlertLoop();
      setProviders(prev => ({
        Ola: { ...prev.Ola, status: 'OFFLINE' },
        Uber: { ...prev.Uber, status: 'OFFLINE' },
        Rapido: { ...prev.Rapido, status: 'OFFLINE' }
      }));
      setIncomingRequest(null);
      triggerHaptic([150, 150]);
      toast.error("Network Failure: Connection Lost");
      addLog("GPS Connection Terminated", "Searching for telemetry signal...", "pause");
      pushActivity("Telemetry connection lost", "danger");
    } else if (state === 'Weak') {
      triggerHaptic([100]);
      toast.error("Signal Warning: Weak network coverage");
      addLog("Signal Degraded", "Reduced cell strength. Expect latency", "alert");
      pushActivity("Network signal degraded to Weak", "warning");
    } else if (state === '5G') {
      if (masterOnline && !activeRide) {
        setProviders(prev => ({
          Ola: { ...prev.Ola, status: breakActive ? 'AUTO PAUSED' : 'AVAILABLE' },
          Uber: { ...prev.Uber, status: breakActive ? 'AUTO PAUSED' : 'AVAILABLE' },
          Rapido: { ...prev.Rapido, status: breakActive ? 'AUTO PAUSED' : 'AVAILABLE' }
        }));
      }
      toast.success("Network connection restored!");
      addLog("Network status: Excellent 5G", "Connected back to cloud sync nodes", "complete");
      pushActivity("Excellent 5G signal restored", "success");
    }
  };

  // Reset Demo
  const handleResetDemo = () => {
    audio.stopAlertLoop();
    audio.playClick();
    triggerHaptic([50, 50]);
    
    presTimeoutRef.current.forEach(clearTimeout);
    presTimeoutRef.current = [];
    setPresActive(false);
    
    setScreen('auth');
    setPhoneNumber('');
    setMasterOnline(false);
    setBreakActive(false);
    setNetworkState('5G');
    setProviders({
      Ola: { status: 'OFFLINE', acceptance: 97, trips: 4, earnings: 420, waitTime: '2 min' },
      Uber: { status: 'OFFLINE', acceptance: 99, trips: 5, earnings: 680, waitTime: '3 min' },
      Rapido: { status: 'OFFLINE', acceptance: 95, trips: 3, earnings: 320, waitTime: '5 min' }
    });
    setIncomingRequest(null);
    setActiveRide(null);
    setLogs([]);
    setActivityFeed([
      { id: 1, text: 'Smart Sync Engine Online', time: '10 mins ago', type: 'info' },
      { id: 2, text: 'All integrations verified (Ola, Uber, Rapido)', time: '8 mins ago', type: 'success' },
      { id: 3, text: 'Distraction shield standby initialized', time: '5 mins ago', type: 'warning' }
    ]);
    toast("Demo states refreshed.");
  };

  // Presentation script runner
  const handleStartPresentation = () => {
    if (presActive) return;
    
    audio.stopAlertLoop();
    presTimeoutRef.current.forEach(clearTimeout);
    presTimeoutRef.current = [];
    
    setPresActive(true);
    setScreen('dashboard');
    setBreakActive(false);
    setNetworkState('5G');
    setMasterOnline(false);
    setIncomingRequest(null);
    setActiveRide(null);
    setLogs([]);

    const t = (fn, delay) => {
      const timer = setTimeout(fn, delay);
      presTimeoutRef.current.push(timer);
    };

    setPresProgress('Going Online...');
    t(() => {
      setMasterOnline(true);
      setProviders({
        Ola: { status: 'AVAILABLE', acceptance: 97, trips: 4, earnings: 420, waitTime: '2 min' },
        Uber: { status: 'AVAILABLE', acceptance: 99, trips: 5, earnings: 680, waitTime: '3 min' },
        Rapido: { status: 'AVAILABLE', acceptance: 95, trips: 3, earnings: 320, waitTime: '5 min' }
      });
      audio.playSuccess();
      toast.success("Presentation Script: ONLINE");
      addLog("System Status: ONLINE", "Auto-Demo Sync Engine active", "complete");
      pushActivity("Auto-Demo ONLINE initiated", "success");
      setPresProgress('Waiting for Ride...');
    }, 1500);

    t(() => {
      setPresProgress('Incoming Request!');
      handleSimulateRide('Uber');
    }, 4500);

    t(() => {
      setPresProgress('Accepting Request...');
      handleAcceptRide();
    }, 8500);

    t(() => {
      setPresProgress('Navigation Active');
    }, 10500);

    t(() => {
      setPresProgress('Ride Completed!');
      handleCompleteRide();
    }, 16500);

    t(() => {
      setPresProgress('Restoring Standby...');
      handleCloseCompletionModal();
    }, 19500);

    t(() => {
      setPresProgress('Demo Done');
      toast.success("Presentation Mode Completed!");
      setPresActive(false);
    }, 23500);
  };

  return (
    <MobileFrame networkState={networkState} masterOnline={masterOnline}>
      <Toaster position="top-right" reverseOrder={false} />

      {/* Screen Router */}
      <AnimatePresence mode="wait">
        
        {/* SCREEN 1: Authentication Fullscreen Card */}
        {screen === 'auth' && (
          <motion.div
            key="auth"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="flex-1 w-full max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-center gap-12 select-none min-h-[calc(100vh-4rem)] relative z-10"
          >
            {/* Value Proposition Story Segment */}
            <div className="flex-1 text-left max-w-lg">
              <motion.div 
                animate={{ scale: [1, 1.03, 1] }} 
                transition={{ repeat: Infinity, duration: 4 }}
                className="w-16 h-16 rounded-2xl bg-indigo-600/10 flex items-center justify-center border border-indigo-500/25 shadow-lg shadow-indigo-900/10 mb-6"
              >
                <Zap className="w-8 h-8 text-indigo-400 fill-indigo-400/15" />
              </motion.div>
              <h2 className="text-sm font-bold text-indigo-400 uppercase tracking-widest font-display mb-2">
                ⚡ GIGSWITCH PLATFORM
              </h2>
              <h1 className="text-4xl lg:text-5xl font-black text-slate-100 leading-none tracking-tight font-display text-gradient-primary mb-4">
                One Click.
                <br />
                Zero Distractions.
              </h1>
              <p className="text-slate-400 text-sm leading-relaxed max-w-[420px]">
                Connect your driver profiles once. Our intelligent mutex locking algorithm automatically pauses secondary feeds the second you secure a ride.
              </p>
            </div>

            {/* Auth Form Box */}
            <div className="w-full max-w-md glass-panel rounded-3xl p-8 border border-white/10 flex flex-col gap-6 shadow-2xl relative">
              <div className="absolute top-0 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />
              
              <div>
                <h3 className="text-lg font-bold text-slate-200 font-display">Operator Verification</h3>
                <p className="text-[11px] text-slate-500 mt-1 font-semibold">
                  Authenticate your cellular node to search for local platform coordinates.
                </p>
              </div>

              <form onSubmit={handleAuthSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-display">
                    Verification Number
                  </label>
                  <div className="flex gap-2">
                    <select 
                      value={countryCode} 
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="h-12 px-4 bg-slate-900 border border-white/10 rounded-xl text-xs font-bold text-slate-200 outline-none focus:border-indigo-500 cursor-pointer appearance-none shrink-0"
                    >
                      <option value="+91">+91 (IN)</option>
                      <option value="+1">+1 (US)</option>
                    </select>
                    <div className="flex-1 relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2">
                        <Phone className="w-4 h-4 text-slate-500" />
                      </div>
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="Enter 10-digit mobile number"
                        className="w-full h-12 pl-11 pr-4 bg-slate-900 border border-white/10 rounded-xl text-xs font-semibold text-slate-100 placeholder-slate-600 outline-none focus:border-indigo-500 transition-colors"
                        required
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] transition-all font-bold text-xs font-display text-white shadow-lg shadow-indigo-900/30 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 fill-white" />
                  Synchronize Gig Profiles
                </button>
              </form>
            </div>

          </motion.div>
        )}

        {/* SCREEN 2: Account Sync Screen */}
        {screen === 'sync' && (
          <motion.div
            key="sync"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            className="flex-1 w-full max-w-xl mx-auto px-6 flex flex-col items-center justify-center relative z-10 min-h-[calc(100vh-4rem)]"
          >
            {/* SVG Progress Circle */}
            <div className="relative w-44 h-44 mb-10 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle 
                  cx="88" cy="88" r="76" 
                  stroke="rgba(255, 255, 255, 0.02)" strokeWidth="8" fill="transparent" 
                />
                <motion.circle 
                  cx="88" cy="88" r="76" 
                  stroke="#6366f1" strokeWidth="8" fill="transparent" 
                  strokeDasharray={477}
                  strokeDashoffset={477 - (477 * (syncStep + 1)) / syncStepsList.length}
                  strokeLinecap="round"
                  transition={{ duration: 0.35 }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-slate-100 font-display">
                  {Math.round(((syncStep + 1) / syncStepsList.length) * 100)}%
                </span>
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">
                  Syncing Feeds
                </span>
              </div>
            </div>

            {/* Checklist items */}
            <div className="w-full glass-panel rounded-3xl p-6 border border-white/10 flex flex-col gap-3 shadow-2xl">
              <div className="text-xs font-bold text-indigo-400 uppercase tracking-widest font-display mb-2 border-b border-white/5 pb-2">
                Onboarding Sync Sequence
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {syncStepsList.map((step, idx) => {
                  const isDone = idx < syncStep;
                  const isCurrent = idx === syncStep;
                  
                  return (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ 
                        opacity: isDone || isCurrent ? 1 : 0.25,
                        x: 0,
                        color: isDone ? '#10b981' : isCurrent ? '#a5b4fc' : '#94a3b8'
                      }}
                      className="flex items-center gap-2.5 text-[11px] font-semibold"
                    >
                      <div className={`w-4.5 h-4.5 rounded-full flex items-center justify-center border shrink-0 ${
                        isDone 
                          ? 'bg-emerald-500/10 border-emerald-500' 
                          : isCurrent 
                            ? 'border-indigo-400 animate-pulse' 
                            : 'border-slate-800'
                      }`}>
                        {isDone ? (
                          <Check className="w-3 h-3 text-emerald-400" strokeWidth={3} />
                        ) : (
                          <div className={`w-1 h-1 rounded-full ${isCurrent ? 'bg-indigo-400' : 'bg-transparent'}`} />
                        )}
                      </div>
                      <span className="truncate">{step}</span>
                    </motion.div>
                  );
                })}
              </div>
            </div>

          </motion.div>
        )}

        {/* SCREEN 3: 12-Column Desktop Dashboard */}
        {screen === 'dashboard' && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 w-full max-w-7xl mx-auto px-6 py-6 flex flex-col gap-6 relative z-10 pb-28 xl:pr-[360px]"
          >
            {/* 12-Column Hero Segment */}
            <div className="grid grid-cols-12 gap-6 items-stretch">
              
              {/* LEFT HERO METRICS (7 Columns / 60%) */}
              <div className="col-span-12 lg:col-span-7 flex flex-col gap-6">
                <div className="grid grid-cols-12 gap-6 items-center">
                  
                  {/* Dominant Hero Metric (Time Saved) */}
                  <div className="col-span-12 sm:col-span-7 glass-panel rounded-3xl p-6 border border-white/10 relative overflow-hidden flex flex-col justify-between min-h-[170px] shadow-lg">
                    <div className="absolute top-0 left-8 right-8 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />
                    
                    <div>
                      <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest font-display">
                        Automation ROI
                      </span>
                      <div className="mt-2.5 flex items-baseline gap-1.5">
                        <span className="text-5xl font-black text-slate-100 font-display tracking-tight text-gradient-primary">
                          {stats.timeSaved}
                        </span>
                        <span className="text-base font-bold text-slate-300 font-display">Minutes</span>
                      </div>
                    </div>

                    <div className="mt-3">
                      <h2 className="text-xs font-bold text-slate-200 font-display">Time Saved Today</h2>
                      <p className="text-[10px] text-slate-500 mt-0.5 leading-normal max-w-[280px]">
                        Hours saved by preventing manual app switching and blocking redundant alerts.
                      </p>
                    </div>
                  </div>

                  {/* Hero Master switch button */}
                  <div className="col-span-12 sm:col-span-5 flex flex-col justify-center h-full">
                    <button
                      onClick={toggleMasterOnline}
                      className={`w-full py-6 px-5 rounded-3xl flex flex-col justify-between gap-4 border select-none transition-all duration-500 shadow-xl min-h-[170px] text-left cursor-pointer ${
                        masterOnline
                          ? 'bg-emerald-600/10 border-emerald-500/30 hover:bg-emerald-600/15'
                          : 'bg-slate-900/60 border-white/5 hover:bg-slate-900/80'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${
                        masterOnline 
                          ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400 shadow-lg shadow-emerald-500/10' 
                          : 'bg-slate-800 border-white/5 text-slate-500'
                      }`}>
                        <Power className="w-5 h-5 stroke-[2.5]" />
                      </div>
                      
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black font-display text-slate-100 uppercase tracking-wide">
                            {masterOnline ? 'ONLINE' : 'OFFLINE'}
                          </span>
                          
                          {/* Toggle switch visual */}
                          <div className={`w-9 h-5 rounded-full p-0.5 transition-colors ${
                            masterOnline ? 'bg-emerald-500' : 'bg-slate-800 border border-white/5'
                          }`}>
                            <div className="w-4 h-4 rounded-full bg-white shadow-md transition-all" style={{ marginLeft: masterOnline ? '16px' : '0px' }} />
                          </div>
                        </div>
                        <p className="text-[9px] text-slate-500 mt-1 font-semibold">
                          {masterOnline ? 'Automation protection active' : 'Click to go online'}
                        </p>
                      </div>
                    </button>
                  </div>

                </div>

                {/* Secondary Metrics Sub-Grid (6 cards) */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { label: "Today's Earnings", value: `₹${stats.earnings}`, icon: <DollarSign className="w-4 h-4 text-emerald-400" /> },
                    { label: "Trips Completed", value: stats.trips, icon: <Check className="w-4 h-4 text-indigo-400" /> },
                    { label: "Acceptance Rate", value: `${stats.acceptance}%`, icon: <Star className="w-4 h-4 text-amber-400" /> },
                    { label: "Online Duration", value: stats.duration, icon: <Clock className="w-4 h-4 text-slate-400" /> },
                    { label: "Driver Rating", value: masterOnline ? "4.90" : "0.00", icon: <Award className="w-4 h-4 text-indigo-400" /> },
                    { label: "Auto-Switches", value: stats.autoSwitches, icon: <RefreshCw className="w-4 h-4 text-purple-400" /> }
                  ].map((stat, index) => (
                    <div key={index} className="glass-panel rounded-2xl p-4 border border-white/5 text-left flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-slate-900 border border-white/5">
                        {stat.icon}
                      </div>
                      <div>
                        <span className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider font-sans">{stat.label}</span>
                        <div className="text-sm font-bold text-slate-200 mt-0.5 font-display">{stat.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* RIGHT HERO MAP (5 Columns / 40%) */}
              <div className="col-span-12 lg:col-span-5 flex">
                <MiniMap providerState={providers} networkState={networkState} />
              </div>

            </div>

            {/* Platform Grid Section (Ola, Uber, Rapido side-by-side) */}
            <div className="flex flex-col gap-3">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider font-display">
                Operations Platform Cards
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {Object.entries(providers).map(([name, data]) => {
                  const isActive = data.status === 'AVAILABLE' || data.status === 'ON RIDE' || data.status === 'ALERT';
                  const isAlert = data.status === 'ALERT';
                  const isOnRide = data.status === 'ON RIDE';
                  const isPaused = data.status === 'AUTO PAUSED';
                  
                  return (
                    <motion.div
                      key={name}
                      layoutId={`desktop-${name}`}
                      className={`rounded-2xl border transition-all duration-300 overflow-hidden relative flex flex-col justify-between ${
                        isOnRide 
                          ? 'glass-panel border-indigo-500/40 glow-border-active shadow-lg'
                          : isAlert
                            ? 'glass-panel border-rose-500/40 glow-border-alert bg-rose-950/15'
                            : isPaused
                              ? 'bg-slate-900/30 border-white/5 opacity-50'
                              : 'glass-panel border-white/10 hover:border-white/15'
                      }`}
                    >
                      <div className="p-5 flex flex-col gap-4">
                        
                        {/* Header info */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-xl font-bold flex items-center justify-center text-sm font-display border ${
                              name === 'Ola' 
                                ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' 
                                : name === 'Uber' 
                                  ? 'bg-slate-100/10 border-white/20 text-slate-100'
                                  : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                            }`}>
                              {name.charAt(0)}
                            </div>
                            <div className="text-left">
                              <h4 className="text-xs font-black text-slate-200 font-display uppercase tracking-wide">{name} Fleet</h4>
                              <span className="text-[8px] font-semibold text-slate-500 uppercase tracking-widest font-sans">
                                est. wait: {data.waitTime}
                              </span>
                            </div>
                          </div>

                          <div className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold font-display flex items-center gap-1 uppercase border ${
                            isOnRide 
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : isAlert
                                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse'
                                : isPaused
                                  ? 'bg-slate-900 text-slate-500 border-white/5'
                                  : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                          }`}>
                            {isPaused && <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />}
                            {isOnRide && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />}
                            {isAlert && <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />}
                            {data.status === 'AVAILABLE' && <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />}
                            {data.status}
                          </div>
                        </div>

                        {/* Card Platform statistics */}
                        <div className="grid grid-cols-3 gap-2 py-3 border-y border-white/5 text-[10px]">
                          <div>
                            <span className="text-[8px] font-semibold text-slate-500 uppercase font-sans">Acceptance</span>
                            <p className="font-bold text-slate-300 mt-0.5">{data.acceptance}%</p>
                          </div>
                          <div>
                            <span className="text-[8px] font-semibold text-slate-500 uppercase font-sans">Trips Today</span>
                            <p className="font-bold text-slate-300 mt-0.5">{data.trips}</p>
                          </div>
                          <div>
                            <span className="text-[8px] font-semibold text-slate-500 uppercase font-sans">Earnings</span>
                            <p className="font-bold text-emerald-400 mt-0.5">₹{data.earnings}</p>
                          </div>
                        </div>

                        {/* Interactive Alerts inside Card */}
                        {isAlert && incomingRequest && (
                          <motion.div 
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-rose-950/20 border border-rose-500/25 rounded-xl p-3 flex flex-col gap-3 text-[10px]"
                          >
                            <div className="flex items-center justify-between text-[9px] font-bold text-rose-300 font-display uppercase tracking-widest border-b border-rose-500/10 pb-1.5">
                              <span className="flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5 text-rose-400 animate-bounce" />
                                Incoming Dispatch
                              </span>
                              <span>{incomingRequest.eta}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[10px] text-left">
                              <div>
                                <span className="text-[8px] uppercase text-slate-500 font-display font-semibold">Pickup Dist</span>
                                <div className="font-semibold text-slate-200 mt-0.5 truncate">1.2 km away</div>
                              </div>
                              <div>
                                <span className="text-[8px] uppercase text-slate-500 font-display font-semibold">Trip Duration</span>
                                <div className="font-semibold text-slate-200 mt-0.5">{incomingRequest.duration}</div>
                              </div>
                              <div>
                                <span className="text-[8px] uppercase text-slate-500 font-display font-semibold">Fare Value</span>
                                <div className="font-bold text-emerald-400 mt-0.5 text-xs font-display">₹{incomingRequest.fare}</div>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 mt-1.5">
                              <button
                                onClick={handleDeclineRide}
                                className="py-2 rounded-lg bg-slate-900 border border-white/5 text-rose-400 font-bold hover:bg-rose-950/20 hover:border-rose-500/20 active:scale-95 transition-all cursor-pointer"
                              >
                                Decline
                              </button>
                              <button
                                onClick={handleAcceptRide}
                                className="py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold active:scale-95 transition-all shadow shadow-emerald-900/10 cursor-pointer"
                              >
                                Accept Dispatch
                              </button>
                            </div>
                          </motion.div>
                        )}

                        {isOnRide && activeRide && (
                          <div className="bg-indigo-950/10 border border-indigo-500/20 rounded-xl p-3 flex flex-col gap-2 text-[10px] text-left">
                            <div className="text-[9px] font-bold text-indigo-300 font-display uppercase tracking-widest border-b border-indigo-500/10 pb-1">
                              Telemetry Active
                            </div>
                            <div>
                              <span className="text-[8px] uppercase text-slate-500 font-display">Route:</span>
                              <p className="text-slate-300 font-medium truncate mt-0.5">{activeRide.pickup} → {activeRide.drop}</p>
                            </div>
                          </div>
                        )}

                        {isPaused && (
                          <div className="text-[10px] text-slate-400 font-medium italic flex items-center gap-1.5 py-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-ping" />
                            Smart Lock engaged. Distractions silenced.
                          </div>
                        )}

                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Lower row: Timeline Logs & Right Notification Panel */}
            <div className="grid grid-cols-12 gap-6 items-stretch">
              
              {/* LEFT TIMELINE LOGS (7 Columns / 60%) */}
              <div className="col-span-12 lg:col-span-7 flex">
                <Timeline logs={logs} />
              </div>

              {/* RIGHT LIVE ACTIVITY FEED (5 Columns / 40%) */}
              <div className="col-span-12 lg:col-span-5 flex">
                <div className="w-full glass-panel rounded-2xl p-4 border border-white/10 flex flex-col justify-between">
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                      <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-widest flex items-center gap-1.5 font-display">
                        <Bell className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                        Live Operations Feed
                      </h3>
                      <span className="text-[9px] font-bold text-slate-500 bg-slate-900/60 px-2 py-0.5 rounded border border-white/5">
                        Alert Center
                      </span>
                    </div>

                    {/* Scrolling Notification Stack */}
                    <div className="max-h-[140px] overflow-y-auto pr-1 flex flex-col gap-2.5 scrollbar-thin">
                      <AnimatePresence initial={false}>
                        {activityFeed.map((activity) => (
                          <motion.div
                            key={activity.id}
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="flex items-center justify-between gap-3 text-[10px] py-1 border-b border-white/5 last:border-0"
                          >
                            <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                              <div className={`w-1.5 h-1.5 rounded-full ${
                                activity.type === 'success' 
                                  ? 'bg-emerald-400' 
                                  : activity.type === 'warning' 
                                    ? 'bg-amber-400' 
                                    : activity.type === 'danger'
                                      ? 'bg-rose-500 animate-pulse'
                                      : 'bg-indigo-400'
                              }`} />
                              {activity.text}
                            </span>
                            <span className="text-[8px] text-slate-500 shrink-0 font-mono">{activity.time}</span>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Ride Completion Modal */}
      <AnimatePresence>
        {showCompletionModal && activeRide && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-6 select-none"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className="w-full glass-panel border border-white/10 rounded-3xl p-6 text-center max-w-[360px]"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-4 shadow shadow-emerald-950/20">
                <Award className="w-6 h-6 animate-bounce" />
              </div>
              <h2 className="text-lg font-black text-slate-100 font-display tracking-tight">
                Ride Successfully Completed
              </h2>
              <p className="text-[10px] text-slate-400 mt-1 max-w-[240px] mx-auto leading-relaxed">
                Platform transaction verified. Telemetry checks complete.
              </p>

              {/* Earnings summary */}
              <div className="bg-slate-900/60 border border-white/5 rounded-2xl py-3.5 px-4 my-4 flex justify-between items-center text-left">
                <div>
                  <span className="text-[8px] uppercase text-slate-500 font-display">Amount Earned</span>
                  <div className="text-base font-black text-emerald-400 mt-0.5 font-display flex items-center">
                    ₹{activeRide.fare}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[8px] uppercase text-slate-500 font-display">Completed with</span>
                  <div className="text-xs font-bold text-slate-200 mt-0.5 font-display">
                    {activeRide.provider}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="px-3 py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/15 text-[10px] text-indigo-300 font-semibold flex items-center justify-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  Other platforms restored to available
                </div>
                <button
                  onClick={handleCloseCompletionModal}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold active:scale-[0.98] transition-all text-xs font-display mt-2 shadow-lg shadow-indigo-900/20 cursor-pointer"
                >
                  Ready for Next Ride
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FIXED COLLAPSIBLE DEMO TESTING CONSOLE ON THE RIGHT */}
      {screen === 'dashboard' && (
        <SimulationPanel
          onSimulateRide={handleSimulateRide}
          onCompleteRide={handleCompleteRide}
          onNetworkChange={handleNetworkChange}
          onDriverBreak={handleDriverBreak}
          onResetDemo={handleResetDemo}
          onStartPresentation={handleStartPresentation}
          isPresentationActive={presActive}
          presentationProgress={presProgress}
          activeRide={activeRide}
          networkState={networkState}
          masterOnline={masterOnline}
          breakActive={breakActive}
        />
      )}
    </MobileFrame>
  );
}
