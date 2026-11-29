import Link from "next/link";
import { ArrowRight, Sparkles, CheckCircle2, Zap, Bug, Code } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-32">
      {/* Background radial gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-indigo-500/10 via-violet-500/5 to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-20 right-10 w-72 h-72 bg-sky-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
            <span>Write Better Code. Build Smarter. Powered by AI.</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
            Your Personal{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-500 bg-clip-text text-transparent">
              AI Code Reviewer
            </span>
          </h1>

          {/* Description */}
          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Analyze your code, identify potential issues, and discover smarter ways to improve your programming with AI-powered code reviews.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              href="/reviewer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold rounded-xl text-white bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-600/30 hover:shadow-lg hover:shadow-indigo-600/40 active:scale-[0.98] transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/#features"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold rounded-xl text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              Explore Features
            </Link>
          </div>

          {/* Trust badges */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Real-time streaming feedback
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              9+ Programming languages
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Zero code execution (safe & static)
            </div>
          </div>
        </div>

        {/* Developer Mockup Element */}
        <div className="mt-14 max-w-5xl mx-auto rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 p-2 sm:p-3 shadow-2xl backdrop-blur-xl">
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 font-mono text-xs sm:text-sm">
            {/* Window bar */}
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                <span className="ml-2 text-slate-400 font-sans text-xs">codevista-analysis.py</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-400 font-sans">
                <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800/60 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-400" /> Gemini Flash 2.5
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/60">
                  Ready
                </span>
              </div>
            </div>

            {/* Split review preview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
              {/* Left snippet */}
              <div className="p-4 sm:p-5 bg-slate-950 space-y-1.5 overflow-x-auto">
                <div className="text-slate-500 pb-2 text-[11px] font-sans uppercase tracking-wider flex items-center gap-1.5">
                  <Code className="w-3.5 h-3.5 text-slate-400" /> Submitted Python Snippet
                </div>
                <div className="text-slate-400"><span className="text-indigo-400">def</span> <span className="text-sky-300">calculate_discount</span>(price, discount_percent):</div>
                <div className="text-slate-400 pl-4"><span className="text-slate-500"># Bug: missing zero check and wrong division</span></div>
                <div className="text-slate-400 pl-4">discount = price * discount_percent</div>
                <div className="text-rose-400 bg-rose-950/30 -mx-2 px-2 py-0.5 rounded pl-4 flex items-center justify-between">
                  <span>return price - discount</span>
                  <span className="text-[10px] text-rose-300 font-sans uppercase tracking-wide">bug</span>
                </div>
              </div>

              {/* Right preview */}
              <div className="p-4 sm:p-5 bg-slate-900/60 space-y-3 font-sans text-xs">
                <div className="text-slate-400 pb-1 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> AI Insights Preview
                </div>
                <div className="p-2.5 rounded-lg bg-rose-950/20 border border-rose-800/40 text-rose-200 flex items-start gap-2">
                  <Bug className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-rose-300">Bug Identified:</span> If <code className="text-xs bg-slate-800 px-1 rounded text-rose-200">discount_percent</code> is entered as whole number (e.g., 20 instead of 0.20), price becomes negative.
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-800/40 text-emerald-200 flex items-start gap-2">
                  <Zap className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-emerald-300">Optimization:</span> Add input clamping, type hints, and normalize decimal input for robust calculations.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
