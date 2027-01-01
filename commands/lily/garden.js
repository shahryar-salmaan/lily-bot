// Lily's little world: a garden, fishing, a pet, a shop. Everything is bought with her points and only for fun.
import { MONEY, bar, between, change, give, num, page, person, pick, today, wait } from './_lib.mjs';
import { play } from './_play.mjs';

const HOUR = 3600000;
// what it costs, how many hours it grows, what it brings
const SEEDS = { daisy: ['🌼', 20, 1, 35], tulip: ['🌷', 50, 3, 90], rose: ['🌹', 120, 8, 220], sunflower: ['🌻', 200, 16, 380], lily: ['🪷', 400, 24, 800] };
const FISH = [['👢', 'an old boot', 0, 12], ['🐟', 'a small fish', 15, 40], ['🐠', 'a colourful fish', 30, 25], ['🦐', 'a big prawn', 45, 12], ['🐡', 'a pufferfish', 60, 7], ['🦑', 'a squid', 90, 3], ['💎', 'a diamond!', 300, 1]];
const PETS = { cat: '🐱', dog: '🐶', rabbit: '🐰', fox: '🦊', panda: '🐼', penguin: '🐧', dragon: '🐲' };
const PET = 500; const PLOTS = 5;
const GIFTS = { flower: ['💐', 30], tea: ['🍵', 20], cake: ['🎂', 80], chocolate: ['🍫', 40], teddy: ['🧸', 150], star: ['🌟', 500] };
const TITLES = { dreamer: 150, 'night owl': 200, 'tea lover': 200, 'biryani boss': 400, 'the legend': 1500, 'flower king': 800, 'flower queen': 800, 'moon walker': 1000 };

const me = (ctx) => person(ctx.store, ctx.from.id);
const save = (ctx, what) => change(ctx.store, ctx.from.id, what);
/** Takes the price, or says what is missing. */
async function pays(ctx, n) { const have = me(ctx).points; if (have < n) { await ctx.reply(`That costs ${num(n)} ${MONEY}, and you have ${num(have)}.`); return false; } give(ctx.store, ctx.from.id, -n); return true; }
/** A pet gets hungry and bored slowly, and never dies: 100 is full. */
export const now = (pet, at = Date.now()) => ({ ...pet, food: Math.max(0, pet.food - (at - pet.at) / HOUR * 3), joy: Math.max(0, pet.joy - (at - pet.at) / HOUR * 2), at });
const petLevel = (pet) => Math.floor(Math.sqrt(pet.xp / 10)) + 1;
const words = (pet) => (pet.food < 25 ? 'is hungry' : pet.joy < 25 ? 'is bored' : pet.food > 70 && pet.joy > 70 ? 'is very happy' : 'is fine');

