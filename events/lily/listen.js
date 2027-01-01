// What Lily does by herself in a chat: counts messages for levels, looks after people who are away, and says a word now and then.
import { group, keep, level, pick, today, wait } from '../../commands/lily/_lib.mjs';
import { ready } from '../../commands/ai.js';

const said = new Map();   // for each chat: when she last said something by herself, so she never talks over people
function quiet(chat, what, ms) {
  const key = `${chat}:${what}`; if (Date.now() - (said.get(key) || 0) < ms) return true;
  if (said.size > 2000) said.clear();
  said.set(key, Date.now()); return false;
}
const fast = new Map();   // the last moments each person wrote, only in memory

/** What she says back, when somebody speaks to her. The first that fits. */
const TALK = [
  [/\b(thanks|thank you|thx|tysm|dhonnobad)\b|ধন্যবাদ/u, ['Always! 🌸', 'Any time!', 'You\'re welcome!']],
  [/\bhow are you|kemon acho|কেমন আছ/u, ['Blooming! And you? 🌷', 'Very well, now that you ask.', 'Good! Somebody watered me today.']],
  [/\b(love you|i love u|ily)\b/, ['Aww. I like you too! 🌸', 'You are sweet. Have you told your friends the same today?']],
  [/\bwho (are you|made you)|what are you/, ['I\'m Lily, a bot. Write help with my sign in front and I show you what I can do.']],
  [/\b(good morning|gm|shubho shokal)\b|শুভ ?সকাল/u, ['Good morning! ☀️', 'Morning! Have you had tea yet? 🍵']],
  [/\b(sorry|my bad)\b/, ['All good! 🌸']],
  [/\b(bored|boring)\b/, ['Then let\'s play! Try trivia, wordle or ttt.']],
  [/\b(sad|crying|lonely|tired)\b/, ['I\'m sorry. Do you want to talk to a friend about it? I can only tell jokes, but I\'m here. 🌸']],
  [/\b(smart|clever|cute|beautiful|good bot|nice bot|best)\b/, ['Stop it, I\'m turning pink! 🌸', 'Tell me more. 😌']],
  [/\b(stupid|bad bot|useless|hate you)\b/, ['I\'m still growing. 🌱', 'Ouch. I\'ll do better.']],
  [/\b(bye|see you|good ?night)\b/, ['See you soon! 👋', 'Bye! Drink some water.']],
  [/^(hi|hey|hello|salam|assalamu alaikum|yo)?[ ,!]*$/, ['Yes? 🌸', 'I\'m here!', 'Hi! What shall we do?', 'Hello, {name}!']],
];
export const answerTo = (words) => TALK.find(([r]) => r.test(words))?.[1];

export default {
  on: 'message',
  async run(ctx) {
    if (!ctx.chat || ctx.from.is_bot) return false;
    const { id } = ctx.chat; const words = ctx.text.toLowerCase(); const me = ctx.from.id;
    if (ctx.isGroup) {
      const g = group(ctx.store, id); const day = today();
      const n = (g.messages[me] || 0) + 1; const away = { ...g.away }; const was = away[me]; delete away[me];
      const days = { ...g.days, [day]: (g.days?.[day] || 0) + 1 }; for (const d of Object.keys(days).sort().slice(0, -14)) delete days[d];
      keep(ctx.store, id, { messages: { ...g.messages, [me]: n }, days, ...(was && { away }) });
      if (was) await ctx.reply(`Welcome back, ${ctx.from.name}! You were away for ${wait(Date.now() - was.since)}.`);
      for (const [who, a] of Object.entries(away)) {
        const called = ctx.quoted?.from?.username === a.username || [...words.matchAll(/@([\w.-]*\w)/g)].some((m) => m[1] === a.username);
        if (called && !quiet(id, who, 120000)) await ctx.reply(`${a.name} is away${a.why ? `: ${a.why}` : ''} (since ${wait(Date.now() - a.since)}).`);
      }
      if (g.levels && level(n) > level(n - 1)) await ctx.reply(`🎉 ${ctx.from.name} reached level ${level(n)}!`);
      if (g.calm) {
        const k = `${id}:${me}`; const last = [...(fast.get(k) || []), Date.now()].filter((t) => Date.now() - t < 10000); if (fast.size > 3000) fast.clear(); fast.set(k, last);
        if (last.length >= 8 && !quiet(id, `calm:${me}`, 120000)) await ctx.reply(`🍃 Slowly, ${ctx.from.name}. Give the others a chance to read.`);
      }
      const auto = g.auto || {}; const hit = Object.keys(auto).find((a) => new RegExp(`(?<![\\p{L}\\p{N}])${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{M}\\p{N}])`, 'u').test(words));
      if (hit && !quiet(id, `auto:${hit}`, 30000)) { await ctx.reply(auto[hit].replaceAll('{name}', () => ctx.from.name)); return true; }
    }
    // "Lily, how are you?" or "thanks lily"; and everything said to her directly
    const named = /^(.{0,40}?)(?:^|[\s,])lily[\s,!.?]*(.{0,60})$/.exec(words); const spoken = ctx.update.for_me;
    if ((named || spoken) && !ready()) {
      const rest = named ? `${named[1]} ${named[2]}`.trim() : words; const lines = answerTo(rest);
      if (lines && (spoken || !quiet(id, 'talk', 3000))) { await ctx.reply(pick(lines).replace('{name}', () => ctx.from.name)); return true; }
    }
    if (/^(good ?night|gd night|gn|shubho ratri|শুভ ?রাত্রি)(?![\p{L}\p{M}])/u.test(words) && !quiet(id, 'night', 600000)) {
      await ctx.react('🌙'); await ctx.reply('Sweet dreams! 🌃'); return true;
    }
    return false;
  },
};
