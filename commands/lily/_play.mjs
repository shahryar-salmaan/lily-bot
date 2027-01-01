// Games a whole chat can join: one at a time in each chat. events/lily/games.js brings them what people write.
import { MONEY, page, won } from './_lib.mjs';

const going = new Map();
export const game = (chat) => going.get(chat);

/** Starts one. hear(ctx, end) gives true when the message belonged to the game. [late]: said when nobody plays on for [ms]. */
export async function play(ctx, first, { hear, late = 'The game is over.', ms = 120000, players = null }) {
  const id = ctx.chat.id;
  if (going.has(id)) return ctx.reply('A game is already going on here. Finish it first, or write stop.');
  let timer;
  const text = () => (typeof late === 'function' ? late() : late);
  const end = () => { clearTimeout(timer); if (going.get(id) === g) going.delete(id); };
  const again = () => { clearTimeout(timer); timer = setTimeout(() => { end(); ctx.send(text()).catch(() => {}); }, ms); timer.unref?.(); };
  const g = {
    async hear(said) {
      if (players && !players.includes(said.from.id)) return false;
      if (/^stop$/i.test(said.text) && (said.from.id === ctx.from.id || players)) { end(); await said.reply(text()); return true; }
      const mine = await hear(said, end);
      if (mine && going.get(id) === g) again();
      return mine;
    },
  };
  going.set(id, g); again();
  try { return await ctx.send(first); } catch (e) { end(); throw e; }
}

/** The same answer, however it is written: "Côte d'Ivoire" is "cote d ivoire". */
export const plain = (t) => String(t).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/^the /, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Who is first? next() gives { ask, right: [answers], show } for each round. */
export async function race(ctx, title, next, { rounds = 1, worth = 15, ms = 40000 } = {}) {
  const score = new Map(); let n = 0; let now; let timer; let over = false;
  if (going.has(ctx.chat.id)) return ctx.reply('A game is already going on here. Finish it first, or write stop.');
  const id = ctx.chat.id;
  const table = () => [...score.values()].sort((a, b) => b.n - a.n).map((s, i) => `${['🥇', '🥈', '🥉'][i] || `${i + 1}.`} ${s.name}: ${s.n}`).join('\n');
  const stop = () => { over = true; clearTimeout(timer); if (going.get(id) === g) going.delete(id); };
  const last = () => (rounds > 1 ? page('🏁 That was it!', table() || 'Nobody had one right. Next time!') : '');
  const ask = async (before = '') => {
    if (n >= rounds) { stop(); const t = page(before, last()); return t && ctx.send(t); }
    const mine = await next(); if (over) return undefined;
    if (!mine) { stop(); return ctx.send(page(before, 'I have no question right now. Try again in a minute.')); }
    n += 1; now = mine;
    timer = setTimeout(() => { const was = now; now = null; ask(`⏰ It was ${was.show}.`).catch(stop); }, ms); timer.unref?.();
    return ctx.send(page(before, `${title}${rounds > 1 ? ` ${n} of ${rounds}` : ''}`, mine.ask));
  };
  const g = {
    async hear(said) {
      if (/^stop$/i.test(said.text) && said.from.id === ctx.from.id) { const was = now; stop(); await said.reply(page(was ? `It was ${was.show}.` : '', last() || 'Game over.')); return true; }
      if (!now || !now.right.map(plain).includes(plain(said.text))) return false;   // wrong ones stay without a word: people also just talk
      const was = now; now = null; clearTimeout(timer);                              // at once, so only one can be first
      const s = score.get(said.from.id) || { name: said.from.name, n: 0 }; s.n += 1; score.set(said.from.id, s);
      const got = won(ctx.store, said.from.id, worth);
      await ask(`✅ ${said.from.name}: ${was.show}!${got ? ` +${got} ${MONEY}` : ''}`);
      return true;
    },
  };
  going.set(id, g);
  try { return await ask(); } catch (e) { stop(); throw e; }
}
/** "flag 5" plays five rounds (ten at most). */
export const roundsOf = (ctx) => Math.max(1, Math.min(10, Number.parseInt(ctx.args[0], 10) || 1));
