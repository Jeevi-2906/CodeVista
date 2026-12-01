"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { WorkspaceNavbar } from "@/components/WorkspaceNavbar";
import { Footer } from "@/components/Footer";
import {
  ReviewHistoryItem,
  clearAllHistory,
  deleteHistoryItem,
  getCodePreviewLine,
  getHistory,
} from "@/lib/history";
import { SUPPORTED_LANGUAGES } from "@/lib/samples";
import {
  AlertCircle,
  ArrowRight,
  Clock,
  Code2,
  FileText,
  Search,
  Trash2,
  X,
} from "lucide-react";

const emptySubscribe = () => () => {};

function getLanguageDisplayName(langId: string): string {
  const found = SUPPORTED_LANGUAGES.find((l) => l.id === langId.toLowerCase());
  return found ? found.name : langId.charAt(0).toUpperCase() + langId.slice(1);
}

function getScoreColorClass(score: number): string {
  if (score >= 75) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 50) return "text-amber-600 dark:text-amber-400";
  return "text-rose-600 dark:text-rose-400";
}

export default function HistoryPage() {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [history, setHistory] = useState<ReviewHistoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setHistory(getHistory());
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return history;
    return history.filter((item) => {
      const title = (item.title || "").toLowerCase();
      const lang = item.language.toLowerCase();
      const code = item.code.toLowerCase();
      return title.includes(q) || lang.includes(q) || code.includes(q);
    });
  }, [history, searchQuery]);

  const handleDelete = (id: string) => {
    const updated = deleteHistoryItem(id);
    setHistory(updated);
  };

  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to clear all saved reviews? This cannot be undone.")) {
      clearAllHistory();
      setHistory([]);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100">
      <WorkspaceNavbar />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-8">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-[#8b85f7]">
              YOUR WORKSPACE
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Review history
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Previous review examples, together in one place.
            </p>
          </div>

          <Link
            href="/reviewer?new=1"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#8b85f7] hover:bg-[#7c75f2] shadow-sm shadow-indigo-500/20 active:scale-[0.98] transition-all self-start sm:self-auto"
          >
            <span>New review</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Sub-toolbar Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>
              {mounted
                ? `${filteredHistory.length} ${filteredHistory.length === 1 ? "review" : "reviews"}`
                : "Loading reviews..."}
            </span>
            {mounted && history.length > 0 && (
              <>
                <span className="text-slate-300 dark:text-slate-700">&bull;</span>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 transition-colors font-medium cursor-pointer"
                >
                  Clear all
                </button>
              </>
            )}
          </div>

          {/* Search / Filter Pill */}
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Saved reviews"
              aria-label="Filter saved reviews"
              className="pl-8 pr-7 py-1.5 w-44 sm:w-52 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111726] text-slate-800 dark:text-slate-200 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 dark:focus:border-[#8b85f7] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* History Rows List */}
        {!mounted ? (
          <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80">
            Loading saved reviews...
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="py-16 px-6 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-[#0f1523]/60 space-y-3">
            <div className="w-12 h-12 rounded-xl mx-auto bg-indigo-50 dark:bg-[#161e31] border border-indigo-200/60 dark:border-slate-800 flex items-center justify-center text-indigo-600 dark:text-[#8b85f7]">
              <FileText className="w-6 h-6" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {searchQuery ? "No matching reviews found" : "No review history yet"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              {searchQuery
                ? "Try clearing your search filter to see all saved reviews."
                : "Completed AI code reviews are automatically saved locally in your browser so you can revisit them anytime."}
            </p>
            <div className="pt-2">
              <Link
                href="/reviewer?new=1"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#8b85f7] hover:bg-[#7c75f2] transition-colors"
              >
                <span>Start a review</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="border-t border-b border-slate-200 dark:border-slate-800/80 divide-y divide-slate-200 dark:divide-slate-800/80">
            {filteredHistory.map((item) => {
              const langName = getLanguageDisplayName(item.language);
              const previewLine = getCodePreviewLine(item.code);
              const formattedDate = new Date(item.timestamp).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              });

              return (
                <div
                  key={item.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:bg-slate-100/50 dark:hover:bg-[#111726]/60 px-2 sm:px-3 -mx-2 sm:-mx-3 rounded-xl transition-colors"
                >
                  {/* Left: Icon + Snippet Metadata */}
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-[#141a2b] border border-indigo-200/60 dark:border-slate-800 flex items-center justify-center text-indigo-600 dark:text-[#8b85f7] shrink-0 mt-0.5">
                      <Code2 className="w-5 h-5" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {item.title || `${item.language.toUpperCase()} review snippet`}
                        </h2>
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-200/70 dark:bg-[#1a2234] text-slate-700 dark:text-slate-300 border border-slate-300/60 dark:border-slate-700/60">
                          {langName}
                        </span>
                      </div>

                      <p className="font-mono text-xs text-slate-500 dark:text-slate-400 truncate max-w-xl">
                        {previewLine}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-0.5">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {formattedDate}
                        </span>

                        {typeof item.issueCount === "number" && (
                          <span className="inline-flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
                            {item.issueCount} {item.issueCount === 1 ? "issue" : "issues"}
                          </span>
                        )}

                        {typeof item.score === "number" && (
                          <span className={`font-semibold ${getScoreColorClass(item.score)}`}>
                            Score {item.score}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: View Review & Delete */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <Link
                      href={`/reviewer?id=${encodeURIComponent(item.id)}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121827] text-slate-800 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-[#8b85f7]/60 hover:text-indigo-600 dark:hover:text-white transition-colors shadow-2xs"
                    >
                      <span>View review</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      title="Delete review"
                      aria-label={`Delete ${item.title || "review"}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* LocalStorage Transparency Notice */}
        <p className="mt-6 text-xs text-slate-500 dark:text-slate-500 text-center">
          Review history is stored locally in your browser&apos;s localStorage and is not synchronized across devices.
        </p>
      </main>

      <Footer />
    </div>
  );
}
