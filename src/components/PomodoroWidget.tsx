"use client";

import { useState, useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import { Timer, XCircle, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export default function PomodoroWidget() {
  const currentUser = useAppStore(state => state.currentUser);
  const startDeepWork = useAppStore(state => state.startDeepWork);
  const stopDeepWork = useAppStore(state => state.stopDeepWork);

  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [showOptions, setShowOptions] = useState(false);

  // Re-sync timer every second
  useEffect(() => {
    if (!currentUser?.deepWork?.active) {
      if (timeLeft !== 0) setTimeLeft(0);
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const end = currentUser.deepWork!.endTime;
      const diff = Math.max(0, Math.floor((end - now) / 1000));
      
      setTimeLeft(diff);

      if (diff === 0) {
        stopDeepWork();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [currentUser?.deepWork, stopDeepWork, timeLeft]);

  if (!currentUser) return null;

  const isActive = currentUser.deepWork?.active && timeLeft > 0;

  const handleStart = (minutes: number) => {
    startDeepWork(minutes);
    setShowOptions(false);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative">
      {!isActive ? (
        <div className="flex items-center gap-2">
          {showOptions ? (
            <div className="flex bg-card border border-primary/50 p-1 rounded-xl shadow-lg absolute right-0 top-0 w-max z-20 animate-slide-in">
              <button onClick={() => handleStart(25)} className="px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10 rounded-lg transition-colors">25 dk</button>
              <button onClick={() => handleStart(45)} className="px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10 rounded-lg transition-colors">45 dk</button>
              <button onClick={() => setShowOptions(false)} className="px-2 text-secondary-foreground hover:text-danger"><XCircle size={14}/></button>
            </div>
          ) : (
            <button
              onClick={() => setShowOptions(true)}
              className="flex items-center text-xs font-medium px-4 py-2 bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-xl transition-all cursor-pointer"
            >
              <Timer size={14} className="mr-2" />
              Odak Modu Başlat
            </button>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-3 bg-indigo-600 text-white px-4 py-2 rounded-xl shadow-md border border-indigo-500 animate-pulse-slow">
          <Timer size={16} className="animate-spin-slow" />
          <div className="flex flex-col items-center justify-center font-mono font-bold leading-none">
            <span className="text-[10px] opacity-70 mb-0.5">DEEP WORK</span>
            <span className="text-sm">{formatTime(timeLeft)}</span>
          </div>
          <button onClick={stopDeepWork} className="ml-2 p-1 hover:bg-white/20 rounded-full transition-colors" title="Bitir">
            <XCircle size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
