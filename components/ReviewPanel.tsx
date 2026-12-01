"use client";

import React, { useState, ComponentPropsWithoutRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Copy,
  Check,
  Download,
  RotateCcw,
  Sparkles,
  Bug,
  Shield,
  Zap,
  Layers,
  Code2,
  Lightbulb,
  PlusCircle,
} from "lucide-react";

interface ReviewPanelProps {
  reviewText: string;
  isStreaming: boolean;
  onRegenerate: () => void;
  onReset: () => void;
  language: string;
}

// Code block with its own independent copy state
function CodeBlockWithCopy({ language, codeString }: { language: string; codeString: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code snippet:", err);
    }
  };

  return (
    <div className="relative my-4 rounded-xl overflow-hidden border border-slate-700/80 dark:border-slate-800 bg-[#0d1117] text-slate-100 shadow-md">
      <div className="px-4 py-2 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <span className="font-mono font-semibold uppercase tracking-wider text-indigo-400">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-0.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 font-mono text-xs overflow-x-auto leading-relaxed">
        <code>{codeString}</code>
      </pre>
    </div>
  );
}

export function ReviewPanel({
  reviewText,
  isStreaming,
  onRegenerate,
  onReset,
  language,
}: ReviewPanelProps) {
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Extract improved code blocks from markdown if present
  const extractImprovedCode = (text: string): string => {
    const improvedSection = text.split(/###?\s*7?\.\s*Improved Code/i)[1] || text;
    const match = improvedSection.match(/```[a-zA-Z]*\n([\s\S]*?)```/);
    if (match && match[1]) {
      return match[1].trim();
    }
    const anyMatch = text.match(/```[a-zA-Z]*\n([\s\S]*?)```/);
    return anyMatch && anyMatch[1] ? anyMatch[1].trim() : "";
  };

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(reviewText);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleCopyImprovedCode = async () => {
    const code = extractImprovedCode(reviewText);
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch (err) {
      console.error("Failed to copy improved code:", err);
    }
  };

  const handleDownloadReport = () => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const content = `===========================================================\nCODEVISTA AI CODE REVIEW REPORT\nLanguage: ${language.toUpperCase()}\nDate: ${new Date().toLocaleString()}\nPlatform: CodeVista - AI Code Reviewer\n===========================================================\n\n${reviewText}\n\n===========================================================\nNotice: Static AI Analysis. Code was not compiled or executed.\n===========================================================`;

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `codevista-review-${language}-${timestamp}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const improvedCodeAvailable = Boolean(extractImprovedCode(reviewText));

  if (!reviewText && !isStreaming) {
    return (
      <div className="w-full h-full min-h-[420px] flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/40 dark:bg-slate-900/30">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4 shadow-xs">
          <Sparkles className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">
          No Review Generated Yet
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mt-1.5 leading-relaxed">
          Paste or write your source code in the left editor and click{" "}
          <span className="font-semibold text-indigo-600 dark:text-indigo-400">
            &ldquo;Review Code&rdquo;
          </span>{" "}
          to receive an in-depth AI analysis with bugs, performance, and security insights.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-0 flex flex-col bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
      {/* Top action toolbar */}
      <div className="p-3.5 sm:px-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            AI Code Review
          </span>
          {isStreaming && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 animate-pulse">
              Streaming...
            </span>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center flex-wrap gap-1.5 text-xs">
          {improvedCodeAvailable && (
            <button
              type="button"
              onClick={handleCopyImprovedCode}
              title="Copy improved code block"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-300 transition-colors shadow-2xs"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Code2 className="w-3.5 h-3.5 text-indigo-500" />}
              <span>{copiedCode ? "Code Copied!" : "Copy Improved Code"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyAll}
            title="Copy complete review text"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-300 transition-colors shadow-2xs"
          >
            {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedAll ? "Copied All!" : "Copy Review"}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadReport}
            title="Download report as .txt"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-300 transition-colors shadow-2xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download</span>
          </button>

          <button
            type="button"
            onClick={onRegenerate}
            disabled={isStreaming}
            title="Regenerate review"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-300 disabled:opacity-50 transition-colors shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Regenerate</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={isStreaming}
            title="Review another snippet"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-300 disabled:opacity-50 transition-colors shadow-2xs"
          >
            <PlusCircle className="w-3.5 h-3.5 text-sky-500" />
            <span className="hidden sm:inline">New Review</span>
          </button>
        </div>
      </div>

      {/* Structured Review Content */}
      <div className="flex-1 min-h-0 p-5 sm:p-7 overflow-y-auto space-y-6 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => (
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-500" />
                {children}
              </h1>
            ),
            h2: ({ children }) => {
              const text = String(children);
              let icon = <Layers className="w-4 h-4 text-indigo-500" />;
              let badgeColor = "border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200";

              if (/bug|error/i.test(text)) {
                icon = <Bug className="w-4 h-4 text-rose-500" />;
                badgeColor = "border-rose-200 dark:border-rose-900/80 bg-rose-50/60 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200";
              } else if (/performance|speed|optimization/i.test(text)) {
                icon = <Zap className="w-4 h-4 text-amber-500" />;
                badgeColor = "border-amber-200 dark:border-amber-900/80 bg-amber-50/60 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200";
              } else if (/security|vulnerability|safe/i.test(text)) {
                icon = <Shield className="w-4 h-4 text-emerald-500" />;
                badgeColor = "border-emerald-200 dark:border-emerald-900/80 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200";
              } else if (/improved code|recommend/i.test(text)) {
                icon = <Code2 className="w-4 h-4 text-violet-500" />;
                badgeColor = "border-violet-200 dark:border-violet-900/80 bg-violet-50/60 dark:bg-violet-950/30 text-violet-900 dark:text-violet-200";
              } else if (/recommend/i.test(text)) {
                icon = <Lightbulb className="w-4 h-4 text-sky-500" />;
                badgeColor = "border-sky-200 dark:border-sky-900/80 bg-sky-50/60 dark:bg-sky-950/30 text-sky-900 dark:text-sky-200";
              }

              return (
                <div className={`mt-6 mb-3 p-3 rounded-xl border flex items-center gap-2.5 font-bold text-base ${badgeColor}`}>
                  {icon}
                  <span>{children}</span>
                </div>
              );
            },
            h3: ({ children }) => (
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-4 mb-2 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                {children}
              </h3>
            ),
            p: ({ children }) => <p className="mb-3 leading-relaxed text-slate-700 dark:text-slate-300">{children}</p>,
            ul: ({ children }) => <ul className="mb-4 pl-5 list-disc space-y-1.5 text-slate-700 dark:text-slate-300">{children}</ul>,
            ol: ({ children }) => <ol className="mb-4 pl-5 list-decimal space-y-1.5 text-slate-700 dark:text-slate-300">{children}</ol>,
            li: ({ children }) => <li className="pl-1 leading-relaxed">{children}</li>,
            blockquote: ({ children }) => (
              <blockquote className="my-3 pl-4 border-l-3 border-indigo-500 dark:border-indigo-400 bg-indigo-50/40 dark:bg-indigo-950/20 py-2 pr-3 rounded-r-lg text-slate-700 dark:text-slate-300 italic">
                {children}
              </blockquote>
            ),
            code: ({ inline, className, children, ...props }: ComponentPropsWithoutRef<"code"> & { inline?: boolean }) => {
              const match = /language-(\w+)/.exec(className || "");
              const codeString = String(children).replace(/\n$/, "");

              if (!inline && (match || codeString.includes("\n"))) {
                return (
                  <CodeBlockWithCopy
                    language={match ? match[1] : language}
                    codeString={codeString}
                  />
                );
              }

              return (
                <code
                  className="px-1.5 py-0.5 rounded-md font-mono text-xs bg-slate-100 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 border border-slate-200 dark:border-slate-700/60"
                  {...props}
                >
                  {children}
                </code>
              );
            },
          }}
        >
          {reviewText}
        </ReactMarkdown>

        {isStreaming && (
          <div className="inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 font-mono animate-pulse">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
            Writing next section...
          </div>
        )}
      </div>
    </div>
  );
}
