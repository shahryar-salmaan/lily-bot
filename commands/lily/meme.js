import { getJson } from './_lib.mjs';

export default {
  name: 'meme', about: 'A friendly meme', where: 'chat', cooldown: 10,
  async run(ctx) {
    await ctx.typing();
    for (let turn = 0; turn < 3; turn += 1) {
      const m = await getJson('https://meme-api.com/gimme/wholesomememes').catch(() => null);
      if (!m?.url || m.nsfw !== false || m.spoiler) continue;
      try { return await ctx.reply(m.title, { photo: m.url }); } catch { /* too big or not a photo: another one */ }
    }
    return ctx.reply('No meme right now. Try again a little later.');
  },
};
