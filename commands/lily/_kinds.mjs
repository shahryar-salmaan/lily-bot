// The groups of /help. A command says its own with kind: 'fun'; the older ones are named here.
export const KINDS = [
  ['games', '🎮', 'Games', 'ttt blackjack rps slots quiz guess flip luck sicbo dice'],
  ['party', '🥳', 'Play together', 'wordle trivia flag hangman emoji scramble capital riddle tord'],
  ['world', '🌱', 'Your little world', 'garden fish pet plant harvest shop gift bestie'],
  ['points', '🌸', 'Points', 'daily work points pay top card'],
  ['fun', '🎉', 'Fun', 'meme joke hug cat 8ball wanted love song quote say pic style ai'],
  ['search', '🔎', 'Look up', 'wiki weather define prayer currency anime recipe tr time genshin'],
  ['tools', '🧰', 'Tools', 'remind todo calc birthday poll countdown choose ping help'],
  ['group', '🏡', 'Group', 'rank stats rules note giveaway group avatar afk'],
];
export const kindName = (c) => c.kind || KINDS.find((k) => k[3].split(' ').includes(c.name))?.[0] || null;
