"use client";

import { useEffect, useState } from "react";
import { Hourglass, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface CountdownHourglassProps {
  createdAt: number;
  period: "Daily" | "Weekly";
  status: string;
}

const PERIOD_MS = {
  Daily: 24 * 60 * 60 * 1000,
  Weekly: 7 * 24 * 60 * 60 * 1000,
};

export default function CountdownHourglass({ createdAt, period, status }: CountdownHourglassProps) {
  const [timeLeft, setTimeLeft] = useState<{ expired: boolean; text: string; ratio: number }>({
    expired: false,
    text: "",
    ratio: 1,
  });

  useEffect(() => {
    if (status === "Completed") return;

    const calculateTime = () => {
      const expiresAt = createdAt + PERIOD_MS[period];
      const now = Date.now();
      const diff = expiresAt - now;

      if (diff <= 0) {
        setTimeLeft({ expired: true, text: "Süresi Doldu", ratio: 0 });
        return;
      }

      const totalHours = Math.floor(diff / (1000 * 60 * 60));
      const days = Math.floor(totalHours / 24);
      const hours = totalHours % 24;
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      let text = "";
      if (days > 0) {
        text = `Son ${days} Gün!`;
      } else if (hours > 0) {
        text = `Son ${hours} Saat!`;
      } else {
        text = `Son ${minutes} Dk!`;
      }

      setTimeLeft({
        expired: false,
        text,
        ratio: diff / PERIOD_MS[period],
      });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 60000); // update every minute
    return () => clearInterval(interval);
  }, [createdAt, period, status]);

  if (status === "Completed") return null;

  const isWarning = !timeLeft.expired && timeLeft.ratio < 0.2; // Less than 20% time left

  return (
    <div
      className={cn(
        "flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full mt-2 transition-colors",
        timeLeft.expired
          ? "bg-danger/20 text-danger"
          : isWarning
          ? "bg-orange-500/20 text-orange-500 animate-pulse"
          : "bg-secondary/50 text-secondary-foreground"
      )}
    >
      {timeLeft.expired ? (
        <AlertCircle size={10} className="mr-1" />
      ) : (
        <Hourglass size={10} className="mr-1" />
      )}
      {timeLeft.text}
    </div>
  );
}
