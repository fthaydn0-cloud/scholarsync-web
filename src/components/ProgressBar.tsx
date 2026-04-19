"use client";

import { useAppStore } from "@/store/useAppStore";
import { useMemo, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import confetti from "canvas-confetti";

interface ProgressBarProps {
  userId: string;
  title: string;
}

export default function ProgressBar({ userId, title }: ProgressBarProps) {
  const tasks = useAppStore((state) => state.tasks);
  
  const userTasks = useMemo(() => tasks.filter((t) => t.ownerId === userId), [tasks, userId]);
  const completedTasks = userTasks.filter((t) => t.status === 'Completed').length;
  
  const percentage = userTasks.length === 0 ? 0 : Math.round((completedTasks / userTasks.length) * 100);

  const prevPercentage = useRef(percentage);

  useEffect(() => {
    // Only fire confetti if we just reached 100% (prevent firing on mount if already 100)
    if (percentage === 100 && prevPercentage.current < 100) {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#22c55e', '#3b82f6', '#f97316', '#a855f7', '#ec4899']
      });
    }
    prevPercentage.current = percentage;
  }, [percentage]);

  return (
    <div className="bg-card p-6 rounded-2xl border border-border shadow-md flex flex-col justify-center space-y-4">
      <div className="flex justify-between items-end">
        <h3 className="font-semibold text-lg text-card-foreground">{title}</h3>
        <span className="text-2xl font-bold text-primary">{percentage}%</span>
      </div>
      
      <div className="w-full bg-background rounded-full h-4 overflow-hidden relative">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-1000 ease-out bg-gradient-to-r",
            percentage === 100 ? "from-success to-emerald-400" : "from-primary to-indigo-400"
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="text-xs text-secondary-foreground/60 text-right">
        {completedTasks} / {userTasks.length} Görev Tamamlandı
      </p>
    </div>
  );
}
