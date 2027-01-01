// The menu. /help shows the kinds, /help games every game, /help all every name, /help quiz explains one.
// A command of yours without a kind stands under "More" by itself.
import { KINDS, kindName } from './lily/_kinds.mjs';

const EXTRA = { more: ['more', '✨', 'More'], admin: ['admin', '🛡️', 'For admins'], owner: ['owner', '👑', 'Only for you'] };
const SHOWN = 4;
const everyone = (c) => !c.who || c.who === 'everyone';
const kindOf = (c) => (c.who === 'bot owner' ? EXTRA.owner : c.who === 'group admin' ? EXTRA.admin
  : !everyone(c) ? [c.who.toLowerCase(), '⭐', `For a ${c.who}`] : KINDS.find((k) => k[0] === kindName(c)) || EXTRA.more);
/** "pay name 50 (more words)" is ["pay name 50", "more words"]. */
const split = (c) => { const [, how, more] = /^(.*?)(?:\s*\((.*)\))?$/s.exec(c.usage || c.name); return [how, more]; };
const big = (word) => word[0].toUpperCase() + word.slice(1);

export default {
  name: 'help',
  aliases: ['commands', 'menu', 'start'],
  about: 'What I can do',
  usage: 'help games (help all shows every name)',
  async run(ctx) {
    const p = ctx.config.prefix;
    const [admin, owner] = [ctx.isGroup && await ctx.isAdmin(), ctx.isOwner()];
    // everyone sees only what they can use here
    const here = ctx.bot.all.filter((c) => !c.hidden && (!c.where || c.where === 'any' || (c.where === 'group' ? ctx.isGroup : ctx.chat)) && !ctx.bot.allow?.(c, ctx)
      && (everyone(c) || (c.who === 'group admin' ? admin : c.who === 'bot owner' ? owner : ctx.hasRole(c.who))));
    const kinds = new Map([...KINDS, ...Object.values(EXTRA)].map((k) => [k[0], { k, list: [] }]));
    for (const c of here) { const k = kindOf(c); if (!kinds.has(k[0])) kinds.set(k[0], { k, list: [] }); kinds.get(k[0]).list.push(c); }
    for (const { k, list } of kinds.values()) { const order = (k[3] || '').split(' '); const at = (c) => (order.indexOf(c.name) + order.length + 1) % (order.length + 1); list.sort((a, b) => at(a) - at(b)); }
    const full = [...kinds.values()].filter((x) => x.list.length);

    const word = ctx.args[0]?.toLowerCase().replace(p, '');
    if (word === 'all') return ctx.reply(full.map(({ k, list }) => `${k[1]} ${k[2]}\n${list.map((c) => c.name).join(' · ')}`).join('\n\n'));
    const kind = word && kinds.get(word);
    if (kind?.list.length) {
      const [, sign, title] = kind.k;
      return ctx.reply([`${sign} ${title}`, ...kind.list.map((c) => `${p}${split(c)[0]}\n${c.about || ''}`.trim())].join('\n\n'));
    }
    const one = word && ctx.bot.commands.get(word);
    if (one) {
      const [how, more] = split(one);
      return ctx.reply([`${kindOf(one)[1]} ${big(one.name)}\n${one.about || ''}`.trim(), `Write:\n${p}${how}`, more && big(more),
        [one.aliases?.length && `Also: ${one.aliases.map((a) => p + a).join(', ')}`, !everyone(one) && `For: ${one.who}`].filter(Boolean).join('\n')].filter(Boolean).join('\n\n'));
    }
    if (word) return ctx.reply(`I don't know "${ctx.args[0].slice(0, 40)}".\n\n${p}help shows everything I can do.`);
    return ctx.reply([`${ctx.bot.me?.name ? `Hi, I'm ${ctx.bot.me.name}!` : 'Hi!'} I can do ${here.length} things.`,
      ...full.map(({ k, list }) => `${k[1]} ${k[2]}: ${p}help ${k[0]}\n${list.slice(0, SHOWN).map((c) => c.name).join(' · ')}${list.length > SHOWN ? ` · ${list.length - SHOWN} more` : ''}`),
      `${p}help all shows every name`].join('\n\n'));
  },
};
