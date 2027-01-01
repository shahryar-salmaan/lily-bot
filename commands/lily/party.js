// Games the whole chat can play. Most give points to whoever is first.
import { getJson, pick, won, wonText } from './_lib.mjs';
import { play, plain, race, roundsOf } from './_play.mjs';
import { ALSO, CAPITALS, EMOJI, FIVE, FLAGS, LONG, NEVER, QUESTIONS, RATHER, RIDDLES, flagOf } from './_words.mjs';

const game = (name, about, next, title, more = {}) => ({
  name, about: `${about}; the first right answer wins`, usage: `${name} (or ${name} 5 for five rounds)`, kind: 'party', where: 'chat', cooldown: 5,
  run: (ctx) => race(ctx, title, next, { rounds: roundsOf(ctx), ...more }),
});
const mix = (word) => { let m; do m = [...word].sort(() => Math.random() - 0.5).join(''); while (m === word); return m; };
const from = (list, make) => { let left = []; return () => { if (!left.length) left = [...list].sort(() => Math.random() - 0.5); return make(left.pop()); }; };   // no one twice until all were there

const GREEN = '🟩'; const YELLOW = '🟨'; const GREY = '⬛';
/** How close a word is, letter by letter; a letter counts only as often as it is there. */
export function closeness(said, word) {
  const out = Array(5).fill(GREY); const left = [...word];
  [...said].forEach((c, i) => { if (word[i] === c) { out[i] = GREEN; left[left.indexOf(c)] = null; } });
  [...said].forEach((c, i) => { if (out[i] === GREY && left.includes(c)) { out[i] = YELLOW; left[left.indexOf(c)] = null; } });
  return out.join('');
}
const HANG = ['😀', '🙂', '😐', '😟', '😨', '😱', '💀'];

