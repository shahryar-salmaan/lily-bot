// Games for two, and a few against Lily.
import { MONEY, between, give, num, page, person, pick, putIn, settle, won, wonText } from './_lib.mjs';
import { play } from './_play.mjs';

const N = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣'];
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const three = (b) => LINES.find(([x, y, z]) => b[x] && b[x] === b[y] && b[x] === b[z]) ? true : false;
/** Lily's move: wins, stops you, or takes a good place. */
export function bestMove(b, me, you) {
  const free = b.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0);
  const wins = (who) => free.find((i) => three(b.with(i, who)));
  return wins(me) ?? wins(you) ?? (b[4] ? undefined : 4) ?? pick([0, 2, 6, 8].filter((i) => !b[i])) ?? pick(free);
}
/** Four in a row through the place where the last piece fell. [b]: columns, from the bottom. */
export function four(b, c, r) {
  const who = b[c][r];
  return [[1, 0], [0, 1], [1, 1], [1, -1]].some(([x, y]) => [1, -1].reduce((n, d) => { let k = 1; while (b[c + x * d * k]?.[r + y * d * k] === who) k += 1; return n + k - 1; }, 1) >= 4);
}
const other = async (ctx) => { const who = ctx.args[0] || ctx.quoted ? await ctx.person(ctx.args[0]) : null; return who && who.id !== ctx.from.id && !who.is_bot ? who : null; };
const ace = (cards) => { let n = cards.reduce((a, c) => a + Math.min(c, 10) + (c === 1 ? 10 : 0), 0); for (const c of cards) if (c === 1 && n > 21) n -= 10; return n; };
const face = (cards) => cards.map((c) => ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K' })[c] || c).join(' ');

export default [
  {
    name: 'ttt', aliases: ['tictactoe'], about: 'Three in a row, against a friend or me', usage: 'ttt (or with a friend: ttt name)', kind: 'games', where: 'chat', cooldown: 5,
    async run(ctx) {
      const friend = await other(ctx);
      if (ctx.args[0] && !friend) return ctx.reply('I can\'t find that friend in this chat.');
      const b = Array(9).fill(null); const who = [ctx.from, friend]; let turn = 0;
      const show = () => [0, 3, 6].map((r) => [0, 1, 2].map((c) => b[r + c] || N[r + c]).join(' ')).join('\n');
      const name = (i) => (who[i] ? who[i].name : 'Lily');
      return play(ctx, page(`❌ ${name(0)}\n⭕ ${name(1)}`, show(), `${name(0)}, write a number.`), {
        players: who.filter(Boolean).map((p) => p.id), late: 'Three in a row: nobody played on, so it is over.',
        async hear(m, end) {
          const at = Number(m.text) - 1; if (!/^[1-9]$/.test(m.text.trim())) return false;
          if (friend && m.from.id !== who[turn].id) { await m.react('✋'); return true; }
          if (b[at]) { await m.react('🚫'); return true; }
          b[at] = turn ? '⭕' : '❌';
          const over = (i) => { const w = three(b); if (!w && b.some((x) => !x)) return null; end(); return w ? `🎉 ${name(i)} won!${who[i] ? ` ${wonText(won(ctx.store, who[i].id, friend ? 25 : 30))}` : ''}` : '🤝 Nobody won.'; };
          let done = over(turn);
          if (!done && !friend) { b[bestMove(b, '⭕', '❌')] = '⭕'; done = over(1); } else if (!done) turn = 1 - turn;
          await m.reply(page(show(), done || `${name(friend ? turn : 0)}, your turn.`)); return true;
        },
      });
    },
  },
  {
    name: 'connect', aliases: ['connect4', 'c4'], about: 'Four in a row with a friend', usage: 'connect name', kind: 'games', where: 'chat', cooldown: 5,
    async run(ctx) {
      const friend = await other(ctx); if (!friend) return ctx.reply(`With whom? Like this:\n${ctx.config.prefix}${this.usage}`);
      const b = Array.from({ length: 7 }, () => []); const who = [ctx.from, friend]; let turn = 0; let n = 0;
      const show = () => `${[5, 4, 3, 2, 1, 0].map((r) => b.map((c) => ['🔴', '🟡'][c[r]] || '⚪').join('')).join('\n')}\n${N.slice(0, 7).join('')}`;
      return play(ctx, page(`🔴 ${who[0].name}\n🟡 ${who[1].name}`, show(), `${who[0].name}, write a column from 1 to 7.`), {
        players: who.map((p) => p.id), late: 'Four in a row: nobody played on, so it is over.',
        async hear(m, end) {
          if (!/^[1-7]$/.test(m.text.trim())) return false; const c = Number(m.text) - 1;
          if (m.from.id !== who[turn].id) { await m.react('✋'); return true; }
          if (b[c].length > 5) { await m.react('🚫'); return true; }
          b[c].push(turn); n += 1; const yes = four(b, c, b[c].length - 1); const full = n === 42; if (yes || full) end();
          const t = yes ? `🎉 ${who[turn].name} won! ${wonText(won(ctx.store, who[turn].id, 40))}` : full ? '🤝 Nobody won.' : `${who[1 - turn].name}, your turn.`;
          turn = 1 - turn; await m.reply(page(show(), t)); return true;
        },
      });
    },
  },
  {
    name: 'rps', about: 'Rock, paper or scissors?', usage: 'rps rock (or play with points: rps rock 50)', kind: 'games', cooldown: 4,
    async run(ctx) {
      const H = ['rock', 'paper', 'scissors']; const S = ['🪨', '📄', '✂️']; const you = H.findIndex((h) => ctx.args[0] && h.startsWith(ctx.args[0].toLowerCase()));
      if (you < 0) return ctx.reply(`Like this:\n${ctx.config.prefix}rps rock`);
      const n = ctx.args[1] ? await putIn(ctx, ctx.args[1]) : 0; if (n === null) return undefined;
      const me = between(0, 2); const r = (you - me + 3) % 3;
      return ctx.reply(page(`You ${S[you]}  ${S[me]} me`, n ? (r ? settle(ctx, n, r === 1 ? 2 : 0) : `A draw.\n${settle(ctx, n, 1).split('\n')[1]}`) : r === 1 ? `🎉 You won!\n${wonText(won(ctx.store, ctx.from.id, 10))}` : r ? 'I won! 🌸' : 'A draw. Again?'));
    },
  },
  {
    name: 'slots', about: 'Three pictures: two the same give your points back and half more, three give five times', usage: 'slots 50', kind: 'games', cooldown: 5,
    async run(ctx) {
      const n = await putIn(ctx, ctx.args[0]); if (n === null) return undefined;
      const s = Array.from({ length: 3 }, () => pick(['🌸', '🍒', '🍋', '⭐', '🍀', '💎'])); const same = new Set(s).size;
      const back = same === 1 ? n * 5 : same === 2 ? Math.floor(n * 1.5) : 0; const p = back ? give(ctx.store, ctx.from.id, back) : person(ctx.store, ctx.from.id);
      return ctx.reply(page(`🎰 ${s.join(' ')}`, `${back ? `🎉 You won ${num(back - n)} ${MONEY}` : `You lost ${num(n)} ${MONEY}`}\nYou have ${num(p.points)} ${MONEY}`));
    },
  },
  {
    name: 'blackjack', aliases: ['bj', '21'], about: 'Get closer to 21 than me, but not over it', usage: 'blackjack 50', kind: 'games', where: 'chat', cooldown: 5,
    async run(ctx) {
      const n = await putIn(ctx, ctx.args[0]); if (n === null) return undefined;
      const card = () => between(1, 13); const you = [card(), card()]; const me = [card(), card()]; let at = ctx;
      try {
        while (ace(you) < 21) {
          const said = await at.ask(page(`🃏 You: ${face(you)} = ${ace(you)}\nMe: ${face([me[0]])} ?`, 'Write hit for another card, or stand.'));
          if (!said || /^(s|stand|stay|no)$/i.test(said.text.trim())) { at = said || at; break; }
          at = said; if (/^(h|hit|yes|card)$/i.test(said.text.trim())) you.push(card());
        }
      } catch (e) { give(ctx.store, ctx.from.id, n); throw e; }
      const y = ace(you); if (y <= 21) while (ace(me) < 17) me.push(card()); const m = ace(me);
      const t = y > 21 ? 0 : m > 21 || y > m ? 2 : y === m ? 1 : 0;
      return at.reply(page(`🃏 You: ${face(you)} = ${y}\nMe: ${face(me)} = ${m}`, t === 1 ? `A draw, you keep your points.\n${settle(ctx, n, 1).split('\n')[1]}` : settle(ctx, n, t)));
    },
  },
  {
    name: 'duel', about: 'Challenge a friend: the higher dice takes the points', usage: 'duel name 50', kind: 'games', where: 'group', cooldown: 10,
    async run(ctx) {
      const friend = await other(ctx); const n = Number(/^\d{1,4}$/.exec(ctx.args.at(-1) || '')?.[0] || 0); const A = ctx.from.id;
      if (!friend || n < 1 || n > 1000) return ctx.reply(`Like this, 1,000 ${MONEY} at most:\n${ctx.config.prefix}${this.usage}`);
      const poor = () => [[ctx.from.name, A], [friend.name, friend.id]].find(([, id]) => person(ctx.store, id).points < n)?.[0];
      if (poor()) return ctx.reply(`${poor()} doesn't have ${num(n)} ${MONEY}`);
      return play(ctx, `⚔️ @${friend.username}, ${ctx.from.name} challenges you for ${num(n)} ${MONEY}\n\nWrite yes or no.`, {
        players: [friend.id, A], late: '⚔️ No duel today.', ms: 90000,
        async hear(m, end) {
          const t = m.text.trim().toLowerCase(); if (m.from.id !== friend.id || !/^(yes|y|ok|no|n)$/.test(t)) return false; end();
          if (t[0] === 'n') { await m.reply('🕊️ No duel then.'); return true; }
          if (poor()) { await m.reply(`${poor()} doesn't have ${num(n)} ${MONEY} any more.`); return true; }
          let a; let b; do { a = between(1, 6); b = between(1, 6); } while (a === b); const w = a > b;
          give(ctx.store, w ? A : friend.id, n); give(ctx.store, w ? friend.id : A, -n);
          await m.reply(page(`⚔️ ${ctx.from.name} 🎲 ${a}\n${friend.name} 🎲 ${b}`, `🎉 ${w ? ctx.from.name : friend.name} takes ${num(n)} ${MONEY}`)); return true;
        },
      });
    },
  },
];
