// Optional illustrations. Only a known picture ID can travel with a story draft.
export const STORY_CHOICES = {
  picnic: ['strawberry', 'pear', 'watermelon'],
  'lost-ball': ['star', 'heart', 'flower'],
  garden: ['sunflower', 'tulip', 'flower'],
  'shared-book': ['rabbit', 'fox', 'turtle'],
  'toy-workshop': ['robot', 'train', 'bicycle'],
  'fruit-stand': ['pear', 'banana', 'grapes'],
  'after-rain': ['fish', 'butterfly', 'bird'],
  'little-party': ['star', 'heart', 'butterfly'],
  'garden-concert': ['drum', 'guitar', 'flute'],
  'treasure-map': ['tent', 'mountain', 'house'],
};

export function validStoryChoice(book, value) {
  return Object.hasOwn(STORY_CHOICES, book) && STORY_CHOICES[book].includes(value);
}

export function storyPicture(plan) {
  if (validStoryChoice(plan.level, plan.storyChoice)) return plan.storyChoice;
  // Skipping the tray and resuming an older story both give a complete scene.
  const options = STORY_CHOICES[plan.level];
  return options[(plan.seed >>> 0) % options.length];
}
