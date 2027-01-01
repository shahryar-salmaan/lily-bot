// Small things to laugh about.
import { getJson, page, pick } from './_lib.mjs';
import { match } from './love.js';

const like = (ctx, c) => ctx.reply(`Like this:\n${ctx.config.prefix}${c.usage.replace(/ \(.*$/s, '')}`);
const BALL = ['Yes, of course.', 'Without a doubt.', 'I think so.', 'The flowers say yes.', 'Ask me again after tea.', 'Hard to say.', 'Better not tell you now.', 'I wouldn\'t count on it.', 'No.', 'Not in this life.', 'The stars laughed when I asked.', 'Yes, but not today.'];
const NICE = ['makes every chat better just by being in it', 'has the kind of laugh people remember', 'would share the last samosa', 'is the friend everyone should have', 'notices things others miss', 'is braver than they think', 'could make a rainy day feel warm', 'explains things so that even I understand'];
const TEASE = ['types "haha" without moving a muscle', 'has 47 alarms and sleeps through all of them', 'says "five minutes" and means an hour', 'would lose a staring contest with a fish', 'reads the message, smiles, and forgets to answer', 'has opened the fridge six times today to see if something changed', 'googles how to google', 'claps when the plane lands, even in films'];
const DID = { hug: ['🤗', 'hugs'], pat: ['🫳', 'pats'], highfive: ['🙌', 'high-fives'], poke: ['👉', 'pokes'], wave: ['👋', 'waves at'], dance: ['💃', 'dances with'], bonk: ['🔨', 'bonks'], tickle: ['🪶', 'tickles'], cheer: ['📣', 'cheers for'] };
const ANIMAL = {
  cat: async () => (await getJson('https://api.thecatapi.com/v1/images/search?mime_types=jpg,png&size=med'))?.[0]?.url,
  dog: async () => (await getJson('https://dog.ceo/api/breeds/image/random'))?.message,
  fox: async () => (await getJson('https://randomfox.ca/floof/'))?.image,
  duck: async () => (await getJson('https://random-d.uk/api/v2/random'))?.url?.replace(/^http:/, 'https:'),
};
const abc = 'abcdefghijklmnopqrstuvwxyz'; const letters = (from) => (t) => [...t].map((c) => { const i = abc.indexOf(c.toLowerCase()); return i < 0 ? c : String.fromCodePoint(from + i); }).join('');
const FLIPPED = [...'ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz'];
const STYLE = {
  bubble: (t) => letters(0x24d0)(t), square: (t) => letters(0x1f130)(t), wide: (t) => [...t].map((c) => (c === ' ' ? '　' : /[!-~]/.test(c) ? String.fromCharCode(c.charCodeAt(0) + 0xfee0) : c)).join(''),
  flip: (t) => [...t.toLowerCase()].reverse().map((c) => FLIPPED[abc.indexOf(c)] || c).join(''), reverse: (t) => [...t].reverse().join(''),
  mock: (t) => { let up = false; return [...t].map((c) => { if (!/\p{L}/u.test(c)) return c; up = !up; return up ? c.toLowerCase() : c.toUpperCase(); }).join(''); }, clap: (t) => t.split(/\s+/).join(' 👏 '),
  space: (t) => [...t].join(' '),
};

