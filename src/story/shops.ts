// Who's selling, what they call it, and what they say about it.
import { HAD } from '../game/maps';

type Flags = Record<string, boolean>;
export interface Vendor {
  name: string;
  /** Whose face it is (one of the voices). Nobody's, and there's a tin. */
  by?: string;
  /** The awning: the stripe, and the wall behind. */
  stripe: string; wall: string;
  hello: readonly string[];
  thanks: readonly string[];
  /** `#`: how much you're short. */
  short: readonly string[];
  /** Stood there, but not in a state to serve anybody. There's a card. */
  away?: (f: Flags) => boolean; card?: string;
}
const CLINK = ['(Clink.)', '(Clink. Clink.)', '(It goes in with the others.)'], EMPTY = ['(You count it twice. You’re # short.)', '(# short. It’s an honest tin. It’d know.)'];
export const SHOPS: Record<string, Vendor> = {
  dot: { name: 'QUIK MART', by: 'dot', stripe: '#e8505a', wall: '#6a2c3c', away: (f) => !f.gate || HAD(f), card: 'BACK IN A MINUTE. TAKE WHAT YOU NEED. BOLTS IN THE TIN. (I’VE COUNTED THEM. D.)',
    hello: ['Make sure you’ve got enough for where you’re going, love!', 'Have a bun. Nobody ever saved the day on an empty stomach.', 'If it’s not on the table, I haven’t got it. If it is, I have.', 'Everything’s fresh. The oranges were trees this morning.'],
    thanks: ['Lovely. Mind how you go.', 'Good choice. I’d have picked that.', 'Do you want a bag? It’s a pocket, really.'], short: ['You’re # short, love. I’d let you off, only I’ve counted it.', 'Come back with another #. It’ll still be here. It’s a table.'] },
  honesty: { name: 'THE HONESTY BOX', stripe: '#5a9a58', wall: '#4a3428', hello: ['HELP YOURSELF. PAY THE BOX. IT TRUSTS YOU.', 'IF YOU CAN’T FIND IT, IT’S NOT HERE. NEITHER ARE WE.'], thanks: CLINK, short: EMPTY },
  vi: { name: 'VI’S CHIPS', by: 'vi', stripe: '#3a9ad0', wall: '#1e4260', away: HAD, card: 'SHUT. SORT OF. IF IT’S ON THE SIDE, IT’S YOURS. LEAVE IT IN THE TRAY. V.',
    hello: ['There’s chips, and there’s everything else. I’m out of chips.', 'You’ll want something hot in you, if you’re going up on that cliff.', 'Don’t mind the gulls. They’re regulars.'], thanks: ['Salt and vinegar? ...On THAT? Please yourself.', 'There you go, my love. Mind, it’s hot. It’s all hot.'], short: ['You’re # short, love. The gulls pay better than you.', 'Another # and it’s yours. I’ll keep it under the lamp.'] },
  brew: { name: 'BREW’S REFRESHMENTS', by: 'brew', stripe: '#d89038', wall: '#4e3420', away: HAD, card: 'URN’S OFF. EVERYTHING ELSE IS WHERE I LEFT IT. PAY THE SAUCER. BREW.',
    hello: ['Something for the journey? There’s always more of it than you think.', 'Get a flask down you. It’s a cold wait, on a platform.', 'If you’re going under the works, take two of everything. And a fuse.'], thanks: ['Ta, my love. Next!  ...Force of habit.', 'It’ll keep. It’s kept this long.'], short: ['You’re # short. And I’d been so looking forward to it.', 'It wants # more, my love. The till’s very strict. It’s a biscuit tin.'] },
  shopidea: { name: 'AN IDEA FOR A SHOP', by: 'idea', stripe: '#b8b0d8', wall: '#54507a',
    hello: ['Picture a shelf. Now picture it’s got something on.', 'It’s all half price. I haven’t thought of the whole price.', 'I was going to have a bell on the door. I was going to have a DOOR.'], thanks: ['Somebody BOUGHT something! It works! I’m a good idea!', 'That’s real, now. You’ve made it real. Mind it doesn’t rub off.'], short: ['Imagine # more bolts. ...No, I can’t either.', 'You’re # short. I’d not thought of that happening.'] },
  counter6: { name: 'STAFF COUNTER', stripe: '#c84848', wall: '#4a3a30', hello: ['ITEMS UNDELIVERED AFTER 100 YEARS. PAY THE TIN.', 'STAFF ONLY. (NOBODY’S SURE WHO’S STAFF. HELP YOURSELF.)'], thanks: ['(Clink. Something, somewhere, gets franked.)', ...CLINK], short: EMPTY },
  misslay: { name: 'LOST PROPERTY', by: 'misslay', stripe: '#6a9a8a', wall: '#2c4a48',
    hello: ['Ninety days and over, dear. It wants somebody.', 'Have a good look. Somebody’s got to want it. That’s what I tell it.', 'Take your time. Everything in here’s used to waiting.'], thanks: ['That’s one gone OUT. I shall need a form.', 'Look after it, won’t you? It’s been lost once.'], short: ['You’re # short, dear. Have you looked down the back of anything?', '# more, dear. I’ll put your name on it. I’ll put it on a shelf.'] },
  des: { name: 'DES’S TEAS', by: 'des', stripe: '#e8a83a', wall: '#5a3a20',
    hello: ['Teas! Hot teas! No queue! Well. You know.', 'You’ll want a flask. They don’t let you sit down, up there.', 'I’m a van. I’ll be here. I’ve got the handbrake on.'], thanks: ['Cheers, boss. Mind the step. There’s no step.', 'Get that down you. You’ll be right as rain.'], short: ['You’re # light, boss. I’d do it for nothing, only then I’m not a van.', 'Another # and we’re in business.'] },
  shopping: { name: 'ODDS AND ENDS', by: 'shopping', stripe: '#5a78c8', wall: '#54463a',
    hello: ['Everything you came in for. And something you didn’t.', 'There’s not much past here. I’d get it now.', 'I’d put the flasks at the top. I’d underline them.'], thanks: ['I’ll cross that off. Oh, that DOES feel nice.', 'Got it. Next on the list’s... no, that was the list.'], short: ['You’re # short. You should’ve written it down.', 'That’s # more than you’ve got. Put it on next week’s.'] },
};
