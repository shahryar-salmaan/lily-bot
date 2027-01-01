import { getJson, page } from './_lib.mjs';

const KINDS = { character: 'characters', weapon: 'weapons' };
const stars = (n) => '⭐'.repeat(Number(n) || 0);

// genshin-db-api.vercel.app: free, made by fans. From the old bot, with a service that still lives.
export default {
  name: 'genshin', about: 'Genshin Impact characters and weapons', usage: 'genshin character nahida (or: genshin weapon mistsplitter)', cooldown: 5,
  async run(ctx) {
    const named = KINDS[ctx.args[0]?.toLowerCase()]; const words = (named ? ctx.args.slice(1) : ctx.args).join(' ').slice(0, 60);
    if (!words) return ctx.reply(`Like this:\n${ctx.config.prefix}${this.usage}`);
    await ctx.typing();
    let x; let kind;
    for (kind of named ? [named] : Object.values(KINDS)) {
      x = await getJson(`https://genshin-db-api.vercel.app/api/v5/${kind}?query=${encodeURIComponent(words)}`);
      if (x?.name) break;
    }
    if (!x?.name) return ctx.reply(`I can't find "${words}" in Teyvat.`);
    const about = kind === 'characters'
      ? [`${x.name}${x.title ? `\n${x.title}` : ''}\n${stars(x.rarity)}`, [[x.elementText, x.weaponText, x.region].filter((t) => t && t !== 'None').join(' · '), x.birthday && `🎂 ${x.birthday}`].filter(Boolean).join('\n'), x.description]
      : [`${x.name}\n${stars(x.rarity)}`, [x.weaponText, x.baseAtkValue && `attack ${Math.round(x.baseAtkValue)}`, x.mainStatText && `${x.mainStatText} ${x.baseStatText || ''}`.trim()].filter(Boolean).join(' · '), x.effectName, x.description];
    const text = page(...about); const i = x.images || {};
    for (const photo of ctx.chat ? [i.cover1, i.portrait, i.mihoyo_icon, i.icon, i.hoyowiki_icon].filter((u) => /^https:/.test(u || '')) : []) {
      try { return await ctx.reply(text, { photo }); } catch { /* that picture is gone: the next one */ }
    }
    return ctx.reply(text);
  },
};
