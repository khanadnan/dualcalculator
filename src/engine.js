export function tokenize(expr){
  const tokens=[]; let i=0;
  const isL=c=>/[a-zA-Z_]/.test(c), isD=c=>/[0-9]/.test(c), isS=c=>/\s/.test(c);
  while(i<expr.length){
    const c=expr[i];
    if(isS(c)){ i++; continue; }
    if(isD(c)||(c==='.'&&isD(expr[i+1]||''))){
      let num=c; i++;
      while(i<expr.length&&/[0-9_.]/.test(expr[i])) num+=expr[i++];
      const exponent=expr.slice(i).match(/^[eE][+-]?\d+/); if(exponent){num+=exponent[0];i+=exponent[0].length;}
      num=num.replace(/_/g,'');
      if(!/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(num)||!Number.isFinite(Number(num))) throw new Error("Invalid number");
      tokens.push({type:"number",value:parseFloat(num)});
      continue;
    }
    if(isL(c)){
      let id=c; i++;
      while(i<expr.length&&/[a-zA-Z0-9_]/.test(expr[i])) id+=expr[i++];
      tokens.push({type:"ident",value:id.toLowerCase()});
      continue;
    }
    if("+-*/^()!%".includes(c)){ tokens.push({type:"op",value:c}); i++; continue; }
    throw new Error("Unexpected char "+c);
  }
  return tokens;
}

export function toRPN(tokens,{angleMode}={}){
  const out=[],ops=[];
  const prec={"u-":4,"^":5,"*":3,"/":3,"+":2,"-":2},right={"^":true};
  const isF=id=>["sin","cos","tan","asin","acos","atan","ln","log","sqrt","cbrt","abs","exp","pow10","inv","neg"].includes(id);
  const isC=id=>["pi","e","ans"].includes(id);
  let needOperand=true,postfix=false;
  for(let i=0;i<tokens.length;i++){
    const t=tokens[i],v=t.value;
    if(t.type==="number"||t.type==="ident"&&isC(v)){
      if(!needOperand)throw Error("Enter an operator between values.");
      out.push(t.type==="number"?t:{type:"const",value:v});needOperand=false;postfix=false;continue;
    }
    if(t.type==="ident"){
      if(!isF(v))throw Error("Unknown function "+v);
      if(!needOperand||tokens[i+1]?.value!=="(")throw Error("Use function parentheses, for example sin(30).");
      ops.push({type:"func",value:v});continue;
    }
    if(t.type!=="op")throw Error("Invalid expression.");
    if(v==="("){
      if(!needOperand)throw Error("Enter an operator before parentheses.");
      ops.push(t);continue;
    }
    if(v===")"){
      if(needOperand)throw Error("Enter a value before the closing parenthesis.");
      let found=false;
      while(ops.length){const top=ops.pop();if(top.value==="("){found=true;if(ops.at(-1)?.type==="func")out.push(ops.pop());break;}out.push(top)}
      if(!found)throw Error("Mismatched parentheses.");
      postfix=false;continue;
    }
    if(v==="!"||v==="%"){
      if(needOperand||postfix)throw Error("Enter a value before the postfix operator.");
      out.push(t);postfix=true;continue;
    }
    if(needOperand){
      if(v==="-"){ops.push({type:"op",value:"u-"});continue;}
      if(v==="+")continue;
      throw Error("Enter a value before the operator.");
    }
    while(ops.length&&ops.at(-1).value!=="("&&((right[v]&&prec[v]<prec[ops.at(-1).value])||(!right[v]&&prec[v]<=prec[ops.at(-1).value])))out.push(ops.pop());
    ops.push(t);needOperand=true;postfix=false;
  }
  if(needOperand)throw Error("Complete the expression.");
  while(ops.length){const top=ops.pop();if(top.value==="("||top.type==="func")throw Error("Mismatched parentheses.");out.push(top)}
  return out;
}

