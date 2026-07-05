import React, { useState } from 'react';
import { Sliders, ChevronLeft, ChevronRight, RefreshCw, Coffee, Play, Zap, Check, Network, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SimulationPanel({
  onSimulateRide,
  onCompleteRide,
  onNetworkChange,
  onDriverBreak,
  onResetDemo,
  onStartPresentation,
  isPresentationActive,
  presentationProgress, // current step name
  activeRide,
  networkState,
  masterOnline,
  breakActive
}) {
  const [isOpen, setIsOpen] = useState(true);

  // Scripted walkthrough checkpoints
  const presentationSteps = [
    { label: 'Driver Online', stepName: 'Going Online...' },
    { label: 'Incoming Ride', stepName: 'Incoming Request!' },
    { label: 'Mutex Lock', stepName: 'Accepting Request...' },
    { label: 'Navigation', stepName: 'Navigation Active' }, // Custom marker
    { label: 'Ride Complete', stepName: 'Ride Completed!' },
    { label: 'Platforms Restored', stepName: 'Restoring Standby...' }
  ];

  // Helper to determine step status
  const getStepStatus = (index) => {
    if (!isPresentationActive) return 'pending';
    
    // Find active step index based on progress string
    let activeIdx = 0;
    if (presentationProgress === 'Going Online...') activeIdx = 0;
    else if (presentationProgress === 'Waiting for Ride...' || presentationProgress === 'Incoming Request!') activeIdx = 1;
    else if (presentationProgress === 'Accepting Request...') activeIdx = 2;
    else if (presentationProgress === 'Navigation Active' || activeRide) activeIdx = 3;
    else if (presentationProgress === 'Ride Completed!') activeIdx = 4;
    else if (presentationProgress === 'Restoring Standby...' || presentationProgress === 'Demo Done') activeIdx = 5;

    if (index < activeIdx) return 'completed';
    if (index === activeIdx) return 'active';
    return 'pending';
  };

  return (
    <div className="fixed right-4 top-20 z-50 flex items-start select-none pointer-events-none">
      
      {/* Collapsed floating badge toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="pointer-events-auto flex items-center justify-center w-10 h-10 bg-slate-900 border border-white/10 hover:border-white/20 text-indigo-400 rounded-l-xl shadow-2xl transition-all active:scale-95"
      >
        {isOpen ? <ChevronRight className="w-5 h-5" /> : <Sliders className="w-5 h-5 animate-pulse" />}
      </button>

      {/* Expanded Control Drawer Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 20, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className="pointer-events-auto w-80 glass-panel border border-white/10 rounded-r-2xl rounded-bl-2xl overflow-hidden shadow-2xl flex flex-col max-h-[80vh] scrollbar-thin overflow-y-auto"
          >
            {/* Header Title */}
            <div className="px-4 py-3 bg-slate-950/60 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300 font-display">
                  Demo Testing Console
                </span>
              </div>
              <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">
                Active Node
              </span>
            </div>

            {/* Content body */}
            <div className="p-4 flex flex-col gap-4 text-[11px]">
              
              {/* PRESENTATION AUTO-DEMO PROGRESS */}
              <div className="bg-indigo-600/5 border border-indigo-500/15 rounded-xl p-3 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-indigo-300 flex items-center gap-1.5 font-display">
                    <Play className="w-3.5 h-3.5 fill-indigo-400 text-indigo-400" />
                    Presentation Walkthrough
                  </span>
                  {isPresentationActive && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  )}
                </div>
                <p className="text-[10px] text-slate-400 leading-normal">
                  Execute a reliable, scripted 25-second live demo demonstrating automated availability switches.
                </p>

                {/* Checklist Step Tracker */}
                <div className="flex flex-col gap-2.5 my-1.5 border-t border-white/5 pt-2.5">
                  {presentationSteps.map((step, idx) => {
                    const status = getStepStatus(idx);
                    return (
                      <div key={idx} className="flex items-center justify-between">
                        <span className={`font-medium ${
                          status === 'completed' 
                            ? 'text-emerald-400' 
                            : status === 'active' 
                              ? 'text-indigo-300 font-bold' 
                              : 'text-slate-500'
                        }`}>
                          Step {idx + 1}: {step.label}
                        </span>
                        
                        <div className={`w-4 h-4 rounded-full flex items-center justify-center border text-[9px] ${
                          status === 'completed'
                            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                            : status === 'active'
                              ? 'border-indigo-400 animate-pulse text-indigo-400 font-bold'
                              : 'border-slate-800 text-slate-700'
                        }`}>
                          {status === 'completed' ? (
                            <Check className="w-2.5 h-2.5" strokeWidth={3} />
                          ) : status === 'active' ? (
                            '●'
                          ) : (
                            idx + 1
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  disabled={isPresentationActive}
                  onClick={onStartPresentation}
                  className={`w-full py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all text-xs font-display ${
                    isPresentationActive 
                      ? 'bg-slate-800/80 text-slate-500 cursor-not-allowed border border-white/5'
                      : 'bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white shadow-lg shadow-indigo-900/30 cursor-pointer'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 fill-white text-white" />
                  {isPresentationActive ? 'Demo Progress: Active' : 'Start Auto-Demo Pitch'}
                </button>
              </div>

              {/* RIDE REQUEST SIMULATIONS */}
              <div className="flex flex-col gap-1.5">
                <span className="font-bold text-slate-500 uppercase tracking-widest text-[9px] font-display">
                  Inject Ride Signals
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {['Ola', 'Uber', 'Rapido'].map(provider => (
                    <button
                      key={provider}
                      disabled={!masterOnline || activeRide || breakActive || networkState === 'Offline' || isPresentationActive}
                      onClick={() => onSimulateRide(provider)}
                      className={`py-2 rounded-lg font-bold transition-all active:scale-95 disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${
                        provider === 'Ola'
                          ? 'bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/20 text-yellow-300'
                          : provider === 'Uber'
                            ? 'bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-indigo-300'
                            : 'bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {provider}
                    </button>
                  ))}
                </div>
                <button
                  disabled={!activeRide || isPresentationActive}
                  onClick={onCompleteRide}
                  className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold active:scale-[0.98] transition-all disabled:opacity-45 disabled:pointer-events-none flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckIcon className="w-3.5 h-3.5" />
                  Complete Active Trip
                </button>
              </div>

              {/* NETWORK CONTROL PIPELINES */}
              <div className="flex flex-col gap-1.5">
                <span className="font-bold text-slate-500 uppercase tracking-widest text-[9px] font-display">
                  Simulate Network Signals
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {['5G', 'Weak', 'Offline'].map(mode => (
                    <button
                      key={mode}
                      disabled={isPresentationActive}
                      onClick={() => onNetworkChange(mode)}
                      className={`py-1.5 rounded-lg border font-bold active:scale-[0.95] transition-all cursor-pointer ${
                        networkState === mode
                          ? 'bg-indigo-600 border-indigo-500 text-white shadow shadow-indigo-900/30'
                          : 'bg-slate-900 border-white/5 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                  <button
                    disabled={isPresentationActive}
                    onClick={() => onNetworkChange('5G')}
                    className="py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-bold hover:bg-emerald-500/20 active:scale-[0.95] transition-all cursor-pointer"
                  >
                    Recover
                  </button>
                </div>
              </div>

              {/* COFFEE BREAK / RESET ACTION UTILITIES */}
              <div className="grid grid-cols-2 gap-2 border-t border-white/5 pt-3.5 mt-1.5">
                <button
                  disabled={!masterOnline || isPresentationActive}
                  onClick={onDriverBreak}
                  className={`py-2 rounded-lg border font-bold flex items-center justify-center gap-1.5 active:scale-[0.95] transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${
                    breakActive
                      ? 'bg-amber-600 border-amber-500 text-white animate-pulse'
                      : 'bg-slate-900 border-white/5 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Coffee className="w-3.5 h-3.5" />
                  {breakActive ? 'On Break' : 'Take Break'}
                </button>
                <button
                  onClick={onResetDemo}
                  className="py-2 rounded-lg bg-slate-900 border border-white/5 text-rose-300 font-bold flex items-center justify-center gap-1.5 hover:bg-rose-950/20 hover:border-rose-500/20 active:scale-[0.95] transition-all cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reset Demo
                </button>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

function CheckIcon(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
