import { Bug, Zap, ShieldAlert, Code2, Sparkles, Layers, RefreshCw } from "lucide-react";

const features = [
  {
    icon: Bug,
    iconColor: "text-rose-500",
    bgColor: "bg-rose-50 dark:bg-rose-950/40 border-rose-200/60 dark:border-rose-900/60",
    title: "1. Intelligent Bug Detection",
    description: "Identify insidious off-by-one errors, unhandled null pointers, broken edge cases, and unexpected runtime pitfalls before they hit production.",
  },
  {
    icon: Layers,
    iconColor: "text-indigo-500",
    bgColor: "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200/60 dark:border-indigo-900/60",
    title: "2. Code Quality Analysis",
    description: "Evaluate structural clarity, adherence to idiomatic naming conventions, cyclomatic complexity, and long-term project maintainability.",
  },
  {
    icon: Zap,
    iconColor: "text-amber-500",
    bgColor: "bg-amber-50 dark:bg-amber-950/40 border-amber-200/60 dark:border-amber-900/60",
    title: "3. Performance Suggestions",
    description: "Pinpoint algorithmic bottlenecks, redundant loops, memory leaks, and excessive database or I/O computations.",
  },
  {
    icon: ShieldAlert,
    iconColor: "text-emerald-500",
    bgColor: "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/60 dark:border-emerald-900/60",
    title: "4. Security Insights",
    description: "Highlight insecure dependencies, injection vectors, unvalidated inputs, and sensitive data leakage risks in your logic.",
  },
  {
    icon: Code2,
    iconColor: "text-violet-500",
    bgColor: "bg-violet-50 dark:bg-violet-950/40 border-violet-200/60 dark:border-violet-900/60",
    title: "5. Improved Code Recommendations",
    description: "Get clean, refactored, ready-to-use drop-in code snippets with crystal-clear explanations detailing every improvement.",
  },
  {
    icon: RefreshCw,
    iconColor: "text-sky-500",
    bgColor: "bg-sky-50 dark:bg-sky-950/40 border-sky-200/60 dark:border-sky-900/60",
    title: "6. Real-Time Streaming AI",
    description: "Responses stream server-to-client instantaneously via Google Gemini, eliminating waiting time with progressive token rendering.",
  },
];

export function FeatureSection() {
  return (
    <section id="features" className="py-20 bg-slate-50/50 dark:bg-[#080d1a]/50 relative scroll-mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200/70 dark:border-violet-800/70">
            <Sparkles className="w-3.5 h-3.5 text-violet-500" />
            Core Capabilities
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Comprehensive Analysis for Modern Software
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg">
            CodeVista acts as a meticulous senior engineer reviewing every commit, ensuring your code is clean, robust, and performant.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="group p-6 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400/60 dark:hover:border-indigo-600/60 shadow-xs hover:shadow-md transition-all"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border mb-5 ${feature.bgColor} transition-transform group-hover:scale-110`}>
                  <Icon className={`w-6 h-6 ${feature.iconColor}`} />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