export function evalRPN(rpn,{angleMode,ansValue}){
  const st=[]; const toR=x=>angleMode==="DEG"?(x*Math.PI)/180:x; const fromR=x=>angleMode==="DEG"?(x*180)/Math.PI:x;
  const pop=()=>{ if(!st.length) throw new Error("Stack underflow"); return st.pop(); };
  for(const t of rpn){
    if(t.type==="number"){ st.push(t.value); continue; }
    if(t.type==="const"){ st.push(t.value==="pi"?Math.PI:t.value==="e"?Math.E:ansValue??0); continue; }
    if(t.type==="func"){
      const a=pop(); let v;
      switch(t.value){
        case "sin": {const q=angleMode==="DEG"?a/90:a/(Math.PI/2);v=Number.isInteger(q)&&Math.abs(q)<1e14?[0,1,0,-1][(q%4+4)%4]:Math.sin(toR(a));break;}
        case "cos": {const q=angleMode==="DEG"?a/90:a/(Math.PI/2);v=Number.isInteger(q)&&Math.abs(q)<1e14?[1,0,-1,0][(q%4+4)%4]:Math.cos(toR(a));break;}
        case "tan": {const q=angleMode==="DEG"?a/90:a/(Math.PI/2);if(Number.isInteger(q)&&Math.abs(q)<1e14){if(Math.abs(q%2)===1)throw Error("Tangent is undefined at this angle.");v=0;}else v=Math.tan(toR(a));break;}
        case "asin": v=fromR(Math.asin(a)); break;
        case "acos": v=fromR(Math.acos(a)); break;
        case "atan": v=fromR(Math.atan(a)); break;
        case "ln": v=Math.log(a); break;
        case "log": v=Math.log10?Math.log10(a):Math.log(a)/Math.LN10; break;
        case "sqrt": v=Math.sqrt(a); break;
        case "cbrt": v=Math.cbrt?Math.cbrt(a):Math.pow(a,1/3); break;
        case "abs": v=Math.abs(a); break;
        case "exp": v=Math.exp(a); break;
        case "pow10": v=Math.pow(10,a); break;
        case "inv": v=1/a; break;
        case "neg": v=-a; break;
        default: throw new Error("Unknown func");
      }
      if(!isFinite(v)) throw new Error("Math error");
      st.push(v); continue;
    }
    if(t.type==="op"){
      if(t.value==="u-"){ st.push(-pop()); continue; }
      if(t.value==="!"){ const n=pop(); const k=Math.round(n); if(Math.abs(n-k)>1e-9||k<0) throw new Error("Factorial domain"); let res=1; for(let i=2;i<=k;i++){ res*=i; if(!isFinite(res)) throw new Error("Overflow"); } st.push(res); continue; }
      if(t.value==="%"){ const a=pop(); st.push(a/100); continue; }
      const b=pop(), a=pop(); let v;
      switch(t.value){ case "+": v=a+b; break; case "-": v=a-b; break; case "*": v=a*b; break; case "/": v=a/b; break; case "^": v=Math.pow(a,b); break; default: throw new Error("Unknown op"); }
      if(!isFinite(v)) throw new Error("Math error");
      st.push(v); continue;
    }
    throw new Error("Bad RPN");
  }
  if(st.length!==1) throw new Error("Malformed expression");
  return st[0];
}

export const evaluateExpression=(expr,opts)=>evalRPN(toRPN(tokenize(expr),opts),opts);
export function formatNumber(x){
  if(typeof x!=="number"||!isFinite(x)) return "Error";
  if(Object.is(x,-0)) x=0;
  const abs=Math.abs(x);
  if((abs>=1e12||(abs>0&&abs<1e-9))&&abs!==0) return x.toExponential(10).replace(/\.0+e/,"e").replace(/e\+?/,"e");
  let s=x.toPrecision(12);
  if(s.includes("e")) return s.replace(/\.0+e/,"e").replace(/e\+?/,"e");
  return String(parseFloat(s));
}

