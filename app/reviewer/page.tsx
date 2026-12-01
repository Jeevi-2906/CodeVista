"use client";

import { useState, useRef, useEffect } from "react";
import { WorkspaceNavbar } from "@/components/WorkspaceNavbar";
import { Footer } from "@/components/Footer";
import { CodeEditor } from "@/components/CodeEditor";
import { LanguageSelector } from "@/components/LanguageSelector";
import { ReviewPanel } from "@/components/ReviewPanel";
import { LoadingState } from "@/components/LoadingState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { SUPPORTED_LANGUAGES, SupportedLanguage, SAMPLE_CODES } from "@/lib/samples";
import { MAX_CODE_LENGTH, validateReviewInput } from "@/lib/validation";
import { saveHistoryItem, getHistoryItemById } from "@/lib/history";
import {
  ArrowRight,
  Trash2,
  FileCode,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";

export default function ReviewerPage() {
  const [language, setLanguage] = useState<SupportedLanguage>("python");
  const [code, setCode] = useState<string>(SAMPLE_CODES.python.code);
  const [reviewText, setReviewText] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [samplesDropdownOpen, setSamplesDropdownOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Load saved review if navigated from /history?id=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const isNew = params.get("new");

    const timer = setTimeout(() => {
      if (id) {
        const item = getHistoryItemById(id);
        if (item) {
          const validLang = SUPPORTED_LANGUAGES.some((l) => l.id === item.language)
            ? (item.language as SupportedLanguage)
            : "python";
          setLanguage(validLang);
          setCode(item.code);
          setReviewText(item.review);
          setErrorMessage(null);
          showToast("Loaded saved review from history");
        }
      } else if (isNew === "1") {
        setReviewText("");
        setErrorMessage(null);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const handleLanguageChange = (newLang: SupportedLanguage) => {
    setLanguage(newLang);
    if (!code.trim() || Object.values(SAMPLE_CODES).some((s) => s.code.trim() === code.trim())) {
      setCode(SAMPLE_CODES[newLang].code);
      showToast(`Loaded ${SUPPORTED_LANGUAGES.find((l) => l.id === newLang)?.name} sample`);
    }
  };

  const handleClearCode = () => {
    if (!code.trim()) return;
    if (window.confirm("Are you sure you want to clear the editor?")) {
      setCode("");
      showToast("Editor cleared");
    }
  };

  const handleLoadSample = (langId: SupportedLanguage) => {
    setLanguage(langId);
    setCode(SAMPLE_CODES[langId].code);
    setSamplesDropdownOpen(false);
    showToast(`Loaded sample for ${SUPPORTED_LANGUAGES.find((l) => l.id === langId)?.name}`);
  };

  const handleReviewCode = async () => {
    const validation = validateReviewInput(code, language);
    if (!validation.isValid) {
      setErrorMessage(validation.error || "Invalid input.");
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);
    setIsStreaming(true);
    setReviewText("");

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let errDesc = `Server returned status ${response.status} (${response.statusText})`;
        try {
          const errJson = await response.json();
          if (errJson && errJson.error) {
            errDesc = errJson.error;
          }
        } catch {
          // ignore json parse error
        }
        throw new Error(errDesc);
      }

      if (!response.body) {
        throw new Error("Readable stream is not supported in this browser or environment.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let accumulated = "";

      setIsLoading(false);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        accumulated += chunk;
        setReviewText((prev) => prev + chunk);
      }

      setIsStreaming(false);

      if (accumulated.trim().length > 0) {
        saveHistoryItem({
          language,
          code,
          review: accumulated,
        });
        showToast("Review completed and saved to history!");
      }
    } catch (err: unknown) {
      const errorObj = err as { name?: string; message?: string };
      if (errorObj?.name === "AbortError") {
        console.log("Review request aborted by user");
        return;
      }
      console.error("Review request error:", err);
      setErrorMessage(errorObj?.message || "An unexpected error occurred while reviewing the code.");
      setIsStreaming(false);
      setIsLoading(false);
    }
  };

  const charCount = code.length;
  const isNearLimit = charCount > MAX_CODE_LENGTH * 0.85;
  const isOverLimit = charCount > MAX_CODE_LENGTH;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100">
      <WorkspaceNavbar />

      {/* Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Workspace Header matching approved design */}
        <div className="pb-6 space-y-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-[#8b85f7]">
            YOUR WORKSPACE
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Code Reviewer
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Paste your code and stream structured AI feedback in real time.
          </p>
        </div>

        {/* Error message banner if any */}
        {errorMessage && (
          <div className="mb-6">
            <ErrorMessage
              error={errorMessage}
              onRetry={handleReviewCode}
              onDismiss={() => setErrorMessage(null)}
            />
          </div>
        )}

        {/* 2-Column Split Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* ================= LEFT PANEL: Code Input ================= */}
          <div className="flex flex-col h-[520px] lg:h-[600px] bg-white dark:bg-[#0f1523] rounded-2xl border border-slate-200 dark:border-slate-800/90 shadow-xs p-4 sm:p-5 space-y-3.5">
            {/* Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center gap-2">
                <LanguageSelector
                  value={language}
                  onChange={handleLanguageChange}
                  disabled={isStreaming || isLoading}
                />
              </div>

              {/* Sample Code Dropdown & Clear */}
              <div className="flex items-center gap-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setSamplesDropdownOpen(!samplesDropdownOpen)}
                    disabled={isStreaming || isLoading}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161e31] text-slate-700 dark:text-slate-300 hover:border-indigo-400 dark:hover:border-[#8b85f7]/60 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <FileCode className="w-3.5 h-3.5 text-[#8b85f7]" />
                    <span className="hidden sm:inline">Samples</span>
                    <ChevronDown className="w-3 h-3 text-slate-400" />
                  </button>

                  {samplesDropdownOpen && (
                    <div className="absolute right-0 mt-1 w-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111726] shadow-xl py-1 z-30 animate-in fade-in zoom-in-95 duration-100">
                      <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                        Load Sample Snippet
                      </div>
                      <div className="max-h-60 overflow-y-auto py-1">
                        {SUPPORTED_LANGUAGES.map((lang) => {
                          const sample = SAMPLE_CODES[lang.id];
                          return (
                            <button
                              key={lang.id}
                              type="button"
                              onClick={() => handleLoadSample(lang.id)}
                              className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors block cursor-pointer"
                            >
                              <div className="font-semibold text-slate-800 dark:text-slate-200">
                                {sample.name}
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">
                                {sample.description}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleClearCode}
                  disabled={isStreaming || isLoading || !code}
                  title="Clear source code"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161e31] text-slate-600 dark:text-slate-300 hover:text-rose-600 hover:border-rose-300 dark:hover:border-rose-800/60 transition-colors disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              </div>
            </div>

            {/* Monaco Code Editor */}
            <div className="flex-1 min-h-0 flex flex-col">
              <CodeEditor
                code={code}
                onChange={setCode}
                language={language}
                disabled={isStreaming || isLoading}
              />
            </div>

            {/* Bottom Editor Bar: Counter & Submit */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2 text-xs">
                <span
                  className={`font-mono ${
                    isOverLimit
                      ? "text-rose-600 font-bold"
                      : isNearLimit
                      ? "text-amber-500 font-semibold"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {charCount.toLocaleString()} / {MAX_CODE_LENGTH.toLocaleString()} chars
                </span>
                {isOverLimit && (
                  <span className="text-[11px] text-rose-500 font-medium">Exceeds limit</span>
                )}
              </div>

              <button
                type="button"
                onClick={handleReviewCode}
                disabled={isStreaming || isLoading}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg text-white bg-[#8b85f7] hover:bg-[#7c75f2] shadow-sm shadow-indigo-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>{isLoading ? "Initiating..." : isStreaming ? "Analyzing..." : "Review Code"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ================= RIGHT PANEL: AI Review Results ================= */}
          <div className="flex flex-col h-[520px] lg:h-[600px] min-h-0">
            {isLoading && !reviewText ? (
              <div className="h-full flex items-center justify-center bg-white dark:bg-[#0f1523] rounded-2xl border border-slate-200 dark:border-slate-800/90 shadow-xs">
                <LoadingState message="Analyzing source code with Gemini..." />
              </div>
            ) : (
              <ReviewPanel
                reviewText={reviewText}
                isStreaming={isStreaming}
                language={language}
                onRegenerate={handleReviewCode}
                onReset={() => {
                  if (abortControllerRef.current) {
                    abortControllerRef.current.abort();
                  }
                  setReviewText("");
                  setErrorMessage(null);
                  setIsLoading(false);
                  setIsStreaming(false);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            )}
          </div>
        </div>
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xl border border-slate-800 dark:border-slate-200 text-xs font-semibold animate-in fade-in slide-in-from-bottom-2 duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      <Footer />
    </div>
  );
}