export default [
  { name: '8ball', aliases: ['ball'], about: 'Ask me anything, yes or no', usage: '8ball will it rain?', kind: 'fun', run(ctx) { return ctx.text ? ctx.reply(`🎱 ${pick(BALL)}`) : like(ctx, this); } },
  {
    name: 'joke', about: 'A joke', kind: 'fun', cooldown: 5,
    async run(ctx) { const j = await getJson('https://v2.jokeapi.dev/joke/Misc,Pun,Programming?safe-mode').catch(() => null); return ctx.reply(!j || j.error ? 'I forgot how it goes. Try again!' : j.type === 'single' ? `😄 ${j.joke}` : `😄 ${j.setup}\n\n${j.delivery}`); },
  },
  { name: 'fact', about: 'Something you didn\'t need to know', kind: 'fun', cooldown: 5, async run(ctx) { const f = await getJson('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en').catch(() => null); return ctx.reply(f?.text ? `💡 ${f.text}` : 'I know nothing right now.'); } },
  { name: 'advice', about: 'Good advice, maybe', kind: 'fun', cooldown: 5, async run(ctx) { const a = await getJson('https://api.adviceslip.com/advice').catch(() => null); return ctx.reply(a?.slip ? `🦉 ${a.slip.advice}` : 'Drink some water.'); } },
  {
    name: 'cat', aliases: ['dog', 'fox', 'duck'], about: 'A picture of an animal', usage: 'cat (or dog, fox, duck)', kind: 'fun', where: 'chat', cooldown: 5,
    async run(ctx) {
      await ctx.typing(); const what = Object.hasOwn(ANIMAL, ctx.command) ? ctx.command : 'cat';
      for (let i = 0; i < 3; i += 1) { const photo = await ANIMAL[what]().catch(() => null); if (photo) try { return await ctx.reply('', { photo }); } catch { /* too big: another one */ } }
      return ctx.reply(`The ${what} ran away. Try again!`);
    },
  },
  {
    name: 'hug', aliases: Object.keys(DID).slice(1), about: 'Hug somebody', usage: `hug name (or ${Object.keys(DID).slice(1).join(', ')})`, kind: 'fun', where: 'group',
    async run(ctx) {
      const [sign, did] = DID[ctx.command] || DID.hug; const who = ctx.args[0] || ctx.quoted ? await ctx.person(ctx.args[0]) : null;
      return ctx.reply(who ? `${sign} ${ctx.from.name} ${did} ${who.id === ctx.from.id ? 'themselves' : who.name}!` : `Whom? Like this:\n${ctx.config.prefix}${DID[ctx.command] ? ctx.command : 'hug'} name`);
    },
  },
  {
    name: 'compliment', aliases: ['tease'], about: 'Something nice about somebody, or a little teasing', usage: 'compliment name (or: tease name)', kind: 'fun', where: 'group',
    async run(ctx) { const who = ctx.args[0] || ctx.quoted ? await ctx.person(ctx.args[0]) : ctx.from; return ctx.reply(who ? `${ctx.command === 'tease' ? '😏' : '🌷'} ${who.name} ${pick(ctx.command === 'tease' ? TEASE : NICE)}.` : 'I can\'t find them in this group.'); },
  },
  {
    name: 'rate', about: 'I rate anything from 0 to 10', usage: 'rate my cooking', kind: 'fun',
    run(ctx) { if (!ctx.text) return like(ctx, this); const n = Math.round(match(ctx.text.toLowerCase(), 'rate') / 10); return ctx.reply(`${'⭐'.repeat(Math.max(1, Math.round(n / 2)))}\n${ctx.text.slice(0, 100)}: ${n} out of 10`); },
  },
  {
    name: 'who', about: 'Who of us is it?', usage: 'who will be late today?', kind: 'fun', where: 'group',
    async run(ctx) { if (!ctx.text) return like(ctx, this); const all = (await ctx.members()).filter((m) => !m.is_bot); return ctx.reply(`👀 ${pick([`Definitely ${pick(all).name}.`, `I'd say ${pick(all).name}.`, `${pick(all).name}, and you all know it.`])}`); },
  },
  {
    name: 'style', about: 'Your words in another style', usage: `style bubble hello (${Object.keys(STYLE).join(', ')})`, kind: 'fun',
    run(ctx) { const how = ctx.args[0]?.toLowerCase(); const t = ctx.args.slice(1).join(' ') || ctx.quoted?.text; return Object.hasOwn(STYLE, how || '') && t ? ctx.reply(STYLE[how](t.slice(0, 300))) : ctx.reply(`Like this:\n${ctx.config.prefix}style bubble hello\n\nStyles: ${Object.keys(STYLE).join(', ')}`); },
  },
];
export { STYLE };
