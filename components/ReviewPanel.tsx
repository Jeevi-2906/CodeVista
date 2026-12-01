"use client";

import React, { useState, ComponentPropsWithoutRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { extractReviewMetrics } from "@/lib/history";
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
    <div className="relative my-4 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0d1117] text-slate-100 shadow-sm">
      <div className="px-4 py-2 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <span className="font-mono font-semibold uppercase tracking-wider text-[#8b85f7]">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-0.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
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

  const { score, issueCount } = extractReviewMetrics(reviewText);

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
      <div className="w-full h-full min-h-[420px] flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-200 dark:border-slate-800/90 rounded-2xl bg-white/60 dark:bg-[#0f1523]/60">
        <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-[#161d31] border border-indigo-200/60 dark:border-slate-800 flex items-center justify-center text-indigo-600 dark:text-[#8b85f7] mb-4 shadow-xs">
          <Sparkles className="w-7 h-7" />
        </div>
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          No Review Generated Yet
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mt-1.5 leading-relaxed">
          Paste or write your source code in the left editor and click{" "}
          <span className="font-semibold text-indigo-600 dark:text-[#8b85f7]">
            &ldquo;Review Code&rdquo;
          </span>{" "}
          to receive an in-depth AI analysis with bugs, performance, and security insights.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-0 flex flex-col bg-white dark:bg-[#0f1523] rounded-2xl border border-slate-200 dark:border-slate-800/90 shadow-xs overflow-hidden">
      {/* Top action toolbar */}
      <div className="p-3 sm:px-4 border-b border-slate-200 dark:border-slate-800/90 bg-slate-50/70 dark:bg-[#121827] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center flex-wrap gap-2">
          <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
            AI Code Review
          </span>

          {score !== null && (
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                score >= 75
                  ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60"
                  : score >= 50
                  ? "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/60"
                  : "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/60"
              }`}
            >
              Score {score}
            </span>
          )}

          {issueCount !== null && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#1a2234] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700/70">
              {issueCount} {issueCount === 1 ? "issue" : "issues"}
            </span>
          )}

          {isStreaming && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-[#8b85f7] border border-indigo-200 dark:border-indigo-800/60 animate-pulse">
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
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161e31] text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-[#8b85f7]/60 transition-colors cursor-pointer"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Code2 className="w-3.5 h-3.5 text-[#8b85f7]" />}
              <span>{copiedCode ? "Copied!" : "Copy Code"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyAll}
            title="Copy complete review text"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161e31] text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-[#8b85f7]/60 transition-colors cursor-pointer"
          >
            {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedAll ? "Copied!" : "Copy"}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadReport}
            title="Download report as .txt"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161e31] text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-[#8b85f7]/60 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Download</span>
          </button>

          <button
            type="button"
            onClick={onRegenerate}
            disabled={isStreaming}
            title="Regenerate review"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161e31] text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-[#8b85f7]/60 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={isStreaming}
            title="Start a new review"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161e31] text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-[#8b85f7]/60 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5 text-[#8b85f7]" />
            <span className="hidden sm:inline">New review</span>
          </button>
        </div>
      </div>

      {/* Structured Review Content */}
      <div className="flex-1 min-h-0 p-5 sm:p-6 overflow-y-auto space-y-5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => (
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white pb-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#8b85f7]" />
                {children}
              </h1>
            ),
            h2: ({ children }) => {
              const text = String(children);
              let icon = <Layers className="w-4 h-4 text-[#8b85f7]" />;
              let badgeColor = "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#141a2b] text-slate-900 dark:text-slate-100";

              if (/bug|error/i.test(text)) {
                icon = <Bug className="w-4 h-4 text-rose-500" />;
                badgeColor = "border-rose-200/80 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/25 text-rose-900 dark:text-rose-200";
              } else if (/performance|speed|optimization/i.test(text)) {
                icon = <Zap className="w-4 h-4 text-amber-500" />;
                badgeColor = "border-amber-200/80 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 text-amber-900 dark:text-amber-200";
              } else if (/security|vulnerability|safe/i.test(text)) {
                icon = <Shield className="w-4 h-4 text-emerald-500" />;
                badgeColor = "border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-900 dark:text-emerald-200";
              } else if (/improved code/i.test(text)) {
                icon = <Code2 className="w-4 h-4 text-[#8b85f7]" />;
                badgeColor = "border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-[#161c33] text-indigo-900 dark:text-indigo-200";
              } else if (/recommend/i.test(text)) {
                icon = <Lightbulb className="w-4 h-4 text-sky-500" />;
                badgeColor = "border-sky-200/80 dark:border-sky-900/60 bg-sky-50/70 dark:bg-sky-950/25 text-sky-900 dark:text-sky-200";
              }

              return (
                <div className={`mt-5 mb-2.5 px-3 py-2 rounded-lg border flex items-center gap-2 font-semibold text-sm ${badgeColor}`}>
                  {icon}
                  <span>{children}</span>
                </div>
              );
            },
            h3: ({ children }) => (
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-4 mb-2 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8b85f7]" />
                {children}
              </h3>
            ),
            p: ({ children }) => <p className="mb-3 leading-relaxed text-slate-700 dark:text-slate-300">{children}</p>,
            ul: ({ children }) => <ul className="mb-4 pl-5 list-disc space-y-1.5 text-slate-700 dark:text-slate-300">{children}</ul>,
            ol: ({ children }) => <ol className="mb-4 pl-5 list-decimal space-y-1.5 text-slate-700 dark:text-slate-300">{children}</ol>,
            li: ({ children }) => <li className="pl-1 leading-relaxed">{children}</li>,
            blockquote: ({ children }) => (
              <blockquote className="my-3 pl-4 border-l-3 border-[#8b85f7] bg-indigo-50/40 dark:bg-indigo-950/20 py-2 pr-3 rounded-r-lg text-slate-700 dark:text-slate-300 italic">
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
                  className="px-1.5 py-0.5 rounded-md font-mono text-xs bg-slate-100 dark:bg-[#1a2234] text-indigo-700 dark:text-indigo-300 border border-slate-200 dark:border-slate-700/60"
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
          <div className="inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-[#8b85f7] font-mono animate-pulse">
            <span className="w-2 h-2 rounded-full bg-[#8b85f7] animate-ping" />
            Writing next section...
          </div>
        )}
      </div>
    </div>
  );
}
