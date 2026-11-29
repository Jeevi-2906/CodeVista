"use client";

import { Loader2, Sparkles, Shield, Cpu, Bug, Layers } from "lucide-react";
import { useEffect, useState } from "react";

const steps = [
  { icon: Cpu, label: "Parsing syntax and structure..." },
  { icon: Bug, label: "Scanning for edge cases and logical bugs..." },
  { icon: Layers, label: "Evaluating code quality and maintainability..." },
  { icon: Shield, label: "Checking security vulnerabilities..." },
  { icon: Sparkles, label: "Synthesizing refactored code and explanations..." },
];

export function LoadingState({ message = "AI Code Review in progress..." }: { message?: string }) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  const ActiveIcon = steps[currentStep].icon;

  return (
    <div className="w-full py-10 px-6 flex flex-col items-center justify-center text-center">
      <div className="relative mb-6">
        {/* Pulsing ring */}
        <div className="absolute inset-0 rounded-full bg-indigo-500/20 animate-ping duration-1000" />
        <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-sky-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <Loader2 className="w-7 h-7 text-white animate-spin" />
        </div>
      </div>

      <div className="space-y-2 max-w-sm">
        <h4 className="text-base font-semibold text-slate-900 dark:text-white flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
          {message}
        </h4>
        <div className="flex items-center justify-center gap-2 text-xs text-indigo-600 dark:text-indigo-400 font-medium transition-all">
          <ActiveIcon className="w-3.5 h-3.5" />
          <span>{steps[currentStep].label}</span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Streaming response tokens live from Google Gemini API...
        </p>
      </div>
    </div>
  );
}
