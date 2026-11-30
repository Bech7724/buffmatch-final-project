import type { Club } from '../lib/ranking';

// Prompt version 2. v1 put the club name and description into the prompt, and the image model
// rendered them as garbled text. v2 describes only a visual subject: objects and settings, no people,
// no names, nothing that tends to carry lettering (signs, screens, book covers, posters).
export const PROMPT_VERSION = 'v4';
// v4: v3 asked the subject to fill the frame top to bottom and objects floated (e.g. a rope hanging in mid-air);
// v4 asks for grounded objects with natural gravity. v3: wide 3:2 images to match the card and detail frames (square images were center-cropped, cutting off the subject).
export const IMAGE_SIZE = '768x512';

const STYLE = 'Minimal flat illustration made of simple geometric shapes, limited palette of warm cream, deep forest green, mustard gold and soft terracotta, subtle paper grain texture, wide horizontal composition, the subject large and centered in the middle and lower part of the frame, every object resting naturally on a surface with realistic gravity and physical placement, nothing floating or hanging in mid-air, clean confident edges, calm and modern. Purely pictorial and completely wordless, no lettering anywhere, no people.';

export const ART_SUBJECTS: Record<string, string> = {
  'cu-ceramics-club': 'a pottery wheel with a half-thrown clay vase, a few finished glazed bowls beside it',
  'boulder-venture-club': 'a small sapling growing out of a stack of gold coins, with an upward-curving arrow made of folded paper',
  'circle-k-international': 'many hands-sized paper hearts arranged in a circle around a watering can and a tidy box of donated goods',
  'african-student-association': 'a long shared table with woven baskets, bowls of food and warm string lights overhead, bold geometric textile pattern as a backdrop',
  'cu-boulder-swing-dance': 'a pair of two-tone dance shoes mid-step on a polished wooden floor, a vintage record player with musical notes drifting up',
  'ai-development-club': 'an abstract glowing network of connected nodes rising from a laptop seen from the side, small sparkles around it',
  'cu-farm-garden-club': 'raised garden beds with leafy greens and tomatoes, a trowel and a watering can, a small sun overhead',
  'cu-board-game-club': 'a tabletop with scattered dice, colorful game tokens, playing cards fanned out and a wooden game piece',
  'cu-model-united-nations': 'a round conference table seen from above with small blank flags on stands and a globe at the center',
  'aerospace-graduate-student-organization': 'a sleek rocket lifting off on a soft curved trail, with a satellite and orbit rings in the sky',
  'amuse-creative-writing-club': 'a quill pen resting in an inkwell beside crumpled paper balls and a steaming mug',
  'cu-mock-trial': 'a wooden gavel on its sound block beside balanced brass scales of justice',
  'alpine-club-at-cu': 'a climbing rope coiled flat on top of a wide rock ledge, two carabiners and a climbing helmet lying on the ledge beside it, layered mountain peaks behind',
  'cu-boulder-hillel': 'exactly two lit white candles in a matching pair of simple candlesticks standing side by side, next to a single braided challah loaf with a visible three-strand braid, on a table with a small vase of flowers',
  'cu-astronomy-club': 'a telescope on a tripod pointed at a starry night sky with a crescent moon and a ringed planet',
  'best-buddies': 'two coffee mugs side by side on a small table with a heart-shaped steam swirl rising between them',
  'buffs-for-reproductive-rights': 'an abstract composition of overlapping protective circles and a single raised megaphone, calm and dignified',
  'crochet-and-conversation': 'balls of yarn in several colors with a crochet hook and a half-finished granny square, two teacups nearby',
  'american-sign-language-club': 'two cozy armchairs facing each other across a small round table with two mugs, in a warm, well-lit room with a large window, suggesting face-to-face visual conversation',
  'badminton-club': 'a badminton racket lying flat on a wooden court floor next to a white feathered shuttlecock resting on the floor, a court line and the net in the background',
  'adobe-creative-club': 'a drawing tablet with a stylus, a color palette swatch fan and geometric shapes being arranged on a grid',
  'advancing-indigenous-people-in-stem': 'mountains and a river at sunrise with a microscope and a sprouting plant in the foreground, connecting land and science',
  'african-graduate-students-association': 'a graduation cap resting on a stack of plain notebooks beside a mug, warm geometric textile pattern in the background',
  'alliteration-club-creating-connection': 'several paper lanterns linked by a single golden thread, glowing softly',
  'alpha-epsilon-delta': 'a stethoscope coiled around a small potted plant beside a microscope',
  'alternative-asset-club': 'a set of distinct objects arranged on a shelf: a small gold bar, a framed abstract painting, a vintage watch and a tiny house model',
  'american-cancer-society': 'a single looped awareness ribbon beside a small bouquet of flowers in a vase, soft and hopeful',
  'american-choral-directors-association-cu-boulder-student-chapter': 'a conductor\'s baton resting on a music stand with flowing musical notes rising like a choir',
  'american-institute-of-architecture-students-cu-boulder-chapter': 'a white architectural model of a modern building with a drafting triangle and a roll of tracing paper',
  'american-medical-student-association': 'a stethoscope, a white coat on a hanger and a small medical kit arranged neatly',
  'american-planning-association-for-students': 'a miniature city block seen from above with tiny buildings, tree-lined streets, a park and a bike lane',
  'anthropology-club': 'an excavation trowel and brush beside pottery shards and a small carved artifact on a woven cloth',
  '4-13-club': 'a circle of empty chairs in a sunlit room with a window and a small plant, welcoming and quiet',
  'american-society-of-civil-engineers': 'a canoe shaped from smooth grey concrete floating on calm water, with a small truss bridge in the background',
  'american-society-of-mechanical-engineers': 'interlocking gears, a wrench and a small robotic arm on a workbench',
};

export function artPrompt(club: Club): string {
  const subject = ART_SUBJECTS[club.id] ?? `objects that represent ${club.interestTags.join(' and ').toLowerCase()}`;
  return `${STYLE} Subject: ${subject}.`;
}
