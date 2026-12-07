// Emberwick Light — dialogue: every line the game speaks, and Captain Beak's memory.
// Beak remembers what you did: his lines change in four states (hungry, fed, helped,
// after the light), and Mira's thoughts track the same story. Nothing here is copied
// from any commercial game: Mira, Beak and Emberwick are original.
export const GULL_STATES = ['hungry', 'fed', 'helped', 'lit'];

export const DIALOGUE = {
  intro: 'Mira: The lamp has been dark for three nights. Tonight the storm brings the ships home — the light must burn again.',
  gull: {
    hungry: 'Captain Beak: "Fish. The sea owes me one, keeper. No fish, no talk."',
    hungryAgain: 'Captain Beak: "Still no fish, still no talk. Gulls remember, you know."',
    fed: 'Captain Beak: "Ahh — silver and fresh! You are alright, keeper. Listen: the old man hid the crank handle under the THIRD floorboard by the door. I saw him."',
    helped: 'Captain Beak: "The handle? Third board by the door, I told you. My memory is perfect. My stomach, less so."',
    lit: 'Captain Beak: "THERE it is! The light! I knew you had it in you, keeper. The ships will see us tonight."',
  },
  chest: {
    locked: 'Mira: Locked tight. The brass key on my belt should fit — the old keeper never went anywhere without it.',
    opened: 'Mira: Inside: a silver fish, wrapped in oilcloth — and the lens prism, still catching the dusk. The fish is Beak\'s price, I\'d wager.',
    empty: 'Mira: The chest is empty now. Just salt and the smell of old voyages.',
  },
  lantern: {
    dark: 'Mira: The lantern is cold and dark. It needs oil, its prism, and a wound crank before it will burn.',
    noOil: 'Mira: The lamp is dry as bone. My oil can will fix that.',
    oiled: 'Mira: Oil glugs into the lamp. Now the prism — without it the flame is just a candle in a jar.',
    prism: 'Mira: The prism clicks home. The glass hums, almost eager. Now wind the crank and strike the light.',
    ready: 'Mira: Oil, prism, crank wound. One strike and Emberwick burns again.',
  },
  crank: {
    noHandle: 'Mira: The crank turns nothing — its handle is gone. Someone hid it. Someone with feathers, perhaps, saw where.',
    hasHandle: 'Mira: The handle fits! The crank groans... the lens rises into place, slow as sunrise.',
    wound: 'Mira: The lens is raised and the crank is wound tight. Strike the light, keeper.',
  },
  door: {
    knock: 'Mira: (knock knock) Nobody home — only my own echo, and the sea. The third floorboard, Beak said...',
    board: 'Mira: The third board lifts! There — the crank handle, wrapped in sailcloth. Beak\'s memory is worth a fish, after all.',
  },
  window: {
    look: 'Mira: Through the glass: black water, white caps, and three ships beating for the harbour. They are counting on this light.',
  },
  useWrong: 'Mira: That won\'t work here. The story will tell me what belongs where — Beak, the chest, the lantern.',
  walkThought: 'Mira: The wind tastes of salt and coming rain. Quick now — the ships won\'t wait.',
  win: 'The beam sweeps the black water — once, twice — and the three ships turn for home. Emberwick Light burns again.',
};
