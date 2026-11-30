"use client";

import { useTheme } from "@/components/ThemeProvider";
import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { SupportedLanguage, SUPPORTED_LANGUAGES } from "@/lib/samples";
import { Loader2 } from "lucide-react";

const emptySubscribe = () => () => {};

// Dynamically import Monaco Editor to avoid SSR errors
const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[350px] flex flex-col items-center justify-center bg-slate-900 text-slate-400 gap-2">
      <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
      <span className="text-xs font-mono">Loading Code Editor...</span>
    </div>
  ),
});

interface CodeEditorProps {
  code: string;
  onChange: (value: string) => void;
  language: SupportedLanguage;
  disabled?: boolean;
}

export function CodeEditor({ code, onChange, language, disabled }: CodeEditorProps) {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const currentLang = SUPPORTED_LANGUAGES.find((l) => l.id === language);
  const monacoLanguage = currentLang ? currentLang.monacoLang : "javascript";

  const editorTheme = mounted && resolvedTheme === "light" ? "light" : "vs-dark";

  return (
    <div className="relative w-full h-full flex flex-col min-h-[360px] sm:min-h-[460px] bg-white dark:bg-slate-950 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 focus-within:border-indigo-500/80 transition-colors shadow-inner">
      <div className="flex-1 w-full min-h-[340px]">
        {mounted ? (
          <MonacoEditor
            height="100%"
            language={monacoLanguage}
            value={code}
            theme={editorTheme}
            onChange={(val) => onChange(val || "")}
            options={{
              readOnly: disabled,
              fontSize: 13,
              fontFamily: "var(--font-mono), Menlo, Monaco, 'Courier New', monospace",
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              wordWrap: "on",
              automaticLayout: true,
              tabSize: 2,
              lineNumbers: "on",
              renderLineHighlight: "all",
              lineDecorationsWidth: 10,
              padding: { top: 12, bottom: 12 },
              contextmenu: true,
              smoothScrolling: true,
              folding: true,
            }}
          />
        ) : (
          <textarea
            value={code}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            placeholder="// Paste your code here..."
            className="w-full h-full min-h-[340px] p-4 font-mono text-xs bg-slate-950 text-slate-100 resize-none outline-none"
          />
        )}
      </div>
    </div>
  );
}
