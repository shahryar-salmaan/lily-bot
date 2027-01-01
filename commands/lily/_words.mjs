// Lists for the games. Add your own: they are only words.
const list = (t) => t.trim().split(/\s*\n\s*/);
export const FLAGS = Object.fromEntries(`BD Bangladesh,IN India,PK Pakistan,NP Nepal,BT Bhutan,LK Sri Lanka,MV Maldives,MM Myanmar,TH Thailand,MY Malaysia,SG Singapore,ID Indonesia,PH Philippines,VN Vietnam,KH Cambodia,LA Laos,CN China,JP Japan,KR South Korea,MN Mongolia,AF Afghanistan,IR Iran,IQ Iraq,SA Saudi Arabia,AE United Arab Emirates,QA Qatar,KW Kuwait,OM Oman,YE Yemen,JO Jordan,LB Lebanon,SY Syria,PS Palestine,TR Turkey,EG Egypt,LY Libya,TN Tunisia,DZ Algeria,MA Morocco,SD Sudan,ET Ethiopia,KE Kenya,TZ Tanzania,UG Uganda,GH Ghana,NG Nigeria,SN Senegal,ZA South Africa,ZW Zimbabwe,MG Madagascar,GB United Kingdom,IE Ireland,FR France,DE Germany,ES Spain,PT Portugal,IT Italy,GR Greece,NL Netherlands,BE Belgium,CH Switzerland,AT Austria,PL Poland,CZ Czechia,HU Hungary,RO Romania,BG Bulgaria,UA Ukraine,RU Russia,SE Sweden,NO Norway,FI Finland,DK Denmark,IS Iceland,HR Croatia,RS Serbia,AL Albania,US United States,CA Canada,MX Mexico,CU Cuba,JM Jamaica,BR Brazil,AR Argentina,CL Chile,PE Peru,CO Colombia,VE Venezuela,EC Ecuador,BO Bolivia,UY Uruguay,PY Paraguay,AU Australia,NZ New Zealand,FJ Fiji,KZ Kazakhstan,UZ Uzbekistan`.split(',').map((x) => [x.slice(0, 2), x.slice(3)]));
export const ALSO = { 'United Kingdom': ['UK', 'Britain', 'Great Britain'], 'United States': ['USA', 'US', 'America'], 'United Arab Emirates': ['UAE', 'Emirates'], 'South Korea': ['Korea'], Czechia: ['Czech Republic'], Netherlands: ['Holland'], Myanmar: ['Burma'], Turkey: ['Turkiye'] };
export const flagOf = (code) => [...code].map((c) => String.fromCodePoint(127397 + c.charCodeAt(0))).join('');
export const CAPITALS = `Bangladesh Dhaka,India New Delhi|Delhi,Pakistan Islamabad,Nepal Kathmandu,Bhutan Thimphu,Sri Lanka=Colombo|Sri Jayawardenepura Kotte|Kotte,Maldives Male,Thailand Bangkok,Malaysia Kuala Lumpur|KL,Indonesia Jakarta,Philippines Manila,Vietnam Hanoi,Cambodia Phnom Penh,China Beijing,Japan Tokyo,South Korea=Seoul,Mongolia Ulaanbaatar,Afghanistan Kabul,Iran Tehran,Iraq Baghdad,Saudi Arabia=Riyadh,Qatar Doha,Oman Muscat,Jordan Amman,Lebanon Beirut,Turkey Ankara,Egypt Cairo,Morocco Rabat,Kenya Nairobi,Ethiopia Addis Ababa,Nigeria Abuja,Ghana Accra,Senegal Dakar,France Paris,Germany Berlin,Spain Madrid,Portugal Lisbon,Italy Rome,Greece Athens,Austria Vienna,Poland Warsaw,Hungary Budapest,Romania Bucharest,Ukraine Kyiv|Kiev,Russia Moscow,Sweden Stockholm,Norway Oslo,Finland Helsinki,Denmark Copenhagen,Iceland Reykjavik,Ireland Dublin,Belgium Brussels,Switzerland Bern,Canada Ottawa,Mexico Mexico City,Cuba Havana,Brazil Brasilia,Argentina Buenos Aires,Chile Santiago,Peru Lima,Colombia Bogota,Australia Canberra,New Zealand=Wellington`.split(',').map((x) => { const at = x.includes('=') ? x.indexOf('=') : x.indexOf(' '); return [x.slice(0, at), x.slice(at + 1).split('|')]; });
export const FIVE = 'about actor adult agree alarm album angel angry apple beach begin bench berry birth black blank blend block board brain brave bread break brick bring broom brown brush build cabin candy chain chair chalk charm chase cheap chess chief child clean clear clerk climb clock cloud coast couch cover crane crash cream crisp cross crowd crown curry cycle dance dream dress drink drive eagle early earth eight empty enemy enjoy entry equal event every exact extra fairy faith fancy feast field fight final flame flash float floor flour fluid focus force fresh front frost fruit funny ghost giant glass globe grace grain grape grass great green group guard guess guest guide happy heart heavy honey horse hotel house human image juice knife laugh layer learn lemon level light limit lucky lunch magic mango maple march match medal metal model money month moral motor mouse mouth movie music never night noise north novel nurse ocean offer onion orbit order other paint panel paper party peace pearl phone photo piano pilot pitch place plane plant plate point power press price pride prize proud queen quick quiet quite radio raise reach ready relax reply rider right river roast robot round royal salad scale scene score sense serve shade shape share sharp sheep shelf shell shine shirt shore short sleep slice smart smile smoke snack solid sound south space spice spoon sport stage stamp stand start steam steel stone store storm story sugar sunny sweet swing table taste teach thank thick thing think tiger title toast today tooth total touch tower track trade train treat trick truck trust truth uncle under union until upper usual value video visit voice watch water whale wheat wheel white whole woman world worry write young zebra'.split(' ');
export const LONG = 'umbrella elephant mountain rickshaw hospital birthday keyboard dinosaur festival sandwich computer airplane notebook football cricket language medicine painting universe vacation treasure sunflower butterfly chocolate telephone adventure breakfast classroom dangerous education fireworks happiness important jellyfish knowledge lightning moonlight newspaper orchestra pineapple rectangle secretary telescope volleyball waterfall yesterday astronaut blueberry crocodile dragonfly envelope furniture grasshopper helicopter imagination kangaroo laboratory marathon necklace operation parachute restaurant strawberry thunderstorm vegetable watermelon'.split(' ');
export const EMOJI = list(`🌧️🌈 = rainbow
  🔥🐕 = hot dog|hotdog
  ⭐🐟 = starfish
  🌞🌻 = sunflower
  👁️☎️ = iphone
  🍯🌙 = honeymoon
  🧊❄️👸 = frozen|snow queen
  🦁👑 = the lion king|lion king
  🕷️👨 = spider man|spiderman
  🦇👨 = batman
  🚢🧊 = titanic
  🔍🐠 = finding nemo
  🧙‍♂️💍 = the lord of the rings|lord of the rings
  👨‍🍳🐀 = ratatouille
  🏠🎈👴 = up
  🐼👊 = kung fu panda
  🧈🪰 = butterfly
  🌍🏆⚽ = world cup
  ☕⏰ = tea time|coffee time|coffee break
  🌙🚶 = moonwalk
  🐝📖 = facebook
  🎂📅 = birthday
  🍎🥧 = apple pie
  🏃💨⌛ = running late
  🐢🥷 = ninja turtles|ninja turtle
  🌊🐎 = seahorse
  💔😭 = heartbreak|heartbroken
  ⏰💣 = time bomb
  🥶🍦 = ice cream
  🌶️🍗🍚 = biryani`).filter((x) => !x.includes('facebook')).map((x) => { const [e, a] = x.split(' = '); return [e, a.split('|')]; });
