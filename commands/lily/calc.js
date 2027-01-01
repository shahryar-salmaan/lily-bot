/** Works out sums with + - * / % ^ and brackets. It reads them itself: nothing anybody writes is ever run as code. */
export function sum(text) {
  const all = text.replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '').match(/\d+\.?\d*|\.\d+|[-+*/%^()]|\S/g) || []; let i = 0;
  const bad = () => { throw new Error('not a sum'); };
  const one = () => {
    const t = all[i]; i += 1;
    if (t === '-') return -power();
    if (t === '+') return power();
    if (t === '(') { const v = add(); if (all[i] !== ')') bad(); i += 1; return v; }
    return /^[\d.]/.test(t || '') && !Number.isNaN(Number(t)) ? Number(t) : bad();
  };
  const power = () => { const a = one(); if (all[i] !== '^') return a; i += 1; return a ** power(); };
  const times = () => { let a = power(); while (['*', '/', '%'].includes(all[i])) { const o = all[i]; i += 1; const b = power(); a = o === '*' ? a * b : o === '/' ? a / b : a % b; } return a; };
  const add = () => { let a = times(); while (['+', '-'].includes(all[i])) { const o = all[i]; i += 1; const b = times(); a = o === '+' ? a + b : a - b; } return a; };
  const v = add();
  if (i < all.length || !Number.isFinite(v)) bad();
  return Number(v.toPrecision(12));
}

export default {
  name: 'calc', aliases: ['math'], about: 'Work out a sum', usage: 'calc (12 + 8) * 3',
  async run(ctx) {
    let v; try { v = ctx.text.length <= 200 ? sum(ctx.text) : null; } catch { v = null; }
    return ctx.reply(v === null ? `I can't work that out. Like this:\n${ctx.config.prefix}${this.usage}` : `= ${v}`);
  },
};
