import { getJson, page } from './_lib.mjs';

export default {
  name: 'quote', aliases: ['q'], about: 'Words from an anime', cooldown: 10,
  async run(ctx) {
    const q = (await getJson('https://api.animechan.io/v1/quotes/random').catch(() => null))?.data;   // free, 5 an hour or so
    return ctx.reply(q?.content ? page(`“${q.content}”`, [q.character?.name, q.anime?.name].filter(Boolean).join('\n')) : 'No more quotes for now. Try again in an hour.');
  },
};
