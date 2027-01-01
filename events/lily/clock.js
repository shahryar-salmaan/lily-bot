// What happens by itself at a time: birthdays, the daily question, daily messages, the end of a giveaway.
import { MONEY, change, group, keep, num, page, person, pick, today } from '../../commands/lily/_lib.mjs';
import { kindName } from '../../commands/lily/_kinds.mjs';
import { QUESTIONS } from '../../commands/lily/_words.mjs';

const clockOf = (at) => new Date(at + 6 * 3600000).toISOString().slice(11, 16);   // in Bangladesh
const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
/** Due when its time has come today, at most half an hour ago: after a long pause nothing old is sent. */
export const due = (time, last, at = Date.now()) => { const late = minutes(clockOf(at)) - minutes(time); return last !== today(at) && late >= 0 && late <= 30; };

export async function look({ store, api }, at = Date.now()) {
  const say = (chat, text, more) => api.send(chat, text, more).catch((e) => { console.error(`⚠️  ${e.message}`); return null; });
  for (const key of Object.keys(store.data || {}).filter((k) => k.startsWith('group:'))) {
    const chat = key.slice(6); const g = group(store, chat); const day = today(at);
    // written down first, so nothing is said twice
    if (g.question && due(g.question.time, g.question.last, at)) { keep(store, chat, { question: { ...g.question, last: day } }); await say(chat, page('💬 Question of the day', pick(QUESTIONS))); }
    for (const [i, r] of (g.repeat || []).entries()) if (due(r.time, r.last, at)) { keep(store, chat, { repeat: group(store, chat).repeat.map((x, k) => (k === i ? { ...x, last: day } : x)) }); await say(chat, r.text); }
    const born = Object.entries(g.birthdays || {}).filter(([, b]) => b.m === Number(day.slice(5, 7)) && b.d === Number(day.slice(8)));
    if (born.length && due('09:00', g.wished, at)) {
      keep(store, chat, { wished: day }); const here = new Set((await api.call('chat', { chat }).catch(() => null))?.members?.map((m) => m.id) || []);
      for (const [id, b] of born) if (here.has(id)) await say(chat, `🎂 Happy birthday, @${b.username}!\n\n${pick(['May your year be full of good people and good food.', 'Today everybody has to be nice to you.', 'The cake is yours, we only want a small piece.'])} 🌸`);
    }
  }
  const all = store.get('giveaways', []); const over = all.filter((x) => x.at <= at); if (!over.length) return;
  store.set('giveaways', all.filter((x) => x.at > at)); store.saveNow?.();
  for (const x of over) {
    const in_ = Object.entries(x.who); const [id, name] = in_.length ? pick(in_) : [x.by, x.name];
    change(store, id, { points: person(store, id).points + x.n });
    await say(x.chat, in_.length ? page(`🎁 ${name} wins ${num(x.n)} ${MONEY}!`, `From ${x.name}. ${in_.length} ${in_.length === 1 ? 'person' : 'people'} joined.`) : `🎁 Nobody joined, so ${x.name} keeps the ${num(x.n)} ${MONEY}`, { once: x.once });
  }
}

let running = false;
export default {
  on: 'ready',
  run(ctx) {
    // a group can switch kinds of commands off
    ctx.bot.allow = (c, at) => { const off = at.isGroup && group(ctx.store, at.chat.id).off; return off?.length && off.includes(kindName(c)) ? 'The admins of this group turned that off.' : null; };
    setInterval(async () => { if (running) return; running = true; try { await look(ctx); } catch (e) { console.error(`⚠️  clock: ${e.message}`); } finally { running = false; } }, 20000).unref?.();
  },
};
