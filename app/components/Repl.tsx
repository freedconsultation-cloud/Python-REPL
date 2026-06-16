"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import OutputPanel from "./OutputPanel";
import ExplainPanel from "./ExplainPanel";
import Snippets from "./Snippets";

const CodeEditor = dynamic(() => import("./CodeEditor"), { ssr: false });

const DEFAULT_CODE = `# Welcome to Python REPL!
# Write Python below, click Run, then Explain to understand it.

name = "World"
greeting = f"Hello, {name}!"
print(greeting)

numbers = [1, 2, 3, 4, 5]
squared = [n ** 2 for n in numbers]
print(f"Squares: {squared}")
`;

type Tab = "output" | "explain";

export default function Repl() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [pyReady, setPyReady] = useState(false);
  const [tab, setTab] = useState<Tab>("output");
  const [explanation, setExplanation] = useState<ExplanationData | null>(null);
  const [explaining, setExplaining] = useState(false);
  const pyodideRef = useRef<any>(null);

  // Load Pyodide from CDN via script tag (avoids Turbopack bundler issues)
  useEffect(() => {
    async function loadPy() {
      if (typeof window === "undefined") return;
      // Inject CDN script if not already present
      if (!(window as any).loadPyodide) {
        await new Promise<void>((resolve, reject) => {
          const s = document.createElement("script");
          s.src = "https://cdn.jsdelivr.net/pyodide/v0.27.6/full/pyodide.js";
          s.onload = () => resolve();
          s.onerror = reject;
          document.head.appendChild(s);
        });
      }
      const py = await (window as any).loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.6/full/",
      });
      pyodideRef.current = py;
      setPyReady(true);
    }
    loadPy();
  }, []);

  const runCode = useCallback(async () => {
    if (!pyodideRef.current || running) return;
    setRunning(true);
    setOutput(null);
    setError(null);
    setTab("output");

    try {
      const py = pyodideRef.current;
      // Capture stdout
      py.runPython(`
import sys
import io
_stdout_capture = io.StringIO()
sys.stdout = _stdout_capture
      `);

      try {
        py.runPython(code);
        const captured = py.runPython(`
sys.stdout = sys.__stdout__
_stdout_capture.getvalue()
        `);
        setOutput(captured as string);
      } catch (err: any) {
        py.runPython(`sys.stdout = sys.__stdout__`);
        setError(err.message || String(err));
      }
    } catch (err: any) {
      setError(err.message || String(err));
    } finally {
      setRunning(false);
    }
  }, [code, running]);

  const explain = useCallback(async () => {
    if (!code.trim() || explaining) return;
    setExplaining(true);
    setExplanation(null);
    setTab("explain");

    let raw = "";
    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, output }),
      });
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        raw += decoder.decode(value, { stream: true });
      }
      // Extract JSON from possible markdown code block
      const jsonMatch = raw.match(/```json\s*([\s\S]*?)```/) ||
                        raw.match(/```\s*([\s\S]*?)```/);
      const jsonStr = jsonMatch ? jsonMatch[1] : raw;
      const parsed = JSON.parse(jsonStr.trim());
      setExplanation(parsed);
    } catch {
      setExplanation({ error: "Couldn't parse explanation. Try again." } as any);
    } finally {
      setExplaining(false);
    }
  }, [code, output, explaining]);

  // Keyboard shortcut: Shift+Enter to run
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key === "Enter") {
        e.preventDefault();
        runCode();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [runCode]);

  return (
    <div className="flex flex-col h-full" style={{ background: "var(--bg)" }}>
      {/* Header */}
      <header
        className="flex items-center justify-between px-5 py-3 border-b shrink-0"
        style={{ borderColor: "var(--border)", background: "var(--bg2)" }}
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold" style={{ color: "var(--accent)" }}>
            🐍 Python REPL
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded-full"
            style={{
              background: pyReady ? "rgba(74,222,128,0.12)" : "rgba(251,191,36,0.12)",
              color: pyReady ? "var(--green)" : "var(--yellow)",
            }}
          >
            {pyReady ? "Ready" : "Loading Python…"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={explain}
            disabled={explaining || !code.trim()}
            className="text-xs px-3 py-1.5 rounded border transition-all"
            style={{
              background: "transparent",
              borderColor: "var(--purple)",
              color: "var(--purple)",
              opacity: explaining || !code.trim() ? 0.4 : 1,
              cursor: explaining || !code.trim() ? "default" : "pointer",
            }}
          >
            {explaining ? "Explaining…" : "✨ Explain"}
          </button>
          <button
            onClick={runCode}
            disabled={!pyReady || running}
            className="text-xs font-semibold px-4 py-1.5 rounded transition-all"
            style={{
              background: !pyReady || running ? "var(--bg4)" : "var(--accent)",
              color: !pyReady || running ? "var(--text3)" : "white",
              cursor: !pyReady || running ? "default" : "pointer",
            }}
          >
            {running ? "Running…" : "▶ Run"}
          </button>
        </div>
      </header>

      {/* Snippets bar */}
      <Snippets onSelect={setCode} />

      {/* Main split layout */}
      <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
        {/* Editor */}
        <div
          className="flex flex-col border-b md:border-b-0 md:border-r"
          style={{
            flex: "1 1 50%",
            minWidth: 0,
            minHeight: "260px",
            borderColor: "var(--border)",
          }}
        >
          <div
            className="flex items-center justify-between px-3 py-1.5 text-xs border-b shrink-0"
            style={{ borderColor: "var(--border)", color: "var(--text3)", background: "var(--bg2)" }}
          >
            <span>main.py</span>
            <span style={{ color: "var(--text3)" }}>Shift+Enter to run</span>
          </div>
          <div className="flex-1 overflow-hidden">
            <CodeEditor value={code} onChange={setCode} />
          </div>
        </div>

        {/* Right panel */}
        <div className="flex flex-col" style={{ flex: "1 1 50%", minWidth: 0, minHeight: "260px" }}>
          {/* Tabs */}
          <div
            className="flex border-b shrink-0"
            style={{ borderColor: "var(--border)", background: "var(--bg2)" }}
          >
            {(["output", "explain"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className="px-4 py-2 text-xs font-medium border-b-2 transition-colors"
                style={{
                  borderColor: tab === t ? "var(--accent)" : "transparent",
                  color: tab === t ? "var(--text)" : "var(--text3)",
                  background: "transparent",
                }}
              >
                {t === "output" ? "Output" : "✨ Explanation"}
                {t === "explain" && explaining && (
                  <span className="ml-1.5 inline-block w-2 h-2 rounded-full spin" style={{ background: "var(--purple)" }} />
                )}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-auto">
            {tab === "output" ? (
              <OutputPanel output={output} error={error} running={running} hasRun={output !== null || error !== null} />
            ) : (
              <ExplainPanel explanation={explanation} explaining={explaining} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export interface ExplanationData {
  summary: string;
  lines: { line: number; code: string; explanation: string }[];
  concepts: string[];
  tips: string[];
  difficulty: "beginner" | "intermediate" | "advanced";
  error?: string;
}
