import { useState, useCallback } from "react";


const SYSTEM_PROMPT = `You are an expert QA engineer and BDD practitioner. Given a feature description or user story, generate well-structured Gherkin scenarios.

Output ONLY valid Gherkin — no explanation, no markdown fences, no preamble. Follow this structure exactly:

Feature: [feature name]
  [optional background context]

  Scenario: [scenario title]
    Given [initial context]
    When [action]
    Then [expected outcome]

  Scenario: [edge case or alternate flow]
    Given [context]
    When [action]
    Then [outcome]

Rules:
- Generate 3–5 scenarios covering: happy path, edge cases, error states
- Keep steps concrete and testable — avoid vague language
- Use "And" for multiple steps where appropriate
- Scenario titles should be descriptive and unique
- If the input is too vague, still generate plausible scenarios and add a comment line starting with # noting the assumption`;

async function generateGherkin(featureText) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: featureText }],
    }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API error ${response.status}`);
  }

  const data = await response.json();
  return data.content.map((b) => b.text || "").join("\n").trim();
}

// ── Syntax highlighting for Gherkin ──────────────────────────────────────────
function GherkinLine({ line }) {
  const trimmed = line.trimStart();
  const indent = line.length - trimmed.length;
  const pad = "\u00A0".repeat(indent);

  let cls = "text-stone-300";
  if (trimmed.startsWith("Feature:")) cls = "text-amber-300 font-bold text-sm";
  else if (trimmed.startsWith("Scenario:") || trimmed.startsWith("Scenario Outline:"))
    cls = "text-sky-300 font-semibold";
  else if (trimmed.startsWith("Background:")) cls = "text-purple-300 font-semibold";
  else if (/^(Given|When|Then|And|But)\b/.test(trimmed)) {
    const [kw, ...rest] = trimmed.split(" ");
    return (
      <div className="leading-relaxed">
        {pad}
        <span className="text-emerald-400 font-medium">{kw}</span>
        <span className="text-stone-300"> {rest.join(" ")}</span>
      </div>
    );
  } else if (trimmed.startsWith("#")) cls = "text-stone-500 italic";
  else if (trimmed.startsWith("|")) cls = "text-rose-300 font-mono text-xs";

  return (
    <div className={`leading-relaxed ${cls}`}>
      {pad}
      {trimmed}
    </div>
  );
}

function GherkinOutput({ text }) {
  const lines = text.split("\n");
  return (
    <div className="font-mono text-sm space-y-0.5">
      {lines.map((line, i) => (
        <GherkinLine key={i} line={line} />
      ))}
    </div>
  );
}

// ── Example prompts ───────────────────────────────────────────────────────────
const EXAMPLES = [
  "As a user, I want to reset my password via email so that I can regain access to my account if I forget it.",
  "Users should be able to add items to a shopping cart, update quantities, and remove items before checkout.",
  "Implement a file upload feature that accepts images up to 5MB, rejects other file types, and shows a progress bar.",
];

// ── Main App ──────────────────────────────────────────────────────────────────
export default function SpecGen() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = useCallback(async () => {
    if (!input.trim()) return;
    setStatus("loading");
    setOutput("");
    setError("");
    try {
      const result = await generateGherkin(input.trim());
      setOutput(result);
      setStatus("done");
    } catch (e) {
      setError(e.message);
      setStatus("error");
    }
  }, [input]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [output]);

  const handleExample = (ex) => {
    setInput(ex);
    setOutput("");
    setStatus("idle");
  };

  return (
    <div style={{ fontFamily: "'DM Mono', 'Courier New', monospace", background: "#0f0f0f", minHeight: "100vh", color: "#e5e0d8" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&family=Syne:wght@700;800&display=swap');

        * { box-sizing: border-box; }

        body { margin: 0; }

        .app-header {
          border-bottom: 1px solid #2a2a2a;
          padding: 28px 40px 24px;
          display: flex;
          align-items: baseline;
          gap: 16px;
        }

        .logo-text {
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 1.4rem;
          letter-spacing: -0.02em;
          color: #f0ebe3;
        }

        .logo-badge {
          font-size: 0.65rem;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #6b7280;
          border: 1px solid #2a2a2a;
          padding: 3px 8px;
          border-radius: 3px;
        }

        .main-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0;
          height: calc(100vh - 77px);
        }

        @media (max-width: 768px) {
          .main-layout { grid-template-columns: 1fr; height: auto; }
          .app-header { padding: 20px 20px 16px; }
        }

        .panel {
          padding: 32px 40px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          overflow-y: auto;
        }

        .panel-left {
          border-right: 1px solid #1e1e1e;
        }

        .panel-label {
          font-size: 0.65rem;
          font-weight: 500;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #4b5563;
          margin-bottom: 4px;
        }

        .input-area {
          width: 100%;
          background: #161616;
          border: 1px solid #262626;
          border-radius: 6px;
          color: #d4cfc8;
          font-family: 'DM Mono', monospace;
          font-size: 0.82rem;
          line-height: 1.7;
          padding: 16px;
          resize: vertical;
          min-height: 180px;
          outline: none;
          transition: border-color 0.15s;
        }

        .input-area:focus {
          border-color: #3f3f3f;
        }

        .input-area::placeholder {
          color: #3a3a3a;
        }

        .btn-generate {
          background: #e8e0d0;
          color: #0f0f0f;
          border: none;
          border-radius: 4px;
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 0.8rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          padding: 12px 24px;
          cursor: pointer;
          width: 100%;
          transition: background 0.15s, transform 0.1s;
        }

        .btn-generate:hover:not(:disabled) {
          background: #f5efe3;
        }

        .btn-generate:active:not(:disabled) {
          transform: scale(0.99);
        }

        .btn-generate:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }

        .examples-section {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .example-chip {
          background: transparent;
          border: 1px solid #222;
          border-radius: 4px;
          color: #5a5a5a;
          font-family: 'DM Mono', monospace;
          font-size: 0.72rem;
          line-height: 1.5;
          padding: 8px 12px;
          text-align: left;
          cursor: pointer;
          transition: border-color 0.15s, color 0.15s;
        }

        .example-chip:hover {
          border-color: #3a3a3a;
          color: #9a9490;
        }

        .output-panel {
          background: #0a0a0a;
        }

        .output-box {
          background: #111;
          border: 1px solid #1e1e1e;
          border-radius: 6px;
          padding: 20px;
          flex: 1;
          min-height: 300px;
          overflow-y: auto;
          position: relative;
        }

        .output-actions {
          display: flex;
          justify-content: flex-end;
        }

        .btn-copy {
          background: transparent;
          border: 1px solid #2a2a2a;
          border-radius: 4px;
          color: #6b7280;
          font-family: 'DM Mono', monospace;
          font-size: 0.7rem;
          letter-spacing: 0.08em;
          padding: 6px 14px;
          cursor: pointer;
          transition: border-color 0.15s, color 0.15s;
        }

        .btn-copy:hover { border-color: #3f3f3f; color: #9ca3af; }

        .loading-dots span {
          display: inline-block;
          animation: blink 1.2s infinite;
          color: #4b5563;
        }
        .loading-dots span:nth-child(2) { animation-delay: 0.2s; }
        .loading-dots span:nth-child(3) { animation-delay: 0.4s; }

        @keyframes blink {
          0%, 80%, 100% { opacity: 0.2; }
          40% { opacity: 1; }
        }

        .error-text {
          color: #f87171;
          font-size: 0.78rem;
          line-height: 1.6;
        }

        .empty-state {
          color: #2a2a2a;
          font-size: 0.78rem;
          line-height: 1.8;
          padding-top: 8px;
        }
      `}</style>

      {/* Header */}
      <header className="app-header">
        <span className="logo-text">SpecGen</span>
        <span className="logo-badge">Gherkin · BDD · AI</span>
      </header>

      <div className="main-layout">
        {/* Left: Input */}
        <div className="panel panel-left">
          <div>
            <p className="panel-label">Feature Description</p>
            <textarea
              className="input-area"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe a feature, user story, or ticket in plain English..."
              rows={8}
            />
          </div>

          <button
            className="btn-generate"
            onClick={handleGenerate}
            disabled={!input.trim() || status === "loading"}
          >
            {status === "loading" ? "Generating…" : "Generate Scenarios →"}
          </button>

          <div className="examples-section">
            <p className="panel-label">Try an example</p>
            {EXAMPLES.map((ex, i) => (
              <button key={i} className="example-chip" onClick={() => handleExample(ex)}>
                {ex}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Output */}
        <div className="panel output-panel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <p className="panel-label">Gherkin Output</p>
            {output && (
              <button className="btn-copy" onClick={handleCopy}>
                {copied ? "copied ✓" : "copy"}
              </button>
            )}
          </div>

          <div className="output-box">
            {status === "idle" && (
              <div className="empty-state">
                # Scenarios will appear here<br />
                # after you generate them.
              </div>
            )}
            {status === "loading" && (
              <div className="loading-dots" style={{ padding: "8px 0" }}>
                <span>●</span><span>●</span><span>●</span>
              </div>
            )}
            {status === "error" && (
              <div className="error-text">
                Error: {error}<br /><br />
                Make sure your Anthropic API key is configured.
              </div>
            )}
            {status === "done" && output && <GherkinOutput text={output} />}
          </div>
        </div>
      </div>
    </div>
  );
}