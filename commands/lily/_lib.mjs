// What several commands share. (No default export: the kit passes it over.)
export const MONEY = '🌸';                 // Lily's points. Only for fun, only in this bot; nothing to do with Porch coins
const GAMES_A_DAY = 300;                   // the most points a day from games

export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const between = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
/** 1,250 */
export const num = (n) => Number(n).toLocaleString('en-US');
/** A page: its title, and under it the parts, each with air around it. What is empty stays out. */
export const page = (title, ...parts) => [title, ...parts].filter(Boolean).join('\n\n');
/** How far something is, in ten flowers. */
export const bar = (part) => { const n = Math.max(0, Math.min(10, Math.floor(part * 10))); return '🌸'.repeat(n) + '🤍'.repeat(10 - n); };
/** The day in Bangladesh, like 2027-01-02. */
export const today = (at = Date.now()) => new Date(at + 6 * 3600000).toISOString().slice(0, 10);
export const wait = (ms) => { const m = Math.max(1, Math.ceil(ms / 60000)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };

// ------------------------------------------------ what the bot remembers of a person: points and when they last did what
export const person = (store, id) => ({ points: 0, ...store.get(`person:${id}`, {}) });
export function change(store, id, what) { const p = { ...person(store, id), ...what }; store.set(`person:${id}`, p); return p; }
export const give = (store, id, n) => change(store, id, { points: person(store, id).points + n });
/** Points won in a game; gives back how many they really got (there is a most for each day). */
export function won(store, id, n) {
  const p = person(store, id); const day = today(); const had = p.gameDay === day ? p.gamePoints || 0 : 0;
  const got = Math.max(0, Math.min(n, GAMES_A_DAY - had));
  change(store, id, { points: p.points + got, gameDay: day, gamePoints: had + got });
  return got;
}
export const wonText = (got) => (got ? `+${got} ${MONEY}` : 'No more points from games today, but well played!');

// ------------------------------------------------ what it remembers of a group
export const group = (store, id) => ({ rules: '', notes: [], warnings: {}, messages: {}, away: {}, ...store.get(`group:${id}`, {}) });
export function keep(store, id, what) { const g = { ...group(store, id), ...what }; store.set(`group:${id}`, g); return g; }

/** Level 1 at the start; each level needs more messages than the one before. */
export const level = (n) => Math.floor(Math.sqrt(n / 5)) + 1;
export const nextLevel = (l) => 5 * l * l;

export async function getJson(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(15000), headers: { accept: 'application/json, */*;q=0.8' } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`answer ${r.status}`);
  const words = await r.text();
  return words ? JSON.parse(words) : null;   // some answer with nothing when they don't know it
}

// ------------------------------------------------ playing with points you have: win and they double, lose and they are gone
const MOST_IN = 1000;
/** Reads how many points they put in; null when that can't be (and says why). */
export async function putIn(ctx, word) {
  const have = person(ctx.store, ctx.from.id).points;
  const n = word?.toLowerCase() === 'all' ? Math.min(have, MOST_IN) : /^\d{1,6}$/.test(word || '') ? Number(word) : 0;
  const why = n < 1 ? 'How many points? A whole number, like 50.' : n > MOST_IN ? `${num(MOST_IN)} ${MONEY} at most.` : n > have ? `You have only ${num(have)} ${MONEY}` : '';
  if (why) { await ctx.reply(why); return null; }
  give(ctx.store, ctx.from.id, -n);   // taken first, so the same points can't be played twice at once
  return n;
}
/** What they have after it. [times]: 2 doubles it, 0 is lost. */
export function settle(ctx, n, times) {
  const p = give(ctx.store, ctx.from.id, n * times);
  return `${times ? `🎉 You won ${num(n * (times - 1))} ${MONEY}` : `You lost ${num(n)} ${MONEY}`}\nYou have ${num(p.points)} ${MONEY}`;
}
