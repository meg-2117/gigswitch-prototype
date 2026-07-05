import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Play, CheckCircle2, PauseCircle, Compass } from 'lucide-react';

export default function Timeline({ logs }) {
  
  const getIcon = (type) => {
    switch (type) {
      case 'alert':
        return <Zap className="w-3.5 h-3.5 text-amber-400" />;
      case 'mutex':
        return <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />;
      case 'pause':
        return <PauseCircle className="w-3.5 h-3.5 text-rose-400" />;
      case 'navigation':
        return <Compass className="w-3.5 h-3.5 text-emerald-400" />;
      case 'complete':
        return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />;
      default:
        return <Play className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  return (
    <div className="w-full glass-panel rounded-2xl p-4 border border-white/10 select-none">
      <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
        <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-widest flex items-center gap-1.5 font-display">
          <Zap className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          Automation Core Log
        </h3>
        <span className="text-[9px] font-semibold text-slate-500 bg-slate-900/60 px-2 py-0.5 rounded border border-white/5">
          Live Events
        </span>
      </div>

      <div className="max-h-[140px] overflow-y-auto pr-1 flex flex-col gap-3 scrollbar-thin">
        <AnimatePresence initial={false}>
          {logs.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-6 text-slate-500 text-[11px]"
            >
              Listening for automation events...
            </motion.div>
          ) : (
            logs.slice(0).reverse().map((log, index) => (
              <motion.div
                key={log.id || index}
                initial={{ opacity: 0, x: -10, y: -5 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: "spring", damping: 15, stiffness: 200 }}
                className="flex gap-3 text-[11px] items-start"
              >
                {/* Timeline Dot & Line */}
                <div className="flex flex-col items-center mt-0.5">
                  <div className="p-1 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center shadow-lg">
                    {getIcon(log.type)}
                  </div>
                  {index < logs.length - 1 && (
                    <div className="w-[1px] h-6 bg-slate-800" />
                  )}
                </div>

                {/* Log Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-300 truncate">{log.title}</span>
                    <span className="text-[9px] font-mono text-indigo-400 shrink-0">{log.time}</span>
                  </div>
                  {log.desc && (
                    <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1 leading-relaxed">
                      {log.desc}
                    </p>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
