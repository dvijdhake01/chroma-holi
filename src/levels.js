/**
 * Original hand-authored courtyards. Pigment sources are reusable.
 * S = player, # = wall, . = floor, r/y/b = powder wells,
 * R/Y/B/O/G/P = rangoli petals, w = wash fountain.
 */
export const LEVELS = [
  {
    title: 'The first bloom', place: 'The welcoming courtyard',
    story: 'The first rangoli has faded. Bring red and yellow together to awaken its orange heart.',
    lesson: 'Mix red + yellow to make orange.',
    map: [
      '#########',
      '#S..r...#',
      '#.###.#.#',
      '#...#y#.#',
      '###.#.#.#',
      '#.....O.#',
      '#########',
    ],
  },
  {
    title: 'A garden of colour', place: 'The flower market',
    story: 'Two petals wait in the garden. Carry only the pigments each petal needs.',
    lesson: 'Blue + yellow = green. Red + blue = purple.',
    map: [
      '#########',
      '#S..b..P#',
      '#.#.#.#.#',
      '#y..#..r#',
      '#.#.#.#.#',
      '#G......#',
      '#########',
    ],
  },
  {
    title: 'The cleansing spring', place: 'The temple garden',
    story: 'The spring lets you wash away an unwanted mixture and start fresh.',
    lesson: 'Step on the water fountain to clear your pouch.',
    map: [
      '#########',
      '#S.r...P#',
      '#.#.#.#.#',
      '#y..w...#',
      '#.#.#.#.#',
      '#O.b.G..#',
      '#########',
    ],
  },
  {
    title: 'Crossroads of joy', place: 'The festive alley',
    story: 'Three rangoli petals connect the lanes. Plan the order in which you restore them.',
    lesson: 'Restored petals open paths and empty your pouch.',
    map: [
      '#########',
      '#S.r.y..#',
      '#.#...#.#',
      '#b..G..P#',
      '#.#...#.#',
      '#..w.O..#',
      '#########',
    ],
  },
  {
    title: 'The grand rangoli', place: 'The village square',
    story: 'The whole village gathers for Holi. Restore every colour and bring the festival to life.',
    lesson: 'All five petals must glow. A route within three moves of par earns three stars.',
    map: [
      '#########',
      '#S.r...P#',
      '#..O....#',
      '#b..G..y#',
      '#.......#',
      '#R.w..Y.#',
      '#########',
    ],
  },
];
