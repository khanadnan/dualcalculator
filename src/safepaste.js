import { tokenize, toRPN } from './engine.js';

export const ALLOWED_FUNCS = ["sin","cos","tan","asin","acos","atan","ln","log","sqrt","cbrt","abs","exp","pow10","inv","neg"];
export const ALLOWED_CONSTS = ["pi","e","ans"];
export const SAFE_CHARS_REGEX = /^[0-9+\-*/^()!%.\s_a-zA-Zπ√÷×·−—–,]*$/;

export function normalizeMathText(raw){
  let s = (raw || "").toString();
  if (s.length > 2000) s = s.slice(0,2000);

  s = s
    .replace(/[−—–]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/[÷]/g, "/")
    .replace(/π/gi, "pi")
    .replace(/√/g, "sqrt")
    .replace(/[‘’‚‛“”„‟]/g, "");

  // Process numeric tokens individually to handle decimal commas and thousands separators
  s = s.replace(/\d[\d.,]*/g, (token) => {
    const hasDot = token.includes('.');
    const commaCount = (token.match(/,/g) || []).length;

    // If there's exactly one comma and no dot, treat the comma as decimal
    if (!hasDot && commaCount === 1) {
      token = token.replace(',', '.');
    }

    // Remove any remaining thousands commas like 1,234 or 1,234,567
    token = token.replace(/,(?=\d{3}(\D|$))/g, "");

    return token;
  });

  // Auto-wrap sqrt input without parentheses
  s = s.replace(/\bsqrt\s*\(\s*/g, "sqrt(");
  s = s.replace(/\bsqrt\s*(pi|e|ans)\b/gi, (_m, word)=> "sqrt(" + word + ")");
  s = s.replace(/\bsqrt\s*(-?\d+(?:\.\d+)?)/g, (_m, num)=> "sqrt(" + num + ")");

  return s.trim();
}

export function validateMathOnly(s){
  if (!SAFE_CHARS_REGEX.test(s)) return { ok:false, reason:"Contains unsupported characters" };
  try {
    const toks = tokenize(s);
    for (const t of toks) {
      if (t.type === "ident") {
        if (!(ALLOWED_FUNCS.includes(t.value) || ALLOWED_CONSTS.includes(t.value))) {
          return { ok:false, reason:`Unknown word: ${t.value}` };
        }
      }
    }
    toRPN(toks, { angleMode: "DEG" });
  } catch (e) {
    return { ok:false, reason: e.message || "Invalid expression" };
  }
  return { ok:true, reason:"" };
}
