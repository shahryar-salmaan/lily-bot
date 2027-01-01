// Small helpers for every day.
import { change, group, keep, page, person, today, wait } from './_lib.mjs';

const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "14 april", "april 14 2027" or "2027-04-14" as { y, m, d }, or null. */
export function dateOf(t) {
  const s = t.trim().toLowerCase(); let y; let m; let d; let x;
  if ((x = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) [, y, m, d] = x.map(Number);
  else if ((x = /^(\d{1,2})(?:st|nd|rd|th)? ([a-z]{3,9})\.?,?(?: (\d{4}))?$/.exec(s) || (/^([a-z]{3,9})\.? (\d{1,2})(?:st|nd|rd|th)?,?(?: (\d{4}))?$/.exec(s)))) {
    const first = /^\d/.test(x[1]); d = Number(first ? x[1] : x[2]); const w = first ? x[2] : x[1]; m = M.findIndex((n) => n.toLowerCase().startsWith(w)) + 1; y = x[3] ? Number(x[3]) : undefined;
  } else return null;
  const real = new Date(Date.UTC(y ?? 2028, m - 1, d)); return m >= 1 && real.getUTCMonth() === m - 1 && real.getUTCDate() === d ? { y, m, d } : null;
}
export const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
/** The next time this day comes, today included. 29 February goes to the next year that has one. */
export function nextOf({ y, m, d }, now = today()) { if (y) return iso(y, m, d); for (let n = Number(now.slice(0, 4)); ; n += 1) { const at = iso(n, m, d); if (at >= now && new Date(`${at}T00:00:00Z`).getUTCDate() === d) return at; } }

const UNITS = { km: ['length', 1000], m: ['length', 1], cm: ['length', 0.01], mm: ['length', 0.001], mile: ['length', 1609.344], ft: ['length', 0.3048], inch: ['length', 0.0254], yard: ['length', 0.9144], kg: ['weight', 1000], g: ['weight', 1], lb: ['weight', 453.59237], oz: ['weight', 28.349523], tola: ['weight', 11.6638038], l: ['room', 1], ml: ['room', 0.001], gallon: ['room', 3.785411784], cup: ['room', 0.2365882365], kmh: ['speed', 1], mph: ['speed', 1.609344], ms: ['speed', 3.6], katha: ['land', 720], bigha: ['land', 14400], decimal: ['land', 435.6], acre: ['land', 43560], sqft: ['land', 1], sqm: ['land', 10.7639104] };
const unit = (w) => { const u = w.toLowerCase(); const other = { miles: 'mile', feet: 'ft', foot: 'ft', inches: 'inch', in: 'inch', lbs: 'lb', pounds: 'lb', litre: 'l', liter: 'l', litres: 'l', liters: 'l', cups: 'cup', gallons: 'gallon', acres: 'acre', yards: 'yard', metre: 'm', meter: 'm', meters: 'm' }; return Object.hasOwn(UNITS, u) ? u : Object.hasOwn(other, u) ? other[u] : undefined; };
/** 5 km in miles. Temperatures too: 98 f c. */
export function units(t) {
  const [, n, a, b] = /^(-?[\d.]+)\s*°?([a-z]+)\s+(?:to\s+|in\s+)?°?([a-z]+)$/i.exec(t.trim()) || []; if (!a || Number.isNaN(Number(n))) return null;
  const x = `${a}${b}`.toLowerCase(); if (x === 'cf') return [n * 9 / 5 + 32, '°F']; if (x === 'fc') return [(n - 32) * 5 / 9, '°C'];
  const [p, q] = [unit(a), unit(b)]; return p && q && UNITS[p][0] === UNITS[q][0] ? [n * UNITS[p][1] / UNITS[q][1], q] : null;
}
const MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
const BACK = Object.fromEntries(Object.entries(MORSE).map(([a, b]) => [b, a]));
export const morse = (t) => (/^[\s./-]+$/.test(t) ? t.trim().split(/\s*\/\s*/).map((w) => w.split(/\s+/).map((c) => BACK[c] || '?').join('')).join(' ') : t.toLowerCase().split(/\s+/).map((w) => [...w].map((c) => MORSE[c]).filter(Boolean).join(' ')).filter(Boolean).join(' / '));
const like = (ctx, c) => ctx.reply(`Like this:\n${ctx.config.prefix}${c.usage.replace(/ \(.*$/s, '')}`);

export default [
  {
    name: 'countdown', aliases: ['days'], about: 'How many days until a date, or since', usage: 'countdown 14 april', kind: 'tools',
    run(ctx) { const d = dateOf(ctx.text); if (!d) return like(ctx, this); const at = nextOf(d); const n = days(today(), at); return ctx.reply(n === 0 ? '🎉 That is today!' : `📆 ${Number(at.slice(8))} ${M[Number(at.slice(5, 7)) - 1]} ${at.slice(0, 4)}\n${Math.abs(n)} ${Math.abs(n) === 1 ? 'day' : 'days'} ${n > 0 ? 'to go' : 'ago'}`); },
  },
  {
    name: 'birthday', aliases: ['bday'], about: 'I wish you a happy birthday in this group', usage: 'birthday 14 april (birthday off forgets it)', kind: 'tools', where: 'group',
    async run(ctx) {
      const all = { ...group(ctx.store, ctx.chat.id).birthdays };
      if (ctx.text.toLowerCase() === 'off') { delete all[ctx.from.id]; keep(ctx.store, ctx.chat.id, { birthdays: all }); return ctx.react('👍'); }
      if (!ctx.text) { const here = new Set((await ctx.members()).map((m) => m.id)); const list = Object.entries(all).filter(([id]) => here.has(id)).map(([, b]) => ({ ...b, at: nextOf(b) })).sort((a, b) => (a.at < b.at ? -1 : 1)); return ctx.reply(list.length ? page('🎂 Birthdays here', list.slice(0, 15).map((b) => `${b.d} ${M[b.m - 1]}: ${b.name}`).join('\n')) : page('🎂 No birthdays yet', `Tell me yours:\n${ctx.config.prefix}birthday 14 april`)); }
      const d = dateOf(ctx.text); if (!d) return like(ctx, this);
      keep(ctx.store, ctx.chat.id, { birthdays: { ...all, [ctx.from.id]: { d: d.d, m: d.m, name: ctx.from.name, username: ctx.from.username } } });   // the day only, never the year
      return ctx.reply(`🎂 I'll remember: ${d.d} ${M[d.m - 1]}. Everyone in this group can see it.`);
    },
  },
  { name: 'units', about: 'Change units: length, weight, land, heat', usage: 'units 5 km mile (also kg lb, tola g, katha sqft, f c)', kind: 'tools', run(ctx) { const u = units(ctx.text); return u ? ctx.reply(`📏 ${ctx.text.replace(/\s+(?:to\s+|in\s+)?°?[a-z]+$/i, '')} = ${u[0].toLocaleString('en-US', { maximumFractionDigits: 3 })} ${u[1]}`) : like(ctx, this); } },
  { name: 'qr', about: 'A QR code of a link or words', usage: 'qr https://porch.bd', kind: 'tools', where: 'chat', cooldown: 5, run(ctx) { return ctx.text ? ctx.reply('', { photo: `https://api.qrserver.com/v1/create-qr-code/?size=500x500&margin=20&format=png&data=${encodeURIComponent(ctx.text.slice(0, 500))}` }) : like(ctx, this); } },
  { name: 'morse', about: 'Into Morse code and back', usage: 'morse sos', kind: 'tools', run(ctx) { const t = ctx.text || ctx.quoted?.text; const m = t && morse(t.slice(0, 300)); return m ? ctx.reply(m) : like(ctx, this); } },
  { name: 'binary', about: 'Into zeros and ones and back', usage: 'binary hi', kind: 'tools', run(ctx) { const t = ctx.text; if (!t) return like(ctx, this); return ctx.reply(/^[01\s]{8,}$/.test(t) && t.replace(/\s/g, '').length % 8 === 0 ? Buffer.from(t.replace(/\s/g, '').match(/.{8}/g).map((b) => Number.parseInt(b, 2))).toString('utf8') : [...Buffer.from(t.slice(0, 100))].map((b) => b.toString(2).padStart(8, '0')).join(' ')); } },
  { name: 'count', about: 'How many words and letters', usage: 'count your words (or answer to a message)', kind: 'tools', run(ctx) { const t = ctx.text || ctx.quoted?.text; if (!t) return like(ctx, this); const w = t.trim().split(/\s+/).length; return ctx.reply(`🔢 ${w} ${w === 1 ? 'word' : 'words'}, ${[...t].length} letters and signs`); } },
  {
    name: 'teams', about: 'Put everyone, or the names you give, into teams', usage: 'teams 2 (or: teams 2 Nadia, Tanvir, Riya, Sam)', kind: 'tools', where: 'chat',
    async run(ctx) { const n = Number(ctx.args[0]); if (!(n >= 2 && n <= 10)) return like(ctx, this); const named = ctx.args.slice(1).join(' ').split(',').map((x) => x.trim()).filter(Boolean); const all = (named.length ? named : (await ctx.members()).filter((m) => !m.is_bot).map((m) => m.name)).sort(() => Math.random() - 0.5); if (all.length < n) return ctx.reply('There are not enough people for that.'); return ctx.reply(page(...Array.from({ length: n }, (_, i) => `${['🔴', '🔵', '🟢', '🟡', '🟣', '🟠', '🟤', '⚪', '🩷', '🩵'][i]} Team ${i + 1}\n${all.filter((_x, k) => k % n === i).join('\n')}`))); },
  },
  {
    name: 'reminders', about: 'Your reminders that are waiting', usage: 'reminders (reminders delete 1)', kind: 'tools', where: 'chat',
    async run(ctx) {
      const all = ctx.store.get('reminders', []); const mine = all.filter((r) => r.person === ctx.from.id && r.chat === ctx.chat.id).sort((a, b) => a.at - b.at);
      const [, i] = /^delete (\d+)$/i.exec(ctx.text) || []; if (i) { const gone = mine[i - 1]; if (!gone) return ctx.reply(`There is no number ${i}.`); ctx.store.set('reminders', all.filter((r) => r !== gone)); return ctx.react('👍'); }
      return ctx.reply(mine.length ? page('⏰ Waiting', mine.map((r, k) => `${k + 1}. ${r.what}\nin ${wait(r.at - Date.now())}`).join('\n')) : page('⏰ Nothing is waiting', `${ctx.config.prefix}remind 10m drink water`));
    },
  },
  {
    name: 'forgetme', about: 'I forget everything I know about you', kind: 'tools', where: 'chat',
    async run(ctx) {
      const said = await ctx.ask(`Your points, garden, pet, list and reminders, everywhere I know you. This can't be undone.\n\nWrite yes to go on.`); if (!/^yes$/i.test(said?.text.trim() || '')) return said?.reply('Nothing changed. 🌸');
      const id = ctx.from.id; const mate = person(ctx.store, id).bestie; if (mate && person(ctx.store, mate.id).bestie?.id === id) change(ctx.store, mate.id, { bestie: null });
      ctx.store.set(`person:${id}`, null); ctx.store.set(`todo:${id}`, null); ctx.store.set('reminders', ctx.store.get('reminders', []).filter((r) => r.person !== id));
      for (const k of Object.keys(ctx.store.data || {})) if (k.startsWith('group:')) { const g = ctx.store.get(k); const { [id]: a, ...messages } = g.messages || {}; const { [id]: b, ...away } = g.away || {}; const { [id]: c, ...birthdays } = g.birthdays || {}; ctx.store.set(k, { ...g, messages, away, birthdays }); }   // warnings stay: they belong to the group
      return said.reply('Done. It is as if we just met. 🌱');
    },
  },
];
