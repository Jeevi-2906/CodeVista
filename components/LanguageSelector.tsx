"use client";

import { SUPPORTED_LANGUAGES, SupportedLanguage } from "@/lib/samples";
import { ChevronDown, Code2 } from "lucide-react";

interface LanguageSelectorProps {
  value: SupportedLanguage;
  onChange: (val: SupportedLanguage) => void;
  disabled?: boolean;
}

export function LanguageSelector({ value, onChange, disabled }: LanguageSelectorProps) {
  return (
    <div className="relative inline-block text-left">
      <div className="flex items-center gap-2">
        <label htmlFor="language-select" className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 sr-only">
          Language:
        </label>
        <div className="relative">
          <select
            id="language-select"
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value as SupportedLanguage)}
            className="appearance-none pl-8 pr-8 py-1.5 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.name} ({lang.extension})
              </option>
            ))}
          </select>
          <Code2 className="w-3.5 h-3.5 text-indigo-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
    </div>
  );
}