export default [
  {
    name: 'garden', about: 'Your flowers', kind: 'world',
    run(ctx) {
      const p = ctx.config.prefix; const beds = me(ctx).garden || [];
      return ctx.reply(beds.length ? page('🌱 Your garden', beds.map((b) => { const [sign, , h] = SEEDS[b.seed]; const left = b.at + h * HOUR - Date.now(); return left > 0 ? `🌱 ${b.seed}, ready in ${wait(left)}` : `${sign} ${b.seed}, ready!`; }).join('\n'), `${p}harvest brings in what is ready.`)
        : page('🌱 Your garden is empty', `Plant something:\n${p}plant daisy`, Object.entries(SEEDS).map(([n, [s, cost, h, gets]]) => `${s} ${n}: ${cost} ${MONEY}, ${h} h, brings ${gets}`).join('\n')));
    },
  },
  {
    name: 'plant', about: 'Plant a flower and harvest it later', usage: 'plant rose (daisy, tulip, rose, sunflower or lily)', kind: 'world',
    async run(ctx) {
      const seed = ctx.args[0]?.toLowerCase(); const beds = me(ctx).garden || [];
      if (!Object.hasOwn(SEEDS, seed || '')) return ctx.reply(`Like this:\n${ctx.config.prefix}plant daisy\n\nI have: ${Object.keys(SEEDS).join(', ')}`);
      if (beds.length >= PLOTS) return ctx.reply(`Your ${PLOTS} beds are full. ${ctx.config.prefix}garden shows when they are ready.`);
      if (!(await pays(ctx, SEEDS[seed][1]))) return undefined;
      save(ctx, { garden: [...me(ctx).garden || [], { seed, at: Date.now() }] });
      return ctx.reply(`🌱 Planted! Your ${seed} is ready in ${SEEDS[seed][2]} h.`);
    },
  },
  {
    name: 'harvest', about: 'Bring in your flowers', kind: 'world',
    run(ctx) {
      const beds = me(ctx).garden || []; const ready = beds.filter((b) => b.at + SEEDS[b.seed][2] * HOUR <= Date.now());
      if (!ready.length) return ctx.reply(beds.length ? 'Nothing is ready yet. Flowers take their time.' : `Your garden is empty. ${ctx.config.prefix}plant daisy starts it.`);
      const n = ready.reduce((a, b) => a + SEEDS[b.seed][3], 0);
      save(ctx, { garden: beds.filter((b) => !ready.includes(b)), points: me(ctx).points + n, harvested: (me(ctx).harvested || 0) + ready.length });
      return ctx.reply(page(ready.map((b) => SEEDS[b.seed][0]).join(' '), `+${num(n)} ${MONEY}\nYou have ${num(me(ctx).points)} ${MONEY}`));
    },
  },
  {
    name: 'fish', about: 'Go fishing, every ten minutes', kind: 'world',
    run(ctx) {
      const left = (me(ctx).fished || 0) + 600000 - Date.now(); if (left > 0) return ctx.reply(`🎣 The fish are resting. Again in ${wait(left)}.`);
      let at = between(1, 100); const got = FISH.find((f) => { at -= f[3]; return at <= 0; });
      const caught = { ...me(ctx).caught }; if (got[2]) caught[got[0]] = (caught[got[0]] || 0) + 1;
      save(ctx, { fished: Date.now(), points: me(ctx).points + got[2], caught });
      return ctx.reply(page(`🎣 You caught ${got[1]} ${got[0]}`, got[2] ? `+${got[2]} ${MONEY}` : 'Better luck next time!'));
    },
  },
  {
    name: 'pet', about: 'Your pet: adopt it, feed it, play with it', usage: 'pet adopt cat Mishti (then: pet feed, pet play)', kind: 'world', cooldown: 5,
    async run(ctx) {
      const p = ctx.config.prefix; const what = ctx.args[0]?.toLowerCase(); let pet = me(ctx).pet && now(me(ctx).pet);
      if (what === 'adopt') {
        if (pet) return ctx.reply(`You have ${pet.name} already, and ${pet.name} wants you for itself.`);
        const kind = ctx.args[1]?.toLowerCase(); const name = ctx.args.slice(2).join(' ').slice(0, 20);
        if (!Object.hasOwn(PETS, kind || '') || !name) return ctx.reply(`Like this, for ${PET} ${MONEY}\n${p}pet adopt cat Mishti\n\nYou can choose: ${Object.keys(PETS).join(', ')}`);
        if (!(await pays(ctx, PET))) return undefined;
        save(ctx, { pet: { kind, name, food: 80, joy: 80, xp: 0, at: Date.now() } });
        return ctx.reply(`${PETS[kind]} ${name} is yours now. Be good to each other!`);
      }
      if (!pet) return ctx.reply(page('🐾 You have no pet yet', `Adopt one for ${PET} ${MONEY}\n${p}pet adopt cat Mishti`));
      const sign = PETS[pet.kind];
      if (what === 'feed') {
        if (pet.food > 90) return ctx.reply(`${sign} ${pet.name} is full.`);
        if (!(await pays(ctx, 15))) return undefined;
        pet = { ...pet, food: Math.min(100, pet.food + 40), xp: pet.xp + 3 }; save(ctx, { pet }); return ctx.reply(`${sign} ${pet.name} eats happily. 😋`);
      }
      if (what === 'play') {
        if (pet.food < 15) return ctx.reply(`${sign} ${pet.name} is too hungry to play. ${p}pet feed helps.`);
        if (pet.joy > 95) return ctx.reply(`${sign} ${pet.name} is tired from playing.`);
        pet = { ...pet, joy: Math.min(100, pet.joy + 30), food: pet.food - 5, xp: pet.xp + 5 }; save(ctx, { pet });
        return ctx.reply(`${sign} ${pet.name} ${pick(['chases its own tail', 'brings you a shoe', 'jumps into your arms', 'hides and waits for you to look', 'wins against you, again'])}!`);
      }
      return ctx.reply(page(`${sign} ${pet.name}\nLevel ${petLevel(pet)} · ${words(pet)}`, `Food\n${bar(pet.food / 100)}\nJoy\n${bar(pet.joy / 100)}`, `${p}pet feed · ${p}pet play`));
    },
  },
  {
    name: 'gift', about: 'Give a friend something nice', usage: 'gift name flower', kind: 'world', where: 'group',
    async run(ctx) {
      const what = ctx.args.at(-1)?.toLowerCase(); const who = ctx.args.length > 1 || ctx.quoted ? await ctx.person(ctx.args.length > 1 ? ctx.args[0] : null) : null;
      if (!who || who.id === ctx.from.id || who.is_bot || !Object.hasOwn(GIFTS, what || '')) return ctx.reply(page(`Like this:\n${ctx.config.prefix}gift name flower`, Object.entries(GIFTS).map(([n, [s, c]]) => `${s} ${n}: ${c} ${MONEY}`).join('\n')));
      if (!(await pays(ctx, GIFTS[what][1]))) return undefined;
      const gifts = { ...person(ctx.store, who.id).gifts }; gifts[what] = (gifts[what] || 0) + 1; change(ctx.store, who.id, { gifts });
      return ctx.reply(`${GIFTS[what][0]} @${who.username}, ${ctx.from.name} gives you ${what === 'tea' ? 'a cup of tea' : what === 'chocolate' ? 'some chocolate' : `a ${what}`}!`);
    },
  },
  {
    name: 'shop', about: 'Titles for your card', usage: 'shop (to buy one: shop night owl)', kind: 'world',
    async run(ctx) {
      const t = ctx.text.toLowerCase(); const mine = me(ctx).titles || [];
      if (!t) return ctx.reply(page('🛍️ Titles for your card', Object.entries(TITLES).map(([n, c]) => `${n}: ${mine.includes(n) ? 'yours' : `${num(c)} ${MONEY}`}`).join('\n'), `${ctx.config.prefix}shop dreamer buys or wears one.\n${ctx.config.prefix}card shows your card.`));
      if (!Object.hasOwn(TITLES, t)) return ctx.reply('I don\'t have that one.');
      if (!mine.includes(t) && !(await pays(ctx, TITLES[t]))) return undefined;
      save(ctx, { titles: [...new Set([...me(ctx).titles || [], t])], title: t }); return ctx.reply(`✨ You are "${t}" now.`);
    },
  },
  {
    name: 'card', about: 'Everything about you here, or about a friend', aliases: ['profile', 'me'], usage: 'card [name]', kind: 'points', where: 'chat',
    async run(ctx) {
      const who = ctx.args[0] || ctx.quoted ? await ctx.person(ctx.args[0]) : ctx.from; if (!who) return ctx.reply('I can\'t find them in this chat.');
      const p = person(ctx.store, who.id); const fish = Object.entries(p.caught || {}).map(([s, n]) => `${s} ${n}`).join('  '); const gifts = Object.entries(p.gifts || {}).map(([g, n]) => `${GIFTS[g]?.[0] || '🎁'} ${n}`).join('  ');
      return ctx.reply(page(`🪪 ${who.name}${p.title ? `\n${p.title}` : ''}`, [`${MONEY} ${num(p.points)} points`, p.streak > 1 && `🔥 ${p.streak} days in a row`, p.harvested && `🌷 ${p.harvested} flowers grown`, p.pet && `${PETS[p.pet.kind]} ${p.pet.name}, level ${petLevel(p.pet)}`, p.bestie && `💛 Best friends with ${p.bestie.name}`].filter(Boolean).join('\n'), fish && `Caught\n${fish}`, gifts && `Gifts\n${gifts}`));
    },
  },
  {
    name: 'bestie', about: 'Ask somebody to be your best friend', usage: 'bestie name (bestie end takes it back)', kind: 'world', where: 'group', cooldown: 10,
    async run(ctx) {
      const mine = me(ctx).bestie;
      if (ctx.args[0]?.toLowerCase() === 'end') {
        if (!mine) return ctx.reply('You have no best friend here yet.');
        save(ctx, { bestie: null }); if (person(ctx.store, mine.id).bestie?.id === ctx.from.id) change(ctx.store, mine.id, { bestie: null });
        return ctx.react('👍');
      }
      const who = ctx.args[0] || ctx.quoted ? await ctx.person(ctx.args[0]) : null;
      if (!who || who.id === ctx.from.id || who.is_bot) return ctx.reply(mine ? `💛 Your best friend is ${mine.name}.` : `Like this:\n${ctx.config.prefix}bestie name`);
      if (mine || person(ctx.store, who.id).bestie) return ctx.reply('One of you has a best friend already.');
      return play(ctx, `💛 @${who.username}, ${ctx.from.name} wants to be your best friend.\n\nWrite yes or no.`, {
        players: [who.id, ctx.from.id], late: '💛 Maybe another day.',
        async hear(m, end) {
          const t = m.text.trim().toLowerCase(); if (m.from.id !== who.id || !/^(yes|y|ok|no|n)$/.test(t)) return false; end();
          if (t[0] === 'n') { await m.reply('That\'s all right. Friends are good too.'); return true; }
          if (me(ctx).bestie || person(ctx.store, who.id).bestie) { await m.reply('One of you has a best friend already.'); return true; }
          save(ctx, { bestie: { id: who.id, name: who.name, since: today() } }); change(ctx.store, who.id, { bestie: { id: ctx.from.id, name: ctx.from.name, since: today() } });
          await m.reply(`🎉 ${ctx.from.name} and ${who.name} are best friends now!`); return true;
        },
      });
    },
  },
];
