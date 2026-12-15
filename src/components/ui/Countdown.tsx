"use client";

import { useEffect, useState } from "react";

interface CountdownProps {
  targetDate: string;
  label?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function calculateTimeLeft(targetDate: string): TimeLeft {
  const diff = new Date(targetDate).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}

export function Countdown({ targetDate, label = "Registration closes in" }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calculateTimeLeft(targetDate));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  if (timeLeft.expired) {
    return (
      <div className="border-t border-b border-[#232734] py-4">
        <p className="editorial-label mb-1">Deadline Status</p>
        <p className="font-mono text-[13px] text-[#7C8598]">REGISTRATION WINDOW CLOSED</p>
      </div>
    );
  }

  const units = [
    { label: "Days", value: timeLeft.days },
    { label: "Hrs", value: timeLeft.hours },
    { label: "Min", value: timeLeft.minutes },
    { label: "Sec", value: timeLeft.seconds },
  ];

  return (
    <div className="border-t border-b border-[#232734] py-4">
      <p className="editorial-label mb-3 flex items-center gap-2 text-[#FF5500]">
        <span className="w-1.5 h-1.5 bg-[#FF5500] inline-block animate-pulse" />
        {label}
      </p>
      <div className="grid grid-cols-4 divide-x divide-[#232734] border border-[#232734] bg-[#07070A]">
        {units.map((u) => (
          <div key={u.label} className="px-2 py-2.5 text-center">
            <div className="font-mono text-[22px] font-bold text-[#C8FF00] tabular-num">
              {String(u.value).padStart(2, "0")}
            </div>
            <div className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#7C8598] mt-0.5">
              {u.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
