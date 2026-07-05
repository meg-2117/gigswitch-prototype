import React, { useState, useEffect } from 'react';
import { Signal, WifiOff, Battery, Shield, ShieldCheck, User } from 'lucide-react';

export default function MobileFrame({ children, networkState, masterOnline }) {
  const [time, setTime] = useState('');

  // Clock ticks
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      let hours = date.getHours();
      let minutes = date.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      minutes = minutes < 10 ? '0' + minutes : minutes;
      setTime(`${hours}:${minutes} ${ampm}`);
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Network State configurations
  const getNetworkDetails = () => {
    switch (networkState) {
      case '5G':
        return {
          icon: <Signal className="w-4 h-4 text-emerald-400" />,
          label: '5G (Connected)',
          badgeColor: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
        };
      case 'Weak':
        return {
          icon: <Signal className="w-4 h-4 text-amber-500 opacity-60 animate-pulse" />,
          label: '3G (Weak Signal)',
          badgeColor: 'bg-amber-500/10 border-amber-500/20 text-amber-400'
        };
      case 'Offline':
      default:
        return {
          icon: <WifiOff className="w-4 h-4 text-rose-500" />,
          label: 'Disconnected',
          badgeColor: 'bg-rose-500/10 border-rose-500/20 text-rose-400'
        };
    }
  };

  const net = getNetworkDetails();

  return (
    <div className="w-full h-screen bg-slate-950 flex flex-col relative overflow-hidden tech-grid selection:bg-indigo-600/30 selection:text-white">
      {/* Dynamic Glowing background orbs for aesthetic depth */}
      <div className="glow-orb w-[500px] h-[500px] bg-indigo-500/5 top-[-100px] left-[10%] animate-pulse" />
      <div className="glow-orb w-[450px] h-[450px] bg-purple-500/5 bottom-[-100px] right-[15%] animate-pulse" style={{ animationDelay: '1.5s' }} />

      {/* TOP NAVIGATION BAR */}
      <header className="relative z-40 w-full h-16 border-b border-white/5 bg-slate-950/60 backdrop-blur-md px-6 flex items-center justify-between select-none">
        
        {/* Left Side: Logo & Tagline */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/10 flex items-center justify-center border border-indigo-500/25">
              <ZapIcon className="w-5 h-5 text-indigo-400 fill-indigo-400/10" />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-100 font-display tracking-tight flex items-center gap-1">
                <span>⚡</span> GigSwitch
              </h1>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wide font-sans">
                Operations Console
              </p>
            </div>
          </div>
          <div className="hidden md:block w-[1px] h-6 bg-slate-800" />
          <span className="hidden md:inline-block text-[11px] font-bold text-slate-400 tracking-wider uppercase font-display bg-slate-900/60 px-3 py-1 rounded-full border border-white/5">
            One Click. Zero Distractions.
          </span>
        </div>

        {/* Center/Right Side: Live Status Indicators */}
        <div className="flex items-center gap-4 text-xs font-semibold">
          
          {/* Driver Automation Status Badge */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] ${
            masterOnline 
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
              : 'bg-slate-900 border-white/5 text-slate-500'
          }`}>
            {masterOnline ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Distraction Shield Active</span>
              </>
            ) : (
              <>
                <Shield className="w-3.5 h-3.5 text-slate-500" />
                <span>Console Standby</span>
              </>
            )}
          </div>

          {/* Network Strength */}
          <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] ${net.badgeColor}`}>
            {net.icon}
            <span>{net.label}</span>
          </div>

          {/* Dynamic Clock */}
          <div className="text-slate-300 font-mono tracking-tight bg-slate-900/60 border border-white/5 px-3 py-1.5 rounded-full hidden sm:block">
            {time}
          </div>

          {/* Profile Card Mock */}
          <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-white/10">
              <User className="w-4 h-4 text-slate-300" />
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-[11px] font-bold text-slate-200">Captain John Doe</p>
              <div className="flex items-center gap-1 text-[9px] text-slate-500">
                <span className="text-amber-400 font-bold">★ 4.90</span>
                <span>• Fleet Operator</span>
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* VIEWPORT AREA */}
      <main className="flex-1 w-full relative flex flex-col overflow-y-auto">
        {children}
      </main>

    </div>
  );
}

function ZapIcon(props) {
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
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}
