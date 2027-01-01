import { pick } from './_lib.mjs';

const TRUTH = ['What is the last thing you looked up on your phone?', 'Who in this group would you call at 3 in the morning?', 'What food do you pretend to like?', 'What was your most embarrassing moment at school?', 'Which song do you love but never admit?', 'What is a small lie you told this week?', 'What did you want to be when you were ten?', 'What is the longest you went without a shower?', 'Which habit of yours annoys other people?', 'What would you do first with one free day and no phone?'];
const DARE = ['Send a voice message singing one line of any song.', 'Write your next three messages without the letter A.', 'Say something nice about the person who wrote last.', 'Send the fifth photo in your gallery, if you dare.', 'Talk like a news reader for the next five minutes.', 'Answer only with emojis until somebody guesses why.', 'Tell the group your best bad joke.', 'Change your nickname here for an hour to what the group picks.', 'Describe your day as if it were a film.', 'Send a voice message with your best animal sound.'];

export default {
  name: 'tord', aliases: ['truth', 'dare'], about: 'Truth or dare', usage: 'tord (or for yourself: truth, or dare)', where: 'chat',
  async run(ctx) {
    const kind = ctx.command === 'tord' ? pick(['truth', 'dare']) : ctx.command;
    const others = ctx.command === 'tord' && ctx.isGroup ? (await ctx.members()).filter((m) => !m.is_bot) : [];
    const who = others.length ? pick(others) : ctx.from;
    return ctx.reply(`${kind === 'truth' ? '🤔 Truth' : '🔥 Dare'} for ${who.name}\n\n${pick(kind === 'truth' ? TRUTH : DARE)}`);
  },
};
