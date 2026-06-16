"use client";

import { ExplanationData } from "./Repl";

const DIFFICULTY_STYLE = {
  beginner:     { color: "#4ade80", bg: "rgba(74,222,128,0.1)",  label: "Beginner" },
  intermediate: { color: "#fbbf24", bg: "rgba(251,191,36,0.1)",  label: "Intermediate" },
  advanced:     { color: "#f87171", bg: "rgba(248,113,113,0.1)", label: "Advanced" },
};

interface Props {
  explanation: ExplanationData | null;
  explaining: boolean;
}

export default function ExplainPanel({ explanation, explaining }: Props) {
  if (explaining) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3" style={{ color: "var(--text3)" }}>
        <span className="inline-block w-5 h-5 rounded-full spin" style={{ background: "var(--purple)" }} />
        <p className="text-sm">Claude is analyzing your code…</p>
      </div>
    );
  }

  if (!explanation) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2 text-center px-6">
        <span style={{ fontSize: 32 }}>✨</span>
        <p className="text-sm" style={{ color: "var(--text3)" }}>
          Click <strong style={{ color: "var(--text2)" }}>Explain</strong> to get a line-by-line breakdown of your code powered by Claude
        </p>
      </div>
    );
  }

  if ((explanation as any).error) {
    return (
      <div className="p-4">
        <p className="text-sm" style={{ color: "var(--red)" }}>{(explanation as any).error}</p>
      </div>
    );
  }

  const diffStyle = DIFFICULTY_STYLE[explanation.difficulty] ?? DIFFICULTY_STYLE.beginner;

  return (
    <div className="p-4 space-y-5 fade-in">
      {/* Summary + difficulty */}
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm leading-relaxed" style={{ color: "var(--text)" }}>
          {explanation.summary}
        </p>
        <span
          className="text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0"
          style={{ background: diffStyle.bg, color: diffStyle.color }}
        >
          {diffStyle.label}
        </span>
      </div>

      {/* Concepts */}
      {explanation.concepts?.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text3)" }}>
            Concepts Used
          </p>
          <div className="flex flex-wrap gap-1.5">
            {explanation.concepts.map((c) => (
              <span
                key={c}
                className="text-xs px-2 py-0.5 rounded"
                style={{
                  background: "rgba(167,139,250,0.1)",
                  color: "var(--purple)",
                  border: "1px solid rgba(167,139,250,0.2)",
                }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Line-by-line */}
      {explanation.lines?.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text3)" }}>
            Line by Line
          </p>
          <div className="space-y-2">
            {explanation.lines.map((item, i) => (
              <div
                key={i}
                className="rounded p-3"
                style={{ background: "var(--bg3)", border: "1px solid var(--border)" }}
              >
                <div className="flex items-baseline gap-2 mb-1">
                  <span
                    className="text-[10px] font-bold shrink-0"
                    style={{ color: "var(--text3)", fontFamily: "var(--font-mono)" }}
                  >
                    L{item.line}
                  </span>
                  <code
                    className="text-xs flex-1 overflow-x-auto"
                    style={{ color: "var(--accent)", fontFamily: "var(--font-mono)" }}
                  >
                    {item.code}
                  </code>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text2)" }}>
                  {item.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tips */}
      {explanation.tips?.length > 0 && (
        <div
          className="rounded p-3"
          style={{ background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.15)" }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--accent)" }}>
            Try Next
          </p>
          <ul className="space-y-1">
            {explanation.tips.map((tip, i) => (
              <li key={i} className="text-xs flex gap-2" style={{ color: "var(--text2)" }}>
                <span style={{ color: "var(--accent)" }}>→</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
