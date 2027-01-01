import { MONEY, between, num, page, pick } from './_lib.mjs';

const CRIMES = ['eating the last samosa', 'saying "on my way" from bed', 'leaving a message on seen for three days', 'singing in the group at 2 am', 'stealing chargers', 'sending a voice message of eleven seconds of silence', 'spoiling the last episode', 'taking the window seat'];

// In words only: nobody's own picture is sent anywhere or made fun of.
export default {
  name: 'wanted', aliases: ['jail', 'arrest'], about: 'Somebody broke the law of the group', usage: 'wanted name (or: jail name)', where: 'group', cooldown: 5,
  async run(ctx) {
    const who = ctx.args[0] || ctx.quoted ? await ctx.person(ctx.args[0]) : ctx.from;
    if (!who) return ctx.reply('I can\'t find them in this group.');
    const why = pick(CRIMES);
    return ctx.reply(ctx.command === 'wanted' ? page('🤠 WANTED', `${who.name}\nfor ${why}`, `Reward: ${num(between(1, 99) * 100)} ${MONEY}`) : page(`🚔 ${who.name} goes to jail`, `For ${why}.\n${between(2, 60)} minutes.`));
  },
};
