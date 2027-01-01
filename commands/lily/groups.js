// What makes a group nicer. Most of it is for its admins.
import { randomUUID } from 'node:crypto';
import { MONEY, change, group, keep, level, num, page, person, pick, today, wait } from './_lib.mjs';
import { KINDS } from './_kinds.mjs';
import { QUESTIONS } from './_words.mjs';

const TIME = /^([01]?\d|2[0-3]):([0-5]\d)$/; const time = (t) => { const [, h, m] = TIME.exec(t || '') || []; return h ? `${h.padStart(2, '0')}:${m}` : null; };
const ASK = { m: 60000, h: 3600000, d: 86400000 };
const admin = { kind: 'admin', who: 'group admin', where: 'group' };
const like = (ctx, t) => ctx.reply(`Like this:\n${ctx.config.prefix}${t}`);

export default [
  {
    name: 'stats', about: 'This group in numbers', kind: 'group', where: 'group',
    async run(ctx) {
      const g = group(ctx.store, ctx.chat.id); const all = (await ctx.members()).filter((m) => !m.is_bot); const total = Object.values(g.messages).reduce((a, b) => a + b, 0); const d = g.days || {};
      const week = Array.from({ length: 7 }, (_, i) => today(Date.now() - (6 - i) * 86400000)); const most = Math.max(1, ...week.map((x) => d[x] || 0)); const first = [...all].sort((a, b) => (g.messages[b.id] || 0) - (g.messages[a.id] || 0))[0];
      return ctx.reply(page(`📊 ${ctx.chat.name}`, `${all.length} people\n${num(total)} messages since I came`, `The last seven days\n${week.map((x) => `${new Date(`${x}T00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' })} ${'🟩'.repeat(Math.ceil((d[x] || 0) / most * 7)) || '▫️'} ${d[x] || 0}`).join('\n')}`, first && g.messages[first.id] && `Writes the most: ${first.name}, level ${level(g.messages[first.id])}`));
    },
  },
  {
    name: 'giveaway', about: 'Give points away to somebody who wants them', usage: 'giveaway 100 10m', kind: 'group', where: 'group', cooldown: 20,
    async run(ctx) {
      const n = /^\d{1,5}$/.test(ctx.args[0] || '') ? Number(ctx.args[0]) : 0; const [, t, u] = /^(\d{1,3})([mhd])$/i.exec(ctx.args[1] || '10m') || []; const ms = t * ASK[u?.toLowerCase()]; if (!n || !ms || ms > 7 * ASK.d) return like(ctx, this.usage);
      if (person(ctx.store, ctx.from.id).points < n) return ctx.reply(`You don't have ${num(n)} ${MONEY}`);
      change(ctx.store, ctx.from.id, { points: person(ctx.store, ctx.from.id).points - n });
      try { const id = await ctx.send(page(`🎁 ${ctx.from.name} gives away ${num(n)} ${MONEY}`, `React to this message to join.\nIt ends in ${wait(ms)}.`)); ctx.store.set('giveaways', [...ctx.store.get('giveaways', []), { id: String(id), once: randomUUID(), chat: ctx.chat.id, by: ctx.from.id, name: ctx.from.name, n, at: Date.now() + ms, who: {} }]); ctx.store.saveNow?.(); return undefined; } catch (e) { change(ctx.store, ctx.from.id, { points: person(ctx.store, ctx.from.id).points + n }); throw e; }
    },
  },
  {
    ...admin, name: 'auto', about: 'I answer by myself when somebody writes certain words', usage: 'auto hello = Hi there! (auto shows all, auto delete hello)', cooldown: 2,
    run(ctx) {
      const all = { ...group(ctx.store, ctx.chat.id).auto }; const [, gone] = /^delete (.+)$/i.exec(ctx.text) || [];
      if (gone) { if (!Object.hasOwn(all, gone.toLowerCase())) return ctx.reply('I don\'t know that one.'); delete all[gone.toLowerCase()]; keep(ctx.store, ctx.chat.id, { auto: all }); return ctx.react('👍'); }
      if (!ctx.text) return ctx.reply(Object.keys(all).length ? page('💬 I answer to', Object.entries(all).map(([a, b]) => `${a} = ${b}`).join('\n')) : page('💬 No answers yet', `${ctx.config.prefix}auto hello = Hi there!`));
      const at = ctx.text.indexOf('='); const a = ctx.text.slice(0, at).trim().toLowerCase(); const b = ctx.text.slice(at + 1).trim(); if (at < 1 || a.length < 2 || !b) return like(ctx, 'auto hello = Hi there!');
      if (Object.keys(all).length >= 30 && !Object.hasOwn(all, a)) return ctx.reply('30 is the most. Delete one first.');
      keep(ctx.store, ctx.chat.id, { auto: { ...all, [a.slice(0, 60)]: b.slice(0, 500) } }); return ctx.react('👍');
    },
  },
  {
    ...admin, name: 'question', about: 'A question for everyone, every day', usage: 'question 20:00 (question off ends it)',
    run(ctx) { const t = time(ctx.args[0]); if (ctx.args[0]?.toLowerCase() === 'off') { keep(ctx.store, ctx.chat.id, { question: null }); return ctx.react('👍'); } if (!t) return ctx.reply(page(`💬 ${pick(QUESTIONS)}`, `Every day one? ${ctx.config.prefix}question 20:00`)); keep(ctx.store, ctx.chat.id, { question: { time: t, last: null } }); return ctx.reply(`💬 Every day at ${t}, Bangladesh time, I ask you all something.`); },
  },
  {
    ...admin, name: 'repeat', about: 'I write something at the same time every day', usage: 'repeat 09:00 Good morning! (repeat shows all, repeat delete 1)',
    run(ctx) {
      const all = group(ctx.store, ctx.chat.id).repeat || []; const [, i] = /^delete (\d+)$/i.exec(ctx.text) || [];
      if (i) { if (!all[i - 1]) return ctx.reply(`There is no number ${i}.`); keep(ctx.store, ctx.chat.id, { repeat: all.filter((_, k) => k !== i - 1) }); return ctx.react('👍'); }
      if (!ctx.text) return ctx.reply(all.length ? page('🔁 Every day', all.map((r, k) => `${k + 1}. ${r.time} ${r.text}`).join('\n')) : page('🔁 Nothing yet', `${ctx.config.prefix}repeat 09:00 Good morning!`));
      const t = time(ctx.args[0]); const words = ctx.text.replace(/^\S+\s*/, '').slice(0, 1000); if (!t || !words) return like(ctx, 'repeat 09:00 Good morning!'); if (all.length >= 5) return ctx.reply('Five is the most. Delete one first.');
      keep(ctx.store, ctx.chat.id, { repeat: [...all, { time: t, text: words, last: null }] }); return ctx.reply(`🔁 Every day at ${t}, Bangladesh time.`);
    },
  },
  {
    ...admin, name: 'calm', about: 'I ask people to slow down when they flood the chat', usage: 'calm on (or off)',
    run(ctx) { const t = ctx.args[0]?.toLowerCase(); if (!['on', 'off'].includes(t)) return ctx.reply(`It is ${group(ctx.store, ctx.chat.id).calm ? 'on' : 'off'}. ${ctx.config.prefix}calm on or off changes it.`); keep(ctx.store, ctx.chat.id, { calm: t === 'on' }); return ctx.react('👍'); },
  },
  {
    ...admin, name: 'switch', about: 'Turn a kind of commands off in this group', usage: 'switch games off (or on)',
    run(ctx) {
      const off = group(ctx.store, ctx.chat.id).off || []; const can = KINDS.map((k) => k[0]).filter((k) => !['tools', 'group'].includes(k)); const [what, how] = ctx.args.map((a) => a.toLowerCase());
      if (!can.includes(what) || !['on', 'off'].includes(how)) return ctx.reply(page('🎚️ In this group', can.map((k) => `${off.includes(k) ? '⚪' : '🟢'} ${k}`).join('\n'), `${ctx.config.prefix}switch games off`));
      keep(ctx.store, ctx.chat.id, { off: how === 'off' ? [...new Set([...off, what])] : off.filter((k) => k !== what) }); return ctx.react('👍');
    },
  },
];