export const RIDDLES = list(`What has hands but cannot clap? = clock|a clock|watch
  What gets wetter the more it dries? = towel|a towel
  What has a neck but no head? = bottle|a bottle
  What goes up but never comes down? = age|your age
  What has keys but opens no lock? = piano|a piano|keyboard
  What can you catch but not throw? = cold|a cold
  What has one eye but cannot see? = needle|a needle
  The more you take, the more you leave behind. What are they? = footsteps|steps|footprints
  What has teeth but cannot bite? = comb|a comb
  What is full of holes but still holds water? = sponge|a sponge
  What runs but never walks? = water|river|a river
  What belongs to you, but others use it more than you do? = name|your name|my name
  What breaks when you say its name? = silence
  What has a thumb and four fingers but is not alive? = glove|a glove
  What has cities but no houses, and rivers but no water? = map|a map
  What has to be broken before you can use it? = egg|an egg
  What is always coming but never arrives? = tomorrow
  What has legs but cannot walk? = table|a table|chair|a chair
  What gets bigger the more you take away? = hole|a hole
  What can fill a room but takes up no space? = light
  What comes once in a minute, twice in a moment, but never in a thousand years? = m|the letter m|letter m
  What has words but never speaks? = book|a book
  What kind of room has no doors or windows? = mushroom|a mushroom
  What follows you all day and leaves at night? = shadow|your shadow|a shadow`).map((x) => { const [q, a] = x.split(' = '); return [q, a.split('|')]; });
