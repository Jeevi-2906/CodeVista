"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Code2 } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function WorkspaceNavbar() {
  const pathname = usePathname();
  const isReviewer = pathname === "/reviewer";
  const isHistory = pathname === "/history";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#0b0f19]/95 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand + Workspace Tabs */}
        <div className="flex items-center gap-4 sm:gap-7">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#8b85f7] hover:bg-[#7c75f2] flex items-center justify-center text-white shadow-xs transition-colors">
              <Code2 className="w-4.5 h-4.5" />
            </div>
            <span className="font-bold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white">
              CodeVista
            </span>
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2" aria-label="Workspace navigation">
            <Link
              href="/reviewer"
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                isReviewer
                  ? "bg-slate-200/80 dark:bg-[#182032] text-slate-900 dark:text-white shadow-2xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50"
              }`}
            >
              Code Reviewer
            </Link>
            <Link
              href="/history"
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                isHistory
                  ? "bg-slate-200/80 dark:bg-[#182032] text-slate-900 dark:text-white shadow-2xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50"
              }`}
            >
              Review History
            </Link>
          </nav>
        </div>

        {/* Right: Theme Toggle + CV Home Link */}
        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle />
          <Link
            href="/"
            title="CodeVista Home"
            aria-label="Go to CodeVista Home"
            className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700/80 bg-slate-100 dark:bg-[#141a2b] text-slate-700 dark:text-slate-300 hover:border-indigo-400 dark:hover:border-indigo-500/70 hover:text-indigo-600 dark:hover:text-white text-xs font-semibold flex items-center justify-center transition-colors"
          >
            CV
          </Link>
        </div>
      </div>
    </header>
  );
}
