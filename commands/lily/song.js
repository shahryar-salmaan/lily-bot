import { getJson, page } from './_lib.mjs';

// Half a minute of a song as a voice message, as Deezer offers it for listening in, and where to hear it all.
export default {
  name: 'song', aliases: ['audio', 'music', 'play'], about: 'Half a minute of any song', usage: 'song Fix You Coldplay', where: 'chat', cooldown: 10,
  async run(ctx) {
    if (!ctx.text) return ctx.reply(`Like this:\n${ctx.config.prefix}${this.usage}`);
    await ctx.typing();
    const s = (await getJson(`https://api.deezer.com/search?limit=5&q=${encodeURIComponent(ctx.text.slice(0, 100))}`))?.data?.find((x) => x.preview);
    if (!s) return ctx.reply(`I can't find "${ctx.text}".`);
    return ctx.reply(page(`🎵 ${s.title}\n${s.artist?.name || ''}`.trim(), `The whole song:\n${s.link}`), { voice: s.preview });
  },
};
