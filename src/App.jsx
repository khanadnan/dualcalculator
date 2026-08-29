import React, { useEffect, useRef, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import { evaluateExpression, formatNumber } from "./engine";
import { normalizeMathText, validateMathOnly } from "./safepaste";
import PercentageCalculator from "./pages/PercentageCalculator.jsx";

const calculators = [
  {
    name: "Standard & Scientific Calculator",
    description: "Everyday and advanced calculations in one powerful calculator.",
    path: "/calculator",
    icon: "∑",
    category: "General",
  },
  {
    name: "Percentage Calculator",
    description: "Quickly find a percentage of any number.",
    path: "/percentage-calculator",
    icon: "%",
    category: "Percentage",
  },
];

function CalculatorCard({ calculator }) {
  return (
    <Link
      to={calculator.path}
      className="group h-full min-h-[390px] flex flex-col rounded-3xl border border-black/5 dark:border-white/10 bg-white/75 dark:bg-neutral-900/75 p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition"
    >
      {/* ICON */}
      <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-950/50 grid place-items-center text-3xl font-bold text-indigo-600 dark:text-indigo-400">
        {calculator.icon}
      </div>

      {/* CATEGORY */}
      <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
        {calculator.category}
      </p>

      {/* TITLE */}
      <h3 className="mt-2 text-xl font-bold leading-snug min-h-[56px]">
        {calculator.name}
      </h3>

      {/* DESCRIPTION */}
      <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
        {calculator.description}
      </p>

      {/* BUTTON ALWAYS STAYS AT BOTTOM */}
      <div className="mt-auto pt-6 font-semibold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-1 transition-transform">
        Open Calculator →
      </div>
    </Link>
  );
}

function Logo({ size=40, withText=true }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <img src="/logo.svg" width={size} height={size} alt="" aria-hidden />
      {withText && (
        <div className="leading-tight">
          <div className="text-xl md:text-2xl font-extrabold tracking-tight">DualCalc</div>
          <div className="text-[10px] md:text-xs text-neutral-500 dark:text-neutral-400 uppercase">Standard & Scientific</div>
        </div>
      )}
    </div>
  );
}

const Key = ({
  label,
  onClick,
  wide = false,
  variant = "solid",
  aria,
  darkMode = false,
}) => {
  const base =
    "select-none rounded-2xl text-lg md:text-xl font-semibold px-4 py-4 shadow-sm active:scale-[0.98] transition-all duration-150 focus:outline-none focus-visible:ring-2";

  let color = "";

  if (variant === "accent") {
    color =
      "bg-indigo-600 hover:bg-indigo-700 text-white focus-visible:ring-indigo-400";
  } else if (variant === "warn") {
    color =
      "bg-rose-600 hover:bg-rose-700 text-white focus-visible:ring-rose-400";
  } else if (variant === "operator") {
    color = darkMode
      ? "bg-indigo-950/70 hover:bg-indigo-900 text-indigo-200 focus-visible:ring-indigo-500"
      : "bg-indigo-100 hover:bg-indigo-200 text-indigo-800 focus-visible:ring-indigo-400";
  } else if (variant === "ghost") {
    color = darkMode
      ? "bg-neutral-800 hover:bg-neutral-700 text-neutral-100 focus-visible:ring-neutral-500"
      : "bg-neutral-100 hover:bg-neutral-200 text-neutral-800 focus-visible:ring-neutral-400";
  } else {
    color = darkMode
      ? "bg-neutral-700 hover:bg-neutral-600 text-neutral-100 focus-visible:ring-neutral-400"
      : "bg-neutral-200 hover:bg-neutral-300 text-neutral-900 focus-visible:ring-neutral-400";
  }

  return (
    <button
      aria-label={aria || label}
      className={`${base} ${color} ${wide ? "col-span-2" : ""}`}
      onClick={() => onClick(label)}
    >
      {label}
    </button>
  );
};

const Panel=({children,title,right,dark})=>(
  <div className={`rounded-3xl ${dark?"bg-neutral-900/70 border-white/10":"bg-white/70 border-black/5"} backdrop-blur border shadow-lg p-4 md:p-6`}>
    <div className="flex items-center justify-between mb-3">
      <h3 className={`text-sm uppercase tracking-wider ${dark?"text-neutral-300":"text-neutral-500"}`}>{title}</h3>
      {right}
    </div>
    {children}
  </div>
);

