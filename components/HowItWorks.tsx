import Link from "next/link";
import { ArrowRight, Code2, Cpu, CheckCheck, Sparkles } from "lucide-react";

const steps = [
  {
    step: "01",
    title: "Paste Your Source Code",
    description: "Input your code in Python, JavaScript, TypeScript, Java, C++, SQL, HTML, or CSS into the Monaco editor or select one of the built-in test snippets.",
    icon: Code2,
  },
  {
    step: "02",
    title: "Let AI Analyze Your Code",
    description: "Google Gemini scans your syntax, algorithmic complexity, architectural patterns, and security perimeter in real-time.",
    icon: Cpu,
  },
  {
    step: "03",
    title: "Review & Improve",
    description: "Receive a structured 7-part review with identified bugs, optimizations, and ready-to-copy improved code with line-by-line diffs.",
    icon: CheckCheck,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 relative scroll-mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200/70 dark:border-sky-800/70">
            <Sparkles className="w-3.5 h-3.5 text-sky-500" />
            Simple Workflow
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            How CodeVista Works
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base">
            From raw snippet to clean, secure, and production-ready code in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Connector line for desktop */}
          <div className="hidden md:block absolute top-1/2 left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-indigo-500/20 via-violet-500/20 to-sky-500/20 -translate-y-8 -z-10" />

          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="relative flex flex-col items-center text-center p-6 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 shadow-xs"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-indigo-500/25 mb-6">
                  <Icon className="w-7 h-7" />
                </div>
                <div className="text-xs font-bold tracking-widest text-indigo-600 dark:text-indigo-400 uppercase mb-1">
                  Step {item.step}
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* CTA banner */}
        <div className="mt-16 text-center">
          <Link
            href="/reviewer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 hover:opacity-95 shadow-md shadow-indigo-600/30 transition-all"
          >
            Open Reviewer Workspace
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
