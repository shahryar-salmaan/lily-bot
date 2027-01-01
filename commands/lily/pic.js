// Joke pictures with your words, made by memegen.link (free, open source).
const KNOWN = { drake: 2, pooh: 2, pikachu: 2, spongebob: 2, fine: 2, doge: 2, buzz: 2, stonks: 2, spiderman: 2, patrick: 2, grumpycat: 2, 'woman-cat': 2, handshake: 3, gru: 4, balloon: 3, uno: 2, kermit: 2, exit: 3, pigeon: 3, cheems: 4 };
const SIGNS = { _: '__', '-': '--', ' ': '_', '?': '~q', '&': '~a', '%': '~p', '#': '~h', '/': '~s', '\\': '~b', '<': '~l', '>': '~g', '"': "''", '\n': '~n' };
/** Words as memegen wants them in an address. */
export const safe = (t) => encodeURIComponent([...t.trim()].slice(0, 100).map((c) => SIGNS[c] || c).join('')) || '_';

export default {
  name: 'pic', aliases: ['drake', 'pooh', 'pikachu'], about: 'A joke picture with your words', usage: 'pic drake homework | one more game', where: 'chat', cooldown: 8,
  async run(ctx) {
    const mine = ctx.command !== 'pic'; const kind = mine ? ctx.command : ctx.args[0]?.toLowerCase();
    const words = mine ? ctx.text : ctx.text.slice(kind?.length || 0).trim(); const p = ctx.config.prefix;
    if (!Object.hasOwn(KNOWN, kind || '') || !words) return ctx.reply(`Like this:\n${p}${mine ? `${kind} homework | one more game` : this.usage}\nPictures: ${Object.keys(KNOWN).join(', ')}`);
    if (/[^\u0000-\u024f\u2000-\u206f]/u.test(words)) return ctx.reply('These pictures can only write English letters.');
    const parts = words.split('|').slice(0, KNOWN[kind]).map(safe);
    while (parts.length < KNOWN[kind]) parts.push('_');
    return ctx.reply('', { photo: `https://api.memegen.link/images/${kind}/${parts.join('/')}.jpg` });
  },
};