function Calculator({theme}){
  const location = useLocation();
  const [mode,setMode]=useState("scientific");
  const [angleMode,setAngleMode]=useState("DEG");
  const [expression,setExpression]=useState("");
  const [result,setResult]=useState("");
  const [ans,setAns]=useState(null);
  const [history,setHistory]=useState([]);
  const [memory,setMemory]=useState(null);
  const [pasteError, setPasteError] = useState("");
  const pasteTargetRef = useRef(null);

  useEffect(() => {
  const canonical = document.querySelector(
    'link[rel="canonical"]'
  );

  const metaDescription = document.querySelector(
    'meta[name="description"]'
  
  
  );
  const ogUrl = document.querySelector(
  'meta[property="og:url"]'
  );

  if (location.pathname === "/calculator") {
    document.title =
      "Free Online Calculator | Standard & Scientific Calculator | DuoCalc";

    if (metaDescription) {
      metaDescription.setAttribute(
        "content",
        "Use DuoCalc's free online standard and scientific calculator for everyday maths, percentages, trigonometry, logarithms, roots, powers and more."
      );
    }

    if (canonical) {
      canonical.setAttribute(
        "href",
        "https://duocalc.com/calculator"
      );
    }
    if (ogUrl) {
  ogUrl.setAttribute(
    "content",
    "https://duocalc.com/calculator"
  );
  }
  } else if (location.pathname === "/") {
    document.title =
      "Free Online Calculators | DuoCalc";

    if (metaDescription) {
      metaDescription.setAttribute(
        "content",
        "Use DuoCalc's free online calculators for everyday maths, scientific calculations, percentages and more."
      );
    }

    if (canonical) {
      canonical.setAttribute(
        "href",
        "https://duocalc.com/"
      );
    }
    if (ogUrl) {
  ogUrl.setAttribute(
    "content",
    "https://duocalc.com/"
  );
  }
  }
}, [location.pathname]);

  const isDark=theme==="dark";
  const btnToggle=active=> isDark?`px-3 py-1 text-xs rounded-lg ${active?'bg-neutral-700 text-neutral-100 shadow':'text-neutral-300 hover:text-white hover:bg-neutral-800/70'}`:`px-3 py-1 text-xs rounded-lg ${active?'bg-white text-neutral-900 shadow':'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'}`;

  useEffect(()=>{
    const onKey=e=>{ const k=e.key;
      if(/^[0-9]$/.test(k)) return append(k); if(k===".") return append(".");
      if(["+","-","*","/","^","(",")","%"].includes(k)) return append(k);
      if(k==="Enter"||k==="=") return doEquals(); if(k==="Backspace") return backspace(); if(k==="Escape") return clearAll(); };
    window.addEventListener("keydown",onKey); return ()=>window.removeEventListener("keydown",onKey);
  },[expression,ans,angleMode]);

  const append=t=>setExpression(p=>(p+t).replace(/\s+/g," "));
  const clearAll=()=>{ setExpression(""); setResult(""); setPasteError(""); };
  const clearEntry=()=>setExpression("");
  const backspace=()=>setExpression(p=>p.slice(0,-1));
  const addToHistory=(expr,value)=>setHistory(h=>[{expr,value,ts:Date.now()},...h].slice(0,100));

  const doEquals=()=>{ try{ const v=evaluateExpression(expression,{angleMode,ansValue:ans}); const f=formatNumber(v);
      if(f==="Error") throw new Error("Math error"); setResult(f); setAns(v); addToHistory(expression,f); setExpression(String(f)); } catch{ setResult("Error"); } };

  const memRead=()=>{ if(memory==null) return; append(formatNumber(memory)); };
  const memClear=()=>setMemory(null);
  const memPlus=()=>{ try{ const v=result?parseFloat(result):evaluateExpression(expression||String(ans??0),{angleMode,ansValue:ans}); if(!isFinite(v)) throw new Error(); setMemory(m=> (m==null? v : m+v)); } catch{} };
  const memMinus=()=>{ try{ const v=result?parseFloat(result):evaluateExpression(expression||String(ans??0),{angleMode,ansValue:ans}); if(!isFinite(v)) throw new Error(); setMemory(m=> (m==null? -v : m-v)); } catch{} };

  const onPaste = (e) => {
    const raw = e.clipboardData.getData("text");
    const norm = normalizeMathText(raw).trim();
    const check = validateMathOnly(norm);
    if (!check.ok) { e.preventDefault(); setPasteError(`Invalid paste: ${check.reason}`); return; }
    e.preventDefault(); setPasteError(""); setExpression(norm); setResult("");
  };
  const onCopy = () => { const text = result || expression || "0"; try { navigator.clipboard.writeText(String(text)); } catch {} };
  const standardRows = [
  ["CE", "C", "%", "⌫"],
  ["7", "8", "9", "/"],
  ["4", "5", "6", "*"],
  ["1", "2", "3", "-"],
  ["±", "0", ".", "+"],
  ["(", ")", "ANS", "="],
];
  const sciRows = [
  ["sin","cos","tan","π"],
  ["asin","acos","atan","e"],
  ["ln","log","sqrt","cbrt"],
  ["abs","1/x","x²","xʸ"],
  ["10^x","e^x","n!","%"],
  ["(",")","ANS","="],
];
  return (
  <>
  <main className="max-w-7xl mx-auto px-4 pb-24 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">

    {/* MAIN CALCULATOR */}
    <div className="min-w-0 flex flex-col gap-5">

      {/* DISPLAY */}
      <Panel
        title="Calculator"
        dark={isDark}
        right={
          <div className="flex flex-wrap items-center justify-end gap-2">

            {/* DEG / RAD */}
            <div className="flex items-center gap-1">
              <span
                className={`hidden sm:inline text-xs ${
                  isDark ? "text-neutral-400" : "text-neutral-500"
                }`}
              >
                Angle
              </span>

              <div
                className={`rounded-xl p-1 flex ${
                  isDark ? "bg-neutral-800" : "bg-neutral-200"
                }`}
              >
                <button
                  className={btnToggle(angleMode === "DEG")}
                  onClick={() => setAngleMode("DEG")}
                >
                  DEG
                </button>

                <button
                  className={btnToggle(angleMode === "RAD")}
                  onClick={() => setAngleMode("RAD")}
                >
                  RAD
                </button>
              </div>
            </div>

            {/* STANDARD / SCIENTIFIC */}
            <div
              className={`rounded-xl p-1 flex ${
                isDark ? "bg-neutral-800" : "bg-neutral-200"
              }`}
            >
              <button
                className={btnToggle(mode === "standard")}
                onClick={() => setMode("standard")}
              >
                Standard
              </button>

              <button
                className={btnToggle(mode === "scientific")}
                onClick={() => setMode("scientific")}
              >
                Scientific
              </button>
            </div>

            <button
              onClick={onCopy}
              className={`text-xs px-3 py-2 rounded-xl transition ${
                isDark
                  ? "bg-neutral-800 hover:bg-neutral-700"
                  : "bg-neutral-200 hover:bg-neutral-300"
              }`}
              title="Copy result"
            >
              Copy
            </button>
          </div>
        }
      >

        {/* CALCULATOR SCREEN */}
        <div
          ref={pasteTargetRef}
          onPaste={onPaste}
          tabIndex={0}
          role="textbox"
          aria-label="Calculator input"
          className={`rounded-2xl px-5 py-5 md:px-7 md:py-6 min-h-[150px] flex flex-col justify-between outline-none transition ${
            isDark
              ? "bg-neutral-950 border border-white/10"
              : "bg-neutral-100 border border-black/5"
          } focus:ring-2 ${
            isDark ? "focus:ring-indigo-500" : "focus:ring-indigo-300"
          }`}
        >
          <div>
            <div
              className={`text-sm break-all min-h-[24px] ${
                isDark ? "text-neutral-400" : "text-neutral-500"
              }`}
            >
              {expression || "0"}
            </div>

            <div className="mt-3 text-right text-3xl md:text-5xl font-bold tracking-tight break-all min-h-[55px]">
              {result || ""}
            </div>
          </div>

          <div className="mt-4">
            <p
              className={`text-xs ${
                isDark ? "text-neutral-500" : "text-neutral-500"
              }`}
            >
              Type with your keyboard or paste a maths expression.
            </p>

            {pasteError && (
              <p className="mt-2 text-xs font-medium text-rose-500">
                {pasteError}
              </p>
            )}
          </div>
        </div>
      </Panel>

      {/* KEYPAD */}
      <Panel
        title={
          mode === "standard"
            ? "Standard Calculator"
            : "Scientific Calculator"
        }
        dark={isDark}
      >
        {mode === "standard" ? (
          <div className="grid grid-cols-4 gap-2 md:gap-3">
            {standardRows.flat().map((label, idx) => (
              <Key
                key={idx + label}
                label={label}
                onClick={onPress}
                variant={
                label === "="
                    ? "accent"
                    : label === "C"
                    ? "warn"
                    : ["/", "*", "-", "+", "%"].includes(label)
                    ? "operator"
                    : "solid"
                }
                wide={label === "0"}
                darkMode={isDark}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2 md:gap-3">
           {sciRows.flat().map((label, idx) => {
            const displayLabels = {
              sqrt: "√",
              cbrt: "∛",
              "10^x": "10ˣ",
              "e^x": "eˣ",
              "x²": "x²",
              "xʸ": "xʸ",
              "1/x": "1/x",
            };

            return (
              <Key
                key={idx + label}
                label={displayLabels[label] || label}
                onClick={() => onPress(label)}
                variant={
                  label === "="
                    ? "accent"
                    : ["%", "π", "e"].includes(label)
                    ? "operator"
                    : "solid"
                }
                darkMode={isDark}
              />
            );
          })}
          </div>
        )}

        <div
          className={`mt-4 rounded-xl px-4 py-3 text-xs ${
            isDark
              ? "bg-neutral-800/60 text-neutral-400"
              : "bg-neutral-100 text-neutral-500"
          }`}
        >
          <strong>Keyboard:</strong> numbers, + − × ÷ ^ ( ), Enter,
          Backspace and Esc.
        </div>
      </Panel>
    </div>

    {/* RIGHT SIDEBAR */}
    <aside className="space-y-5 lg:sticky lg:top-6">

      {/* HISTORY */}
      <Panel
        title="History"
        dark={isDark}
        right={
          history.length > 0 ? (
            <button
              onClick={() => setHistory([])}
              className={`text-xs px-3 py-1.5 rounded-xl ${
                isDark
                  ? "bg-neutral-800 hover:bg-neutral-700"
                  : "bg-neutral-200 hover:bg-neutral-300"
              }`}
            >
              Clear
            </button>
          ) : null
        }
      >
        {history.length === 0 ? (
          <div className="py-5 text-center">
            <div className="text-2xl mb-2">↻</div>

            <p
              className={`text-sm ${
                isDark ? "text-neutral-400" : "text-neutral-500"
              }`}
            >
              Your calculations will appear here.
            </p>
          </div>
        ) : (
          <ul className="max-h-[400px] overflow-auto pr-1 space-y-2">
            {history.map((h, i) => (
              <li
                key={i}
                className={`rounded-xl p-3 flex items-center justify-between gap-3 ${
                  isDark
                    ? "bg-neutral-800/70"
                    : "bg-neutral-100"
                }`}
              >
                <button
                  onClick={() => setExpression(h.value)}
                  className="text-left flex-1 min-w-0"
                >
                  <div
                    className={`text-xs truncate ${
                      isDark
                        ? "text-neutral-400"
                        : "text-neutral-500"
                    }`}
                  >
                    {h.expr}
                  </div>

                  <div className="mt-1 text-sm font-bold break-all">
                    = {h.value}
                  </div>
                </button>

                <button
                  onClick={() =>
                    setHistory((arr) =>
                      arr.filter((_, j) => j !== i)
                    )
                  }
                  aria-label="Remove calculation from history"
                  className={`text-xs w-7 h-7 rounded-lg ${
                    isDark
                      ? "bg-neutral-700 hover:bg-neutral-600"
                      : "bg-neutral-200 hover:bg-neutral-300"
                  }`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {/* QUICK HELP */}
      <Panel title="Quick Help" dark={isDark}>
        <div
          className={`space-y-4 text-sm ${
            isDark ? "text-neutral-300" : "text-neutral-700"
          }`}
        >
          <div>
            <div className="font-semibold">ANS</div>
            <p className="text-xs mt-1 opacity-75">
              Reuse your previous result in another calculation.
            </p>
          </div>

          <div>
            <div className="font-semibold">DEG / RAD</div>
            <p className="text-xs mt-1 opacity-75">
              Choose the angle unit used for trigonometry.
            </p>
          </div>

          <div>
            <div className="font-semibold">Paste maths</div>
            <p className="text-xs mt-1 opacity-75">
              Try pasting: √9 × 3 − 2
            </p>
          </div>
        </div>
      </Panel>

      {/* MEMORY */}
      <Panel title="Memory" dark={isDark}>
        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={memClear}
            className={`rounded-xl py-2 text-sm font-semibold ${
              isDark
                ? "bg-neutral-800 hover:bg-neutral-700"
                : "bg-neutral-200 hover:bg-neutral-300"
            }`}
          >
            MC
          </button>

          <button
            onClick={memRead}
            className={`rounded-xl py-2 text-sm font-semibold ${
              isDark
                ? "bg-neutral-800 hover:bg-neutral-700"
                : "bg-neutral-200 hover:bg-neutral-300"
            }`}
          >
            MR
          </button>

          <button
            onClick={memPlus}
            className={`rounded-xl py-2 text-sm font-semibold ${
              isDark
                ? "bg-neutral-800 hover:bg-neutral-700"
                : "bg-neutral-200 hover:bg-neutral-300"
            }`}
          >
            M+
          </button>

          <button
            onClick={memMinus}
            className={`rounded-xl py-2 text-sm font-semibold ${
              isDark
                ? "bg-neutral-800 hover:bg-neutral-700"
                : "bg-neutral-200 hover:bg-neutral-300"
            }`}
          >
            M−
          </button>
        </div>

        <p
          className={`mt-3 text-xs ${
            isDark ? "text-neutral-400" : "text-neutral-500"
          }`}
        >
          {memory == null
            ? "No value stored in memory."
            : `Stored value: ${formatNumber(memory)}`}
        </p>
      </Panel>
    </aside>
  </main>
   <section className="max-w-6xl mx-auto px-4 pb-24">
  <div className="max-w-4xl">
    <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
      Free Online Standard and Scientific Calculator
    </h2>

    <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-300 leading-relaxed">
      DuoCalc is a free online calculator for everyday maths and more advanced
      scientific calculations. Switch instantly between a standard calculator
      and a scientific calculator without installing anything.
    </p>

    <div className="mt-10 grid md:grid-cols-2 gap-6">
      <div className="rounded-3xl border border-black/5 dark:border-white/10 bg-white/60 dark:bg-neutral-900/60 p-6">
        <h3 className="text-xl font-bold">
          Standard Calculator
        </h3>

        <p className="mt-3 text-neutral-600 dark:text-neutral-300 leading-relaxed">
          Use the standard calculator for addition, subtraction,
          multiplication, division, percentages, decimals and everyday
          calculations.
        </p>
      </div>

      <div className="rounded-3xl border border-black/5 dark:border-white/10 bg-white/60 dark:bg-neutral-900/60 p-6">
        <h3 className="text-xl font-bold">
          Scientific Calculator
        </h3>

        <p className="mt-3 text-neutral-600 dark:text-neutral-300 leading-relaxed">
          Use scientific mode for trigonometric functions, logarithms,
          square roots, cube roots, powers, factorials, π, e and DEG or RAD
          angle modes.
        </p>
      </div>
    </div>

    <h2 className="mt-12 text-2xl font-bold">
      Why use DuoCalc?
    </h2>

    <ul className="mt-5 space-y-3 text-neutral-600 dark:text-neutral-300">
      <li>Fast and free to use in your browser.</li>
      <li>Switch between standard and scientific modes.</li>
      <li>Works with keyboard input.</li>
      <li>Keeps a calculation history.</li>
      <li>Works on desktop, tablet and mobile.</li>
    </ul>

    <div className="mt-12 rounded-3xl bg-indigo-50 dark:bg-indigo-950/30 p-6">
      <h2 className="text-xl font-bold">
        Need a percentage calculation?
      </h2>

      <p className="mt-2 text-neutral-600 dark:text-neutral-300">
        Use our dedicated percentage calculator for quick percentage
        calculations and examples.
      </p>

      <Link
        to="/percentage-calculator"
        className="inline-block mt-4 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
      >
        Open Percentage Calculator →
      </Link>
    </div>
  </div>
</section>
</>
);

  function onPress(label){
    switch(label){
      case "MC": return memClear();
      case "MR": return memRead();
      case "M+": return memPlus();
      case "M-": return memMinus();
      case "C": return clearAll();
      case "CE": return clearEntry();
      case "⌫": return backspace();
      case "=": return doEquals();
      case "+": case "-": case "*": case "/": case "^": case "%": case "(": case ")": return append(label);
      case ".": return append(".");
      case "±": return append("neg(");
      case "1/x": return append("inv(");
      case "0": case "1": case "2": case "3": case "4": case "5": case "6": case "7": case "8": case "9": return append(label);
      case "sin": case "cos": case "tan": case "asin": case "acos": case "atan": case "ln": case "log": case "sqrt": case "cbrt": case "abs": case "exp": case "pow10": return append(label+"(");
      case "x²": return append("^2");
      case "xʸ": return append("^");
      case "10^x": return append("pow10(");
      case "e^x": return append("exp(");
      case "π": return append("pi");
      case "e": return append("e");
      case "n!": return append("!");
      case "ANS": return append("ans");
      default: return;
    }
  }
}

function Hero() {
  return (
    <section className="max-w-7xl mx-auto px-4 py-12 md:py-16">
      <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center">

        {/* LEFT SIDE */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Free Online Calculators
          </p>

          <h1 className="mt-3 text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
            Calculate quickly with{" "}
            <span className="text-indigo-600">
              DuoCalc.
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-lg md:text-xl leading-relaxed text-neutral-600 dark:text-neutral-300">
            Fast, simple calculators for everyday maths, scientific
            calculations, percentages and more.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/calculator"
              className="rounded-2xl px-6 py-3 bg-indigo-600 text-white font-semibold hover:bg-indigo-700 shadow-sm"
            >
              Open Main Calculator
            </Link>

            <Link
              to="/features"
              className="rounded-2xl px-6 py-3 bg-white dark:bg-neutral-800 border border-black/5 dark:border-white/10 font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-700 shadow-sm"
            >
              Explore Features
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-500 dark:text-neutral-400">
            <span>✓ Free to use</span>
            <span>✓ No account needed</span>
            <span>✓ Mobile friendly</span>
            <span>✓ Keyboard support</span>
          </div>
        </div>

        {/* CALCULATOR CARDS */}
        <div className="grid sm:grid-cols-2 gap-5">
          {calculators.slice(0, 4).map((calculator) => (
            <CalculatorCard
              key={calculator.path}
              calculator={calculator}
            />
          ))}
        </div>

      </div>
    </section>
  );
}

function FeaturesPage() {
  const features = [
    {
      icon: "⚡",
      title: "Fast calculations",
      description:
        "Enter calculations instantly using the on-screen keypad or your keyboard.",
    },
    {
      icon: "🧮",
      title: "Two calculator modes",
      description:
        "Switch between a simple standard calculator and a powerful scientific calculator.",
    },
    {
      icon: "📐",
      title: "DEG & RAD",
      description:
        "Choose degrees or radians when working with trigonometric functions.",
    },
    {
      icon: "⌨️",
      title: "Keyboard support",
      description:
        "Use numbers, operators, Enter, Backspace and brackets directly from your keyboard.",
    },
    {
      icon: "📋",
      title: "Safe maths paste",
      description:
        "Paste mathematical expressions and DuoCalc automatically handles common maths symbols.",
    },
    {
      icon: "↻",
      title: "Calculation history",
      description:
        "See previous calculations and quickly reuse earlier results.",
    },
    {
      icon: "💾",
      title: "Calculator memory",
      description:
        "Use MC, MR, M+ and M− for calculations that require temporary stored values.",
    },
    {
      icon: "🌙",
      title: "Dark mode",
      description:
        "Switch between light and dark themes for comfortable use at any time.",
    },
    {
      icon: "📱",
      title: "Responsive design",
      description:
        "Use DuoCalc on desktop, tablet or mobile without installing an app.",
    },
  ];

  return (
    <main className="max-w-6xl mx-auto px-4 py-12 md:py-16">

      {/* INTRO */}
      <div className="max-w-4xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          DuoCalc Features
        </p>

        <h1 className="mt-3 text-4xl md:text-5xl font-extrabold tracking-tight">
          Everything you need to calculate quickly.
        </h1>

        <p className="mt-6 text-lg leading-relaxed text-neutral-600 dark:text-neutral-300">
          DuoCalc combines everyday calculations, scientific maths and
          dedicated calculator tools in one fast, simple and mobile-friendly
          website.
        </p>
      </div>

      {/* MAIN CALCULATOR */}
      <section className="mt-12 rounded-3xl border border-black/5 dark:border-white/10 bg-white/70 dark:bg-neutral-900/70 p-7 md:p-9 shadow-sm">
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-8 items-center">
          <div>
            <div className="inline-flex rounded-xl bg-indigo-100 dark:bg-indigo-950/50 px-3 py-1 text-sm font-semibold text-indigo-700 dark:text-indigo-300">
              Main Calculator
            </div>

            <h2 className="mt-4 text-3xl font-bold">
              Standard & Scientific Calculator
            </h2>

            <p className="mt-4 leading-relaxed text-neutral-600 dark:text-neutral-300">
              Use Standard mode for everyday arithmetic including addition,
              subtraction, multiplication, division, percentages and decimals.
              Switch to Scientific mode when you need trigonometry, logarithms,
              roots, powers, factorials, π, e and more.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/calculator"
                className="rounded-2xl px-5 py-3 bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
              >
                Open Calculator
              </Link>

              <a
                href="#all-features"
                className="rounded-2xl px-5 py-3 bg-neutral-200 dark:bg-neutral-800 font-semibold hover:bg-neutral-300 dark:hover:bg-neutral-700"
              >
                View Features
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-neutral-100 dark:bg-neutral-800 p-5">
              <div className="text-2xl">＋</div>
              <div className="mt-3 font-bold">Standard</div>
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                Everyday calculations
              </p>
            </div>

            <div className="rounded-2xl bg-neutral-100 dark:bg-neutral-800 p-5">
              <div className="text-2xl">∑</div>
              <div className="mt-3 font-bold">Scientific</div>
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                Advanced maths tools
              </p>
            </div>

            <div className="rounded-2xl bg-neutral-100 dark:bg-neutral-800 p-5">
              <div className="text-2xl">↻</div>
              <div className="mt-3 font-bold">History</div>
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                Revisit your results
              </p>
            </div>

            <div className="rounded-2xl bg-neutral-100 dark:bg-neutral-800 p-5">
              <div className="text-2xl">⌨️</div>
              <div className="mt-3 font-bold">Keyboard</div>
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                Type calculations quickly
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PERCENTAGE CALCULATOR */}
      <section className="mt-6 rounded-3xl bg-indigo-50 dark:bg-indigo-950/30 p-7 md:p-9">
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-8 items-center">
          <div>
            <div className="inline-flex rounded-xl bg-white dark:bg-neutral-900 px-3 py-1 text-sm font-semibold text-indigo-700 dark:text-indigo-300">
              Dedicated Tool
            </div>

            <h2 className="mt-4 text-3xl font-bold">
              Percentage Calculator
            </h2>

            <p className="mt-4 leading-relaxed text-neutral-600 dark:text-neutral-300">
              Quickly calculate a percentage of any number using a simpler,
              dedicated tool. The page also explains percentage formulas,
              examples and common percentage questions.
            </p>

            <Link
              to="/percentage-calculator"
              className="inline-block mt-6 rounded-2xl px-5 py-3 bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
            >
              Open Percentage Calculator
            </Link>
          </div>

          <div className="rounded-3xl bg-white/80 dark:bg-neutral-900/80 border border-black/5 dark:border-white/10 p-7 text-center">
            <div className="text-5xl font-bold text-indigo-600 dark:text-indigo-400">
              %
            </div>

            <p className="mt-4 font-bold text-lg">
              Quick percentage calculations
            </p>

            <p className="mt-2 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
              For example, instantly find 20% of 150, 12.5% of 80 and much
              more.
            </p>
          </div>
        </div>
      </section>

      {/* ALL FEATURES */}
      <section id="all-features" className="mt-16">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Built for everyday use
          </p>

          <h2 className="mt-3 text-3xl font-bold">
            Powerful features without the complexity
          </h2>

          <p className="mt-3 text-neutral-600 dark:text-neutral-300">
            DuoCalc keeps useful calculator features easy to access without
            filling the interface with unnecessary controls.
          </p>
        </div>

        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-3xl border border-black/5 dark:border-white/10 bg-white/70 dark:bg-neutral-900/70 p-6 shadow-sm"
            >
              <div className="text-2xl">
                {feature.icon}
              </div>

              <h3 className="mt-4 text-lg font-bold">
                {feature.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mt-16 rounded-3xl bg-neutral-900 dark:bg-neutral-100 px-7 py-9 md:px-10 text-white dark:text-neutral-900">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold">
              Ready to calculate?
            </h2>

            <p className="mt-2 text-neutral-300 dark:text-neutral-600">
              Choose the calculator that best fits what you need.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/calculator"
              className="rounded-2xl px-5 py-3 bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
            >
              Main Calculator
            </Link>

            <Link
              to="/percentage-calculator"
              className="rounded-2xl px-5 py-3 bg-white text-neutral-900 dark:bg-neutral-800 dark:text-white font-semibold"
            >
              Percentage Calculator
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}

function AboutPage() {
  return (
    <main className="max-w-6xl mx-auto px-4 py-12 md:py-16">
      <div className="max-w-4xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          About DuoCalc
        </p>

        <h1 className="mt-3 text-4xl md:text-5xl font-extrabold tracking-tight">
          Simple calculations.
          <br />
          Powerful tools.
        </h1>

        <p className="mt-6 text-lg leading-relaxed text-neutral-600 dark:text-neutral-300">
          DuoCalc is a free online calculator built to make everyday maths and
          scientific calculations quick and simple. Everything runs directly
          in your browser, so there is nothing to install.
        </p>

        <div className="mt-12 grid md:grid-cols-3 gap-5">
          <div className="rounded-3xl border border-black/5 dark:border-white/10 bg-white/70 dark:bg-neutral-900/70 p-6 shadow-sm">
            <div className="text-2xl mb-3">⚡</div>

            <h2 className="text-lg font-bold">
              Fast
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              Open DuoCalc and start calculating immediately without signing
              up or downloading software.
            </p>
          </div>

          <div className="rounded-3xl border border-black/5 dark:border-white/10 bg-white/70 dark:bg-neutral-900/70 p-6 shadow-sm">
            <div className="text-2xl mb-3">🔒</div>

            <h2 className="text-lg font-bold">
              Privacy focused
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              Calculations are performed in your browser. DuoCalc is designed
              to keep the experience simple and privacy conscious.
            </p>
          </div>

          <div className="rounded-3xl border border-black/5 dark:border-white/10 bg-white/70 dark:bg-neutral-900/70 p-6 shadow-sm">
            <div className="text-2xl mb-3">📱</div>

            <h2 className="text-lg font-bold">
              Made for any device
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              Use DuoCalc on desktop, tablet or mobile with a responsive
              interface that works across screen sizes.
            </p>
          </div>
        </div>

        <div className="mt-12 rounded-3xl bg-indigo-50 dark:bg-indigo-950/30 p-7 md:p-8">
          <h2 className="text-2xl font-bold">
            More than a basic calculator
          </h2>

          <p className="mt-3 leading-relaxed text-neutral-600 dark:text-neutral-300">
            DuoCalc combines a standard calculator with scientific functions,
            calculation history, memory controls, keyboard input, DEG and RAD
            angle modes, and dedicated tools such as the Percentage Calculator.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/calculator"
              className="rounded-2xl px-5 py-3 bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
            >
              Open Calculator
            </Link>

            <Link
              to="/percentage-calculator"
              className="rounded-2xl px-5 py-3 bg-white dark:bg-neutral-800 border border-black/5 dark:border-white/10 font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-700"
            >
              Percentage Calculator
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

function PrivacyPage() {
  return (
    <main className="max-w-6xl mx-auto px-4 py-12 md:py-16">
      <div className="max-w-4xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          Privacy
        </p>

        <h1 className="mt-3 text-4xl md:text-5xl font-extrabold tracking-tight">
          Your calculations stay private.
        </h1>

        <p className="mt-6 text-lg leading-relaxed text-neutral-600 dark:text-neutral-300">
          DuoCalc is designed to keep calculations simple and privacy-conscious.
          Your calculations are processed directly in your browser rather than
          being sent to a remote calculator service.
        </p>

        <div className="mt-12 grid md:grid-cols-2 gap-5">
          <div className="rounded-3xl border border-black/5 dark:border-white/10 bg-white/70 dark:bg-neutral-900/70 p-6 shadow-sm">
            <div className="text-2xl mb-3">🔒</div>

            <h2 className="text-xl font-bold">
              Calculations stay in your browser
            </h2>

            <p className="mt-3 leading-relaxed text-neutral-600 dark:text-neutral-400">
              Standard and scientific calculations are performed locally on
              your device. DuoCalc does not require an account to use the
              calculator.
            </p>
          </div>

          <div className="rounded-3xl border border-black/5 dark:border-white/10 bg-white/70 dark:bg-neutral-900/70 p-6 shadow-sm">
            <div className="text-2xl mb-3">👤</div>

            <h2 className="text-xl font-bold">
              No account required
            </h2>

            <p className="mt-3 leading-relaxed text-neutral-600 dark:text-neutral-400">
              You can use DuoCalc without creating a profile, entering your
              name, or providing an email address.
            </p>
          </div>
        </div>

        <section className="mt-12 space-y-9">
          <div>
            <h2 className="text-2xl font-bold">
              Information we may receive
            </h2>

            <p className="mt-3 leading-relaxed text-neutral-600 dark:text-neutral-300">
              Like most websites, basic technical information may be processed
              by hosting, security, or analytics services used to operate and
              protect the website. This can include information such as browser
              type, device type, approximate region, pages visited, and
              technical request information.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold">
              Calculator history and preferences
            </h2>

            <p className="mt-3 leading-relaxed text-neutral-600 dark:text-neutral-300">
              Features such as calculator history, memory, or display
              preferences may be stored locally in your browser when required
              for the feature to work. Local browser data remains on your
              device unless you clear it.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold">
              Cookies
            </h2>

            <p className="mt-3 leading-relaxed text-neutral-600 dark:text-neutral-300">
              DuoCalc may use essential browser storage or cookies where
              required for site functionality, security, or preferences. If
              advertising or additional analytics services are introduced,
              this privacy notice should be updated to explain those services.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold">
              Third-party services
            </h2>

            <p className="mt-3 leading-relaxed text-neutral-600 dark:text-neutral-300">
              The website may rely on third-party infrastructure for hosting,
              security, domain services, or performance. Those providers may
              process limited technical information according to their own
              privacy practices.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold">
              Changes to this privacy notice
            </h2>

            <p className="mt-3 leading-relaxed text-neutral-600 dark:text-neutral-300">
              This page may be updated if DuoCalc adds new features, analytics,
              advertising, or other services that affect how information is
              processed.
            </p>
          </div>
        </section>

        <div className="mt-12 rounded-3xl bg-indigo-50 dark:bg-indigo-950/30 p-7">
          <h2 className="text-xl font-bold">
            Privacy-first calculations
          </h2>

          <p className="mt-2 text-neutral-600 dark:text-neutral-300">
            You can use the main DuoCalc calculator without creating an account.
          </p>

          <Link
            to="/calculator"
            className="inline-block mt-4 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Open Calculator →
          </Link>
        </div>
      </div>
    </main>
  );
}

function Layout({children, theme, setTheme}){
  const isDark = theme === "dark";
  return (
    <div className={isDark ? "dark" : ""}>
      <div className={`min-h-screen w-full bg-gradient-to-br ${isDark?"from-neutral-900 via-neutral-950 to-black text-neutral-100":"from-amber-50 via-sky-50 to-purple-50 text-neutral-900"}`}>
        <header className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3" aria-label="Go to home"><Logo size={40} /></Link>
          <nav className="flex items-center gap-2 md:gap-4">
            <Link className="px-3 py-2 rounded-xl hover:bg-neutral-200 dark:hover:bg-neutral-800" to="/features">Features</Link>
            <Link className="px-3 py-2 rounded-xl hover:bg-neutral-200 dark:hover:bg-neutral-800" to="/about">About</Link>
            <Link className="px-3 py-2 rounded-xl hover:bg-neutral-200 dark:hover:bg-neutral-800" to="/privacy">Privacy</Link>
            <button onClick={()=>setTheme(t=>t==="dark"?"light":"dark")} className="rounded-2xl px-3 py-2 text-sm bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 ml-2">
              {theme==="dark"?"☀️ Switch to Light":"🌙 Switch to Dark"}
            </button>
          </nav>
        </header>
        {children}
        <footer className="max-w-6xl mx-auto px-4 pb-10">
          <div className="text-xs text-neutral-500 dark:text-neutral-400 flex flex-wrap items-center justify-between gap-2">
            <span>© {new Date().getFullYear()} Dual Calculator • Built with React + Tailwind</span>
            <span>DualCalc logo © You. No tracking.</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default function App(){
  const [theme, setTheme] = useState(()=>{
    if(typeof window!=="undefined"){
      try{ const saved=localStorage.getItem("dualcalc-theme"); if(saved==="dark"||saved==="light") return saved; }catch{}
      if(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
    }
    return "light";
  });
  useEffect(()=>{ const root=document.documentElement; if(theme==="dark") root.classList.add("dark"); else root.classList.remove("dark"); try{ localStorage.setItem("dualcalc-theme", theme); }catch{} },[theme]);
  return (
    <Router>
      <Layout theme={theme} setTheme={setTheme}>
        <Routes>
          {/* Home keeps hero + inline calculator */}
          <Route path="/" element={<><Hero /><Calculator theme={theme} /></>} />
          {/* NEW: dedicated calculator route for the button */}
          <Route path="/calculator" element={<Calculator theme={theme} />} />
          {/* New SEO percentage calculator page */}
          <Route
            path="/percentage-calculator"
            element={<PercentageCalculator />}
          />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="*" element={<Navigate to="/calculator" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
}
