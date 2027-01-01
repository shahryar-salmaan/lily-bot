import { getJson, page as lay } from './_lib.mjs';

export default {
  name: 'wiki', about: 'Look something up on Wikipedia', usage: 'wiki Sundarbans', cooldown: 5,
  async run(ctx) {
    if (!ctx.text) return ctx.reply(`Like this:\n${ctx.config.prefix}${this.usage}`);
    await ctx.typing();
    try { return await look(ctx); } catch { return ctx.reply('Wikipedia is busy. Try again in a minute.'); }
  },
};

async function look(ctx) {
  const at = `https://${/[\u0980-\u09ff]/.test(ctx.text) ? 'bn' : 'en'}.wikipedia.org`;
  const found = (await getJson(`${at}/w/api.php?action=opensearch&limit=1&format=json&search=${encodeURIComponent(ctx.text)}`))?.[1]?.[0];
  const page = found && await getJson(`${at}/api/rest_v1/page/summary/${encodeURIComponent(found)}`);
  if (!page?.extract) return ctx.reply(`Wikipedia has nothing about "${ctx.text}".`);
  return ctx.reply(lay(`📖 ${page.title}`, page.extract, page.content_urls?.desktop?.page));
}