export default [
  game('flag', 'Which country is this?', from(Object.entries(FLAGS), ([code, name]) => ({ ask: `${flagOf(code)}\nWhich country is it?`, right: [name, ...(ALSO[name] || [])], show: name })), '🚩 Flag'),
  game('capital', 'Name the capital', from(CAPITALS, ([land, all]) => ({ ask: `What is the capital of ${land}?`, right: all, show: all[0] })), '🏛️ Capital'),
  game('scramble', 'Letters in the wrong order', from(LONG, (w) => ({ ask: `${mix(w).toUpperCase()}\nWhich word is it? It starts with ${w[0].toUpperCase()}.`, right: [w], show: w })), '🔤 Scramble'),
  game('emoji', 'Guess the word from emojis', from(EMOJI, ([e, all]) => ({ ask: `${e}\nWhat is it?`, right: all, show: all[0] })), '🧩 Emoji puzzle'),
  game('riddle', 'A riddle', from(RIDDLES, ([q, all]) => ({ ask: q, right: all, show: all[0] })), '🤔 Riddle', { ms: 60000 }),
  game('sum', 'Quick sums', () => {
    const a = 2 + Math.floor(Math.random() * 30); const b = 2 + Math.floor(Math.random() * 12); const c = 1 + Math.floor(Math.random() * 20);
    const [t, n] = pick([[`${a} × ${b}`, a * b], [`${a} + ${b} × ${c}`, a + b * c], [`${a * b} ÷ ${b}`, a], [`${a + 40} − ${c}`, a + 40 - c]]);
    return { ask: `${t} = ?`, right: [String(n)], show: String(n) };
  }, '🧮 Quick sum', { worth: 10, ms: 30000 }),
  {
    name: 'trivia', about: 'Five questions for everyone here', kind: 'party', where: 'chat', cooldown: 15,
    async run(ctx) {
      await ctx.typing();
      const all = (await getJson('https://opentdb.com/api.php?amount=5&type=multiple&difficulty=easy&encode=url3986').catch(() => null))?.results;
      if (!all?.length) return ctx.reply('No questions right now. Try again in a few seconds.');
      let i = 0; const c = decodeURIComponent;
      return race(ctx, '🧠 Trivia', () => {
        const q = all[i]; i += 1; if (!q) return null;
        const right = c(q.correct_answer); const four = [right, ...q.incorrect_answers.map(c)].sort(); const l = 'ABCD'[four.indexOf(right)];
        return { ask: `${c(q.question)}\n\n${four.map((a, n) => `${'ABCD'[n]}.  ${a}`).join('\n')}`, right: [l, right], show: `${l}: ${right}` };
      }, { rounds: all.length, worth: 20 });
    },
  },
  {
    name: 'wordle', about: 'Find the word of five letters in six tries, together or alone', aliases: ['word'], kind: 'party', where: 'chat', cooldown: 5,
    run(ctx) {
      const word = pick(FIVE); const tries = [];
      return play(ctx, '🟩 Find my word\n\nIt has five letters and you have six tries. Anyone can write one.\n\n🟩 right place\n🟨 in the word, other place\n⬛ not in it', {
        late: `The word was ${word.toUpperCase()}.`, ms: 300000,
        async hear(said, end) {
          const w = said.text.trim().toLowerCase(); if (!/^[a-z]{5}$/.test(w)) return false;
          tries.push(`${closeness(w, word)}  ${w.toUpperCase()}`); const yes = w === word; const over = yes || tries.length === 6;
          if (over) end();
          await said.reply(`${tries.join('\n')}\n\n${yes ? `🎉 ${said.from.name} found it! ${wonText(won(ctx.store, said.from.id, 20 + (6 - tries.length) * 10))}` : over ? `It was ${word.toUpperCase()}.` : `${6 - tries.length} left`}`);
          return true;
        },
      });
    },
  },
  {
    name: 'hangman', about: 'Guess the word letter by letter, all together', kind: 'party', where: 'chat', cooldown: 5,
    run(ctx) {
      const word = pick(LONG); const said = new Set(); let wrong = 0;
      const show = () => [...word].map((c) => (said.has(c) ? c.toUpperCase() : '_')).join(' ');
      return play(ctx, `${HANG[0]} Hangman\n\n${show()}\n\nWrite one letter, or the whole word.`, {
        late: () => `The word was ${word.toUpperCase()}.`, ms: 180000,
        async hear(m, end) {
          const t = m.text.trim().toLowerCase();
          if (!/^[a-z]$/.test(t) && t !== word && !(LONG.includes(t) && t.length === word.length)) return false;
          if (said.has(t)) { await m.react('👀'); return true; }
          said.add(t); const ok = t.length === 1 ? word.includes(t) : t === word; if (!ok) wrong += 1;
          if (t === word) [...word].forEach((c) => said.add(c));
          const done = [...word].every((c) => said.has(c)); const lost = wrong >= HANG.length - 1; if (done || lost) end();
          await m.reply(`${HANG[wrong]} ${done ? word.toUpperCase() : show()}\n\n${done ? `🎉 ${m.from.name} finished it! ${wonText(won(ctx.store, m.from.id, 30))}` : lost ? `It was ${word.toUpperCase()}.` : `${HANG.length - 1 - wrong} mistakes left · ${[...said].filter((x) => x.length === 1).join(' ').toUpperCase()}`}`);
          return true;
        },
      });
    },
  },
  {
    name: 'chain', about: 'Word chain: each word starts with the last letter of the one before', kind: 'party', where: 'chat', cooldown: 5,
    run(ctx) {
      let word = pick(LONG); const used = new Set([word]); let last = null;
      return play(ctx, `⛓️ Word chain\n\nI start: ${word}\nNow a word with ${word.at(-1).toUpperCase()}. Not twice after yourself, and no word again.`, {
        late: () => `⛓️ The chain is over: ${used.size - 1} ${used.size === 2 ? 'word' : 'words'} long!`, ms: 60000,
        async hear(m) {
          const t = plain(m.text); if (!/^[a-z]{3,20}$/.test(t) || t[0] !== word.at(-1)) return false;
          if (used.has(t) || (last === m.from.id && ctx.isGroup)) { await m.react(used.has(t) ? '♻️' : '✋'); return true; }
          used.add(t); word = t; last = m.from.id; await m.react('✅');
          if ((used.size - 1) % 10 === 0) await ctx.send(`⛓️ ${used.size - 1} words already! Next letter: ${t.at(-1).toUpperCase()}`);
          return true;
        },
      });
    },
  },
  { name: 'rather', about: 'Would you rather... with a vote', aliases: ['wyr'], kind: 'party', where: 'chat', run: (ctx) => ctx.send('Would you rather...', { poll: pick(RATHER) }) },
  { name: 'never', about: 'Never have I ever... with a vote', aliases: ['nhie'], kind: 'party', where: 'chat', run: (ctx) => ctx.send(`Never have I ever ${pick(NEVER)}`, { poll: ['I have', 'I never have'] }) },
  { name: 'topic', about: 'Something to talk about', aliases: ['talk'], kind: 'party', run: (ctx) => ctx.reply(`💬 ${pick(QUESTIONS)}`) },
];
