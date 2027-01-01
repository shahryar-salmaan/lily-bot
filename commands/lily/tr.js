import { getJson } from './_lib.mjs';

// mymemory.translated.net: free, no account, a few thousand letters a day.
export default {
  name: 'tr', aliases: ['translate', 'trans'], about: 'Translate into English, or into another language', usage: 'tr bn how are you (or answer to a message with tr)', cooldown: 5,
  async run(ctx) {
    const to = /^[a-z]{2}$/i.test(ctx.args[0] || '') && (ctx.args.length > 1 || ctx.quoted?.text) ? ctx.args[0].toLowerCase() : null;
    const words = (to ? ctx.args.slice(1).join(' ') : ctx.text) || ctx.quoted?.text || '';
    if (!words) return ctx.reply(`Like this:\n${ctx.config.prefix}${this.usage}`);
    const from = /[\u0980-\u09ff]/.test(words) ? 'bn' : 'en'; const into = to || (from === 'en' ? 'bn' : 'en');
    if (from === into) return ctx.reply('It is in that language already.');
    const r = await getJson(`https://api.mymemory.translated.net/get?langpair=${from}%7C${into}&q=${encodeURIComponent([...words].slice(0, 450).join(''))}`).catch(() => null);
    const said = r && Number(r.responseStatus) === 200 && r.responseData?.translatedText;
    return ctx.reply(said || 'I can\'t translate that right now.');
  },
};