export const RATHER = list(`never use your phone at night | never use it in the morning
  be able to fly | be invisible
  eat only biryani for a year | never eat biryani again
  know how your life goes | be surprised every day
  always be ten minutes early | always be ten minutes late
  live in the mountains | live by the sea
  speak every language | play every instrument
  have a pet tiger | have a pet dragon
  only whisper | only shout
  give up tea | give up sweets
  be the funniest person here | be the cleverest person here
  go back to school for a year | work twice as much for a year
  lose all your photos | lose all your chats
  read minds | see the future
  have no internet for a month | have no music for a month
  always be too hot | always be too cold
  win a million alone | win ten million and share it with everyone here
  meet your grandparents when they were young | meet your grandchildren
  sing every time you speak | dance every time you walk
  travel to space | travel to the bottom of the sea`).map((x) => x.split(' | '));
export const NEVER = list(`fallen asleep during a call
  laughed at a message in the wrong moment
  pretended not to see a message
  walked into the wrong classroom or office
  eaten something straight from the pot at night
  waved back at somebody who meant somebody else
  forgotten a good friend's birthday
  sent a message to the wrong person
  missed my stop on the bus
  cried at a cartoon
  said "on my way" while still in bed
  talked to an animal as if it answers
  bought something and never used it
  stayed up all night for a series
  locked myself out
  learned a dance from a video`);
export const QUESTIONS = list(`What made you smile today?
  Which food could you eat every day?
  What is the best advice somebody gave you?
  Which place in Bangladesh should everyone see once?
  What did you want to become as a child?
  Which song do you never skip?
  What small thing makes your day better?
  Tea or coffee, and how do you take it?
  What would you do with a free day and no phone?
  Which film can you watch again and again?
  What are you proud of this year?
  Which smell takes you back to your childhood?
  What is something you learned far too late?
  Who in this group would survive longest on an island?
  What is the best meal you can cook?
  Which game did you play the most as a child?
  What would your perfect morning look like?
  What is a habit you would like to have?
  Which book or story stayed with you?
  If you could have dinner with anyone, who would it be?
  What is the funniest thing that happened to you this month?
  Rain or sun, and why?
  What is one thing you can't leave home without?
  Which skill would you like to have tomorrow?
  What is a word you love in Bangla?
  What was your first phone?
  Where would you live if money didn't matter?
  What do people often get wrong about you?
  Which animal are you like?
  What are you looking forward to?`);
