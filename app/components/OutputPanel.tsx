"use client";

interface Props {
  output: string | null;
  error: string | null;
  running: boolean;
  hasRun: boolean;
}

export default function OutputPanel({ output, error, running, hasRun }: Props) {
  if (running) {
    return (
      <div className="flex items-center justify-center h-full gap-2" style={{ color: "var(--text3)" }}>
        <span className="inline-block w-3 h-3 rounded-full spin" style={{ background: "var(--accent)" }} />
        <span className="text-sm">Running…</span>
      </div>
    );
  }

  if (!hasRun) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2 text-center px-6">
        <span style={{ fontSize: 32 }}>▶</span>
        <p className="text-sm" style={{ color: "var(--text3)" }}>
          Click <strong style={{ color: "var(--text2)" }}>Run</strong> or press{" "}
          <kbd
            className="px-1.5 py-0.5 rounded text-xs"
            style={{ background: "var(--bg3)", border: "1px solid var(--border2)", color: "var(--text2)" }}
          >
            Shift+Enter
          </kbd>{" "}
          to execute your code
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 fade-in">
        <div
          className="flex items-center gap-2 mb-2 text-xs font-semibold"
          style={{ color: "var(--red)" }}
        >
          <span>✕ Error</span>
        </div>
        <pre
          className="text-xs leading-relaxed whitespace-pre-wrap break-all p-3 rounded"
          style={{
            background: "rgba(248,113,113,0.06)",
            border: "1px solid rgba(248,113,113,0.2)",
            color: "var(--red)",
            fontFamily: "var(--font-mono)",
          }}
        >
          {error}
        </pre>
      </div>
    );
  }

  return (
    <div className="p-4 fade-in">
      <div
        className="flex items-center gap-2 mb-2 text-xs font-semibold"
        style={{ color: "var(--green)" }}
      >
        <span>✓ Output</span>
      </div>
      <pre
        className="text-xs leading-relaxed whitespace-pre-wrap p-3 rounded"
        style={{
          background: "var(--bg3)",
          border: "1px solid var(--border)",
          color: "var(--text)",
          fontFamily: "var(--font-mono)",
          minHeight: "2rem",
        }}
      >
        {output || <span style={{ color: "var(--text3)" }}>(no output)</span>}
      </pre>
    </div>
  );
}
